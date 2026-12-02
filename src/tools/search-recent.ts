import { ESExecutor } from '../utils/es-executor.js';
import { ResultParser } from '../utils/result-parser.js';

export const searchRecentTool = {
  name: 'search_recent',
  description:
    'Find files modified within the last N hours, newest first, optionally filtered by extension. Use this instead of find -mtime or Get-ChildItem | Where LastWriteTime for recent work, deployments, or changed files. For other filters (size, created date, type) use search_files with raw Everything syntax.',
  inputSchema: {
    type: 'object' as const,
    properties: {
      hours: {
        type: 'number',
        description: 'Number of hours to look back (default: 24)',
      },
      extension: {
        type: 'string',
        description: 'Optional: Filter by file extension (e.g., "js", "py", "md")',
      },
      path: {
        type: 'string',
        description: 'Optional: Restrict search to this directory path',
      },
      maxResults: {
        type: 'number',
        description: 'Maximum number of results to return (default: 50)',
      },
    },
  },
};

export async function handleSearchRecent(args: any) {
  const executor = new ESExecutor();
  const hours = args.hours || 24;

  let pattern = `dm:last${hours}hours`;

  if (args.extension) {
    const ext = args.extension.replace(/^\./, '');
    pattern = `*.${ext} ${pattern}`;
  }

  try {
    const output = await executor.execute({
      pattern: pattern,
      path: args.path,
      maxResults: args.maxResults || 50,
      sortBy: 'date-modified',
      sortDescending: true,
      detailed: true,
    });

    const results = ResultParser.parseDetailedOutput(output);
    const formattedOutput = ResultParser.formatDetailedResults(results);

    return {
      content: [
        {
          type: 'text' as const,
          text: `Files modified in last ${hours} hours:\n\n${formattedOutput}`,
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
