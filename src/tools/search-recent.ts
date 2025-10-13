import { ESExecutor } from '../utils/es-executor.js';
import { ResultParser } from '../utils/result-parser.js';

export const searchRecentTool = {
  name: 'search_recent',
  description: 'Find files modified within the last N hours. Extremely fast way to find recently changed files. Much faster than using find with -mtime.',
  inputSchema: {
    type: 'object' as const,
    properties: {
      hours: {
        type: 'number',
        description: 'Number of hours to look back (default: 24)'
      },
      extension: {
        type: 'string',
        description: 'Optional: Filter by file extension (e.g., "js", "py", "md")'
      },
      path: {
        type: 'string',
        description: 'Optional: Restrict search to this directory path'
      },
      maxResults: {
        type: 'number',
        description: 'Maximum number of results to return (default: 50)'
      }
    }
  }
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
      sortDescending: true
    });

    const results = ResultParser.parseOutput(output);
    const formattedOutput = ResultParser.formatResults(results);

    return {
      content: [
        {
          type: 'text' as const,
          text: `Files modified in last ${hours} hours:\n\n${formattedOutput}`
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
