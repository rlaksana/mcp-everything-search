import { ESExecutor } from '../utils/es-executor.js';
import { ResultParser } from '../utils/result-parser.js';

export const searchFilesTool = {
  name: 'search_files',
  description:
    'Instant file/folder lookup via the NTFS index. Use this INSTEAD of Glob, Get-ChildItem -Recurse, find, or ls whenever locating files by name, path, extension, size, or date — anywhere on any drive, including outside the workspace. Accepts raw Everything syntax in pattern: "ext:ts", "size:>1mb", "dm:lastweek", "dc:today", "attributes:H", AND/OR/NOT terms; multi-term queries are supported (e.g. "ext:ts size:>1mb"). Supports wildcards (* ?), regex, case-sensitive, and full-path matching. Not for file content search — use Grep for that.',
  inputSchema: {
    type: 'object' as const,
    properties: {
      pattern: {
        type: 'string',
        description:
          'Search pattern (e.g., "*.js", "test*", "README.md") using Everything syntax. Multiple space-separated terms are ANDed (e.g., "ext:ts size:>1mb"). Use * for any characters, ? for single character',
      },
      path: {
        type: 'string',
        description: 'Optional: Restrict search to this directory path',
      },
      maxResults: {
        type: 'number',
        description: 'Maximum number of results to return (default: 50)',
      },
      caseSensitive: {
        type: 'boolean',
        description: 'Whether to match case (default: false)',
      },
      matchPath: {
        type: 'boolean',
        description: 'Match pattern against full path instead of just filename (default: false)',
      },
      regex: {
        type: 'boolean',
        description: 'Use regular expression instead of wildcards (default: false)',
      },
    },
    required: ['pattern'],
  },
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
      regex: args.regex || false,
    });

    const results = ResultParser.parseOutput(output);
    const formattedOutput = ResultParser.formatResults(results);

    return {
      content: [
        {
          type: 'text' as const,
          text: formattedOutput,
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
