#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

import { searchFilesTool, handleSearchFiles } from './tools/search-files.js';
import { searchRecentTool, handleSearchRecent } from './tools/search-recent.js';
import { searchLargeTool, handleSearchLarge } from './tools/search-large.js';
import { searchByExtensionTool, handleSearchByExtension } from './tools/search-by-extension.js';
import { searchInPathTool, handleSearchInPath } from './tools/search-in-path.js';
import { getHelpResources, readHelpResource } from './resources/help-resources.js';

const server = new Server(
  {
    name: 'everything-search',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
      resources: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      searchFilesTool,
      searchRecentTool,
      searchLargeTool,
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

  console.error('Everything Search MCP Server running on stdio');
  console.error('ES.exe path:', process.env.ES_EXE_PATH || 'D:\\WORKSPACE\\tools\\common\\es.exe');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
