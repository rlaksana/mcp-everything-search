#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

import { getHelpResources, readHelpResource } from './resources/help-resources.js';
import { fileStatsTool, handleFileStats } from './tools/file-stats.js';
import { searchByExtensionTool, handleSearchByExtension } from './tools/search-by-extension.js';
import { searchFilesTool, handleSearchFiles } from './tools/search-files.js';
import { searchInPathTool, handleSearchInPath } from './tools/search-in-path.js';
import { searchLargeTool, handleSearchLarge } from './tools/search-large.js';
import { searchRecentTool, handleSearchRecent } from './tools/search-recent.js';

const server = new Server(
  {
    name: 'mcp-es',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
      resources: {},
    },
    instructions: [
      'File lookup: this server wraps Everything (es.exe), which answers from the NTFS index in milliseconds across all drives.',
      'Call search_files before Glob, Get-ChildItem, find, ls, or any directory walk whenever the task is about locating files by name, path, extension, size, or date, or targets a location outside the current workspace.',
      'Pass filters as raw Everything syntax in one pattern string, e.g. "ext:ts dm:lastweek", "size:>100mb", "C:\\Projects *.json".',
      'Use search_recent for modification-time windows, search_large for disk usage, search_by_extension for type categories, and search_in_path for a known directory.',
      'Use file_stats to count matches or total their size without listing paths.',
      'Use Grep only for file content. If Everything is not running, these tools return an explicit error.',
    ].join(' '),
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      searchFilesTool,
      searchRecentTool,
      searchLargeTool,
      fileStatsTool,
      searchByExtensionTool,
      searchInPathTool,
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  try {
    switch (request.params.name) {
      case 'search_files':
        return await handleSearchFiles(request.params.arguments || {});

      case 'search_recent':
        return await handleSearchRecent(request.params.arguments || {});

      case 'search_large':
        return await handleSearchLarge(request.params.arguments || {});

      case 'file_stats':
        return await handleFileStats(request.params.arguments || {});

      case 'search_by_extension':
        return await handleSearchByExtension(request.params.arguments || {});

      case 'search_in_path':
        return await handleSearchInPath(request.params.arguments || {});

      default:
        throw new Error(`Unknown tool: ${request.params.name}`);
    }
  } catch (error: any) {
    return {
      content: [
        {
          type: 'text' as const,
          text: `Error executing tool: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return {
    resources: getHelpResources(),
  };
});

server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  return await readHelpResource(request.params.uri);
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.error('MCP-ES Server running on stdio');
  console.error('ES.exe path:', process.env.ES_EXE_PATH || 'D:\\WORKSPACE\\tools\\common\\es.exe');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
