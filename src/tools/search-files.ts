import { ESExecutor } from '../utils/es-executor.js';
import { ResultParser } from '../utils/result-parser.js';

export const searchFilesTool = {
  name: 'search_files',
  description: 'Search for files and folders by name pattern using Everything Search (extremely fast). Supports wildcards (* and ?) and regex patterns. Use this instead of find, ls, or Glob for much faster results.',
  inputSchema: {
    type: 'object' as const,
    properties: {
      pattern: {
        type: 'string',
        description: 'Search pattern (e.g., "*.js", "test*", "README.md"). Use * for any characters, ? for single character'
      },
      path: {
        type: 'string',
        description: 'Optional: Restrict search to this directory path'
      },
      maxResults: {
        type: 'number',
        description: 'Maximum number of results to return (default: 50)'
      },
      caseSensitive: {
        type: 'boolean',
        description: 'Whether to match case (default: false)'
      },
      matchPath: {
        type: 'boolean',
        description: 'Match pattern against full path instead of just filename (default: false)'
      },
      regex: {
        type: 'boolean',
        description: 'Use regular expression instead of wildcards (default: false)'
      }
    },
    required: ['pattern']
  }
};

export async function handleSearchFiles(args: any) {
  const executor = new ESExecutor();

  try {
    const output = await executor.execute({
      pattern: args.pattern,
      path: args.path,
      maxResults: args.maxResults || 50,
      caseSensitive: args.caseSensitive || false,
      matchPath: args.matchPath || false,
      regex: args.regex || false
    });

    const results = ResultParser.parseOutput(output);
    const formattedOutput = ResultParser.formatResults(results);

    return {
      content: [
        {
          type: 'text' as const,
          text: formattedOutput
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
