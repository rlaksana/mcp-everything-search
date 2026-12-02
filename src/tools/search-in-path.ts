import { ESExecutor } from '../utils/es-executor.js';
import { ResultParser } from '../utils/result-parser.js';

export const searchInPathTool = {
  name: 'search_in_path',
  description:
    'List files in a specific directory, recursively by default. Set recursive=false to return only direct children (one level). Use this instead of recursive ls/dir/Get-ChildItem when you need files under a known path; for name patterns across drives use search_files.',
  inputSchema: {
    type: 'object' as const,
    properties: {
      path: {
        type: 'string',
        description: 'Directory path to search in',
      },
      pattern: {
        type: 'string',
        description: 'Search pattern (e.g., "*.txt", "config*")',
      },
      recursive: {
        type: 'boolean',
        description: 'Include subdirectories (default: true)',
      },
      maxResults: {
        type: 'number',
        description: 'Maximum number of results to return (default: 50)',
      },
    },
    required: ['path', 'pattern'],
  },
};

export async function handleSearchInPath(args: any) {
  const executor = new ESExecutor();
  const recursive = args.recursive !== false;

  try {
    const output = await executor.execute({
      pattern: args.pattern,
      path: recursive ? args.path : undefined,
      parent: recursive ? undefined : args.path,
      maxResults: args.maxResults || 50,
    });

    const results = ResultParser.parseOutput(output);
    const formattedOutput = ResultParser.formatResults(results);

    return {
      content: [
        {
          type: 'text' as const,
          text: `Files in ${args.path} (${recursive ? 'recursive' : 'non-recursive'}):\n\n${formattedOutput}`,
        },
      ],
    };
  } catch (error: any) {
    return {
      content: [
        {
          type: 'text' as const,
          text: `Error: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
}
