import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);

export interface ESExecutorOptions {
  pattern?: string;
  maxResults?: number;
  caseSensitive?: boolean;
  matchPath?: boolean;
  regex?: boolean;
  sortBy?: 'name' | 'size' | 'date-modified' | 'date-created';
  sortDescending?: boolean;
  path?: string;
  parent?: string;
  regex_pattern?: string;
  attributes?: string;
  detailed?: boolean;
}

export class ESExecutor {
  private esExePath: string;

  constructor() {
    this.esExePath = process.env.ES_EXE_PATH || 'D:\\WORKSPACE\\tools\\common\\es.exe';
  }

  async execute(options: ESExecutorOptions): Promise<string> {
    const args: string[] = [];

    if (options.caseSensitive) {
      args.push('-case');
    }

    if (options.matchPath) {
      args.push('-match-path');
    }

    if (options.regex) {
      args.push('-regex');
    }

    if (options.maxResults) {
      args.push('-n', options.maxResults.toString());
    }

    if (options.sortBy) {
      const sortMap: Record<string, string> = {
        name: 'name',
        size: 'size',
        'date-modified': 'date-modified',
        'date-created': 'date-created',
      };
      args.push('-sort', sortMap[options.sortBy]);

      if (options.sortDescending) {
        args.push('-sort-descending');
      }
    }

    if (options.path) {
      args.push('-path', options.path);
    }

    if (options.parent) {
      args.push('-parent', options.parent);
    }

    if (options.attributes) {
      args.push(`/a${options.attributes}`);
    }

    if (options.detailed) {
      args.push('-tsv', '-no-header', '-date-format', '1', '-size-format', '1', '-size', '-dm');
    }

    if (options.pattern) {
      this.pushPattern(args, options.pattern);
    }

    try {
      const { stdout, stderr } = await execFileAsync(this.esExePath, args, {
        maxBuffer: 10 * 1024 * 1024,
        timeout: 30000,
      });

      if (stderr && !stderr.includes('Error 8')) {
        throw new Error(`ES.exe error: ${stderr}`);
      }

      return stdout;
    } catch (error: any) {
      if (error.code === 8 || error.message?.includes('Error 8')) {
        throw new Error('Everything service not running. Please start Everything.');
      }
      throw error;
    }
  }

  async getResultCount(pattern: string, path?: string): Promise<number> {
    return this.runStats('-get-result-count', pattern, path);
  }

  async getTotalSize(pattern: string, path?: string): Promise<number> {
    return this.runStats('-get-total-size', pattern, path);
  }

  private async runStats(command: string, pattern: string, path?: string): Promise<number> {
    const args = [command, '/a-d'];

    if (path) {
      args.push('-path', path);
    }

    this.pushPattern(args, pattern);

    const { stdout } = await execFileAsync(this.esExePath, args, {
      timeout: 10000,
    });
    return parseInt(stdout.trim(), 10) || 0;
  }

  private pushPattern(args: string[], pattern: string): void {
    // ES parses a single argv containing spaces as one literal phrase, so split multi-term queries.
    // Double-quoted phrases stay intact as one argv, e.g. '"Program Files" ext:exe'.
    args.push(...(pattern.match(/"[^"]*"|\S+/g) ?? []));
  }
}
