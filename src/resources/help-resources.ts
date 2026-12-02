import { readFile } from 'fs/promises';

const HELP_MD_PATH = 'D:\\WORKSPACE\\tools\\common\\es-help.md';

export function getHelpResources() {
  return [
    {
      uri: 'es-help://documentation',
      name: 'Everything Search Documentation',
      mimeType: 'text/markdown',
      description: 'Complete documentation for es.exe command-line interface',
    },
    {
      uri: 'es-help://quick-reference',
      name: 'Quick Reference',
      mimeType: 'text/markdown',
      description: 'Quick reference for common search patterns and examples',
    },
  ];
}

export async function readHelpResource(uri: string) {
  if (uri === 'es-help://documentation') {
    try {
      const content = await readFile(HELP_MD_PATH, 'utf-8');
      return {
        contents: [
          {
            uri: uri,
            mimeType: 'text/markdown',
            text: content,
          },
        ],
      };
    } catch (error: any) {
      return {
        contents: [
          {
            uri: uri,
            mimeType: 'text/plain',
            text: `Error reading help file: ${error.message}`,
          },
        ],
      };
    }
  } else if (uri === 'es-help://quick-reference') {
    const quickRef = `# Everything Search Quick Reference

## Common Search Patterns

Multiple space-separated terms are ANDed: \`ext:ts size:>1mb dm:lastweek\`.
Quote phrases containing spaces: \`"Program Files" ext:exe\`.

### By Name
- \`*.js\` - All JavaScript files
- \`test*\` - Files starting with "test"
- \`*config*\` - Files containing "config"
- \`?.txt\` - Single character + .txt

### By Date
- \`dm:last24hours\` - Modified in last 24 hours
- \`dm:lastweek\` - Modified in last week
- \`dc:today\` - Created today

### By Size
- \`size:>10mb\` - Larger than 10MB
- \`size:<1kb\` - Smaller than 1KB
- \`size:1mb..100mb\` - Between 1MB and 100MB

### By Type
- \`ext:js;ts;jsx;tsx\` - Multiple extensions
- \`*.jpg|*.png|*.gif\` - Image files

### By Attributes
- \`/ad\` - Folders only
- \`/a-d\` - Files only
- \`attributes:H\` - Hidden files
- \`attributes:R\` - Read-only files

## MCP Tool Usage

### search_files
Search by pattern:
\`\`\`
pattern: "*.md"
path: "D:\\WORKSPACE"
maxResults: 20
\`\`\`

### search_recent
Find recent files:
\`\`\`
hours: 24
extension: "js"
\`\`\`

### search_large
Find largest files:
\`\`\`
minSizeMB: 100
maxResults: 10
\`\`\`

### search_by_extension
Search by file type:
\`\`\`
type: "code"  // or "docs", "media", "config", "data"
path: "D:\\WORKSPACE"
\`\`\`

### search_in_path
Search in specific directory:
\`\`\`
path: "D:\\WORKSPACE\\src"
pattern: "*.ts"
recursive: true
\`\`\`

### file_stats
Count files and total size without listing them:
\`\`\`
pattern: "ext:log dm:lastyear"
path: "D:\\WORKSPACE"
\`\`\`

\`search_recent\` and \`search_large\` also return size and date metadata per result.

## Performance
- 400x faster than find/Get-ChildItem
- Instant results (< 100ms)
- Searches entire drive in milliseconds
`;

    return {
      contents: [
        {
          uri: uri,
          mimeType: 'text/markdown',
          text: quickRef,
        },
      ],
    };
  }

  throw new Error(`Unknown resource URI: ${uri}`);
}
