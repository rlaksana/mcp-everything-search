import { ESExecutor } from '../utils/es-executor.js';
import { ResultParser } from '../utils/result-parser.js';

const FILE_TYPE_EXTENSIONS: Record<string, string[]> = {
  code: [
    'js',
    'ts',
    'jsx',
    'tsx',
    'py',
    'java',
    'cpp',
    'c',
    'h',
    'cs',
    'go',
    'rs',
    'php',
    'rb',
    'swift',
    'kt',
    'scala',
  ],
  docs: ['md', 'txt', 'pdf', 'doc', 'docx', 'odt', 'rtf'],
  media: ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'mp4', 'mp3', 'avi', 'mkv', 'wav', 'flac'],
  config: ['json', 'yaml', 'yml', 'toml', 'ini', 'conf', 'config', 'xml'],
  data: ['csv', 'xlsx', 'xls', 'db', 'sqlite', 'sql'],
};

export const searchByExtensionTool = {
  name: 'search_by_extension',
  description:
    'Search files by predefined type categories (code/docs/media/config/data) or a custom extension list, optionally combined with a name pattern. Use this for bulk by-type queries; for arbitrary filters use search_files with raw Everything syntax (ext:, size:, dm:). Instant NTFS-index results, not a directory walk.',
  inputSchema: {
    type: 'object' as const,
    properties: {
      type: {
        type: 'string',
        description: 'File type: "code", "docs", "media", "config", "data", or "custom"',
        enum: ['code', 'docs', 'media', 'config', 'data', 'custom'],
      },
      customExtensions: {
        type: 'array',
        description: 'Custom file extensions when type is "custom" (e.g., ["log", "tmp"])',
        items: {
          type: 'string',
        },
      },
      pattern: {
        type: 'string',
        description: 'Optional: Additional pattern to filter filenames',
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
    required: ['type'],
  },
};

export async function handleSearchByExtension(args: any) {
  const executor = new ESExecutor();

  let extensions: string[] = [];

  if (args.type === 'custom') {
    if (!args.customExtensions || args.customExtensions.length === 0) {
      return {
        content: [
          {
            type: 'text' as const,
            text: 'Error: customExtensions required when type is "custom"',
          },
        ],
        isError: true,
      };
    }
    extensions = args.customExtensions;
  } else {
    extensions = FILE_TYPE_EXTENSIONS[args.type] || [];
  }

  if (extensions.length === 0) {
    return {
      content: [
        {
          type: 'text' as const,
          text: `Error: Unknown file type "${args.type}"`,
        },
      ],
      isError: true,
    };
  }

  const extensionPattern = extensions.map((ext) => `*.${ext}`).join('|');
  let pattern = extensionPattern;

  if (args.pattern) {
    pattern = `${args.pattern} ext:${extensions.join(';')}`;
  }

  try {
    const output = await executor.execute({
      pattern: pattern,
      path: args.path,
      maxResults: args.maxResults || 50,
    });

    const results = ResultParser.parseOutput(output);
    const formattedOutput = ResultParser.formatResults(results);

    return {
      content: [
        {
          type: 'text' as const,
          text: `${args.type} files (${extensions.join(', ')}):\n\n${formattedOutput}`,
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
