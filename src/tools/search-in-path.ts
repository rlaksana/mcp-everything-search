import { ESExecutor } from '../utils/es-executor.js';
import { ResultParser } from '../utils/result-parser.js';

export const searchInPathTool = {
  name: 'search_in_path',
  description: 'Search for files within a specific directory. Use this to limit search scope to a particular folder. Much faster than recursive directory scans.',
  inputSchema: {
    type: 'object' as const,
    properties: {
      path: {
        type: 'string',
        description: 'Directory path to search in'
      },
      pattern: {
        type: 'string',
        description: 'Search pattern (e.g., "*.txt", "config*")'
      },
      recursive: {
        type: 'boolean',
        description: 'Include subdirectories (default: true)'
      },
      maxResults: {
        type: 'number',
        description: 'Maximum number of results to return (default: 50)'
      }
    },
    required: ['path', 'pattern']
  }
};

export async function handleSearchInPath(args: any) {
  const executor = new ESExecutor();

  let searchPath = args.path;

  if (args.recursive === false) {
    searchPath = `parent:"${args.path}"`;
  }

  try {
    const output = await executor.execute({
      pattern: args.pattern,
      path: args.recursive === false ? undefined : args.path,
      maxResults: args.maxResults || 50
    });

    if (args.recursive === false && !output) {
      const parentOutput = await executor.execute({
        pattern: `"${args.path}" ${args.pattern}`,
        maxResults: args.maxResults || 50,
        matchPath: true
      });

      const results = ResultParser.parseOutput(parentOutput);
      const filtered = results.filter(r => {
        const dir = r.directory.replace(/\\/g, '/');
        const targetPath = args.path.replace(/\\/g, '/');
        return dir === targetPath;
      });

      const formattedOutput = ResultParser.formatResults(filtered);
      return {
        content: [
          {
            type: 'text' as const,
            text: `Files in ${args.path} (non-recursive):\n\n${formattedOutput}`
          }
        ]
      };
    }

    const results = ResultParser.parseOutput(output);
    const formattedOutput = ResultParser.formatResults(results);

    const recursive = args.recursive !== false ? ' (recursive)' : ' (non-recursive)';
    return {
      content: [
        {
          type: 'text' as const,
          text: `Files in ${args.path}${recursive}:\n\n${formattedOutput}`
        }
      ]
    };
  } catch (error: any) {
    return {
      content: [
        {
          type: 'text' as const,
          text: `Error: ${error.message}`
        }
      ],
      isError: true
    };
  }
}
