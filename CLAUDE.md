# Everything Search MCP - Claude Code Guidelines

## Mandatory Usage Policy

**This MCP server MUST be used for all file search operations.**

Whenever Claude Code needs to find files by:
- Name or pattern
- Date modified
- File size
- File type/extension
- Path/directory

Use the Everything Search MCP tools instead of:
- ❌ Bash `find` command
- ❌ Bash `ls -R` command
- ❌ PowerShell `Get-ChildItem -Recurse`
- ❌ Glob tool (for simple patterns)
- ❌ Bash find/ls -R/Get-ChildItem -Recurse [BLOCKED via PreToolUse hook with auto-retry since 2025-09-27]

## Tool Selection Guide

| Task | Tool | Example |
|------|------|---------|
| Find by name/pattern | `search_files` | `search_files({ pattern: "*.js" })` |
| Find recent files | `search_recent` | `search_recent({ hours: 24, extension: "md" })` |
| Find largest files | `search_large` | `search_large({ minSizeMB: 100, maxResults: 10 })` |
| Find by file type | `search_by_extension` | `search_by_extension({ type: "code" })` |
| Search in directory | `search_in_path` | `search_in_path({ path: "D:\\src", pattern: "*.ts" })` |

## When NOT to Use

- **Content searching** → Use `Grep` tool (searches file contents, not names)
- **Semantic code search** → Use `Serena MCP` (finds code symbols)
- **Everything service not running** → Disable bash-command-enforcer.ps1 hook for emergency fallback only

## Examples

### Example 1: Find Recent JavaScript Files
```typescript
search_recent({
  hours: 24,
  extension: "js",
  path: "D:\\WORKSPACE"
})
```

### Example 2: Find Large Files
```typescript
search_large({
  minSizeMB: 50,
  maxResults: 20,
  path: "D:\\WORKSPACE"
})
```

### Example 3: Find All Code Files
```typescript
search_by_extension({
  type: "code",
  pattern: "test",
  path: "D:\\WORKSPACE\\src"
})
```

### Example 4: Search Specific Directory
```typescript
search_in_path({
  path: "D:\\WORKSPACE\\tools",
  pattern: "*.exe",
  recursive: true
})
```

## Performance Benefits

- **Speed**: 400x faster than traditional methods (0.05s vs 20s)
- **Reliability**: No truncation, consistent results
- **Capabilities**: Date/size/attribute filtering unavailable in other tools
- **UX**: Instant results enable exploratory workflows

## Error Handling

If Everything service is not running:
```
Error: Everything service not running. Please start Everything.
```

**Solution**: Launch Everything desktop application.

## Architecture

- **Engine**: es.exe (Everything CLI)
- **Protocol**: MCP over stdio
- **Transport**: Node.js child_process
- **Performance**: NTFS index (instant search)

## Integration Points

This MCP server complements:
- **Grep** - Content searching
- **Serena** - Semantic code navigation
- **Read** - Reading specific files
- **Bash** - Other command-line operations

## Maintenance

- **Location**: `D:\WORKSPACE\tools-node\mcp-everything-search\`
- **Binary**: `D:\WORKSPACE\tools\common\es.exe`
- **Config**: `~/.claude.json` (server), `~/.claude/settings.json` (permissions)
- **Rebuild**: `cd D:\WORKSPACE\tools-node\mcp-everything-search && npm run build`

## Version

- **Version**: 1.0.0
- **MCP SDK**: @modelcontextprotocol/sdk@1.0.4
- **Created**: 2025-09-27
