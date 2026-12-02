import { ESExecutor } from '../utils/es-executor.js';
import { ResultParser } from '../utils/result-parser.js';

export const searchLargeTool = {
  name: 'search_large',
  description:
    'Find largest files, sorted by size (largest first), optionally above a minimum size (minSizeMB). Use this instead of du/find/Get-ChildItem for disk-space analysis, bloated dependencies, or large assets. Files only; results are full paths.',
  inputSchema: {
    type: 'object' as const,
    properties: {
      path: {
        type: 'string',
        description: 'Optional: Directory to search in (default: current workspace)',
      },
      minSizeMB: {
        type: 'number',
        description: 'Optional: Minimum file size in MB to include',
      },
      maxResults: {
        type: 'number',
        description: 'Number of largest files to return (default: 10)',
      },
    },
  },
};

export async function handleSearchLarge(args: any) {
  const executor = new ESExecutor();

  let pattern = '*';

  if (args.minSizeMB) {
    pattern = `size:>${args.minSizeMB}mb`;
  }

  try {
    const output = await executor.execute({
      pattern: pattern,
      path: args.path,
      maxResults: args.maxResults || 10,
      sortBy: 'size',
      sortDescending: true,
      attributes: '-d',
      detailed: true,
    });

    const results = ResultParser.parseDetailedOutput(output);
    const formattedOutput = ResultParser.formatDetailedResults(results);

    const minSize = args.minSizeMB ? ` (min ${args.minSizeMB}MB)` : '';
    return {
      content: [
        {
          type: 'text' as const,
          text: `Largest files${minSize}:\n\n${formattedOutput}`,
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
