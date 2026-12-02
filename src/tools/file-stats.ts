import { ESExecutor } from '../utils/es-executor.js';
import { ResultParser } from '../utils/result-parser.js';

export const fileStatsTool = {
  name: 'file_stats',
  description:
    'Count matching files and total their size from the NTFS index without listing paths. Use for "how many X" or "how big is X" questions (e.g. pattern "ext:log dm:lastyear"). Files only; accepts raw Everything syntax. Use search_large to list the biggest files instead.',
  inputSchema: {
    type: 'object' as const,
    properties: {
      pattern: {
        type: 'string',
        description: 'Everything search pattern (e.g., "ext:ts", "dm:lastweek", "size:>10mb")',
      },
      path: {
        type: 'string',
        description: 'Optional: Restrict search to this directory path',
      },
    },
    required: ['pattern'],
  },
};

export async function handleFileStats(args: any) {
  const executor = new ESExecutor();

  try {
    const [count, totalBytes] = await Promise.all([
      executor.getResultCount(args.pattern, args.path),
      executor.getTotalSize(args.pattern, args.path),
    ]);

    return {
      content: [
        {
          type: 'text' as const,
          text: `Count: ${count}\nTotal size: ${ResultParser.formatBytes(totalBytes)} (${totalBytes} bytes)`,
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
