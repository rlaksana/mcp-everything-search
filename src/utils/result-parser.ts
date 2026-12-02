export interface ParsedResult {
  path: string;
  filename: string;
  directory: string;
  extension: string;
}

export interface DetailedResult extends ParsedResult {
  sizeBytes: number;
  dateModified: string;
}

export class ResultParser {
  static parseOutput(output: string): ParsedResult[] {
    if (!output || output.trim() === '') {
      return [];
    }

    const lines = output.trim().split('\n');
    const results: ParsedResult[] = [];

    for (const line of lines) {
      const trimmedLine = line.trim();
      if (!trimmedLine) continue;
      results.push(this.toParsedResult(trimmedLine));
    }

    return results;
  }

  static parseDetailedOutput(output: string): DetailedResult[] {
    if (!output || output.trim() === '') {
      return [];
    }

    return output
      .trim()
      .split('\n')
      .map((line) => line.replace(/\r$/, ''))
      .filter(Boolean)
      .map((line) => {
        const [size, dateModified, ...pathParts] = line.split('\t');
        return {
          ...this.toParsedResult(pathParts.join('\t')),
          sizeBytes: parseInt(size, 10) || 0,
          dateModified: dateModified || '',
        };
      })
      .filter((result) => result.path.length > 0);
  }

  private static toParsedResult(path: string): ParsedResult {
    const lastSlashIndex = Math.max(path.lastIndexOf('\\'), path.lastIndexOf('/'));

    if (lastSlashIndex === -1) {
      return {
        path,
        filename: path,
        directory: '',
        extension: this.getExtension(path),
      };
    }

    const directory = path.substring(0, lastSlashIndex);
    const filename = path.substring(lastSlashIndex + 1);

    return {
      path,
      filename,
      directory,
      extension: this.getExtension(filename),
    };
  }

  static formatResults(results: ParsedResult[], _includeStats: boolean = false): string {
    if (results.length === 0) {
      return 'No results found.';
    }

    let output = `Found ${results.length} result(s):\n\n`;

    for (const result of results) {
      output += `${result.path}\n`;
    }

    return output.trim();
  }

  static formatDetailedResults(results: DetailedResult[]): string {
    if (results.length === 0) {
      return 'No results found.';
    }

    const lines = results.map(
      (result) => `${this.formatBytes(result.sizeBytes)}  ${result.dateModified}  ${result.path}`
    );

    return [`Found ${results.length} result(s):`, '', ...lines].join('\n');
  }

  static formatBytes(bytes: number): string {
    if (bytes < 1024) {
      return `${bytes} B`;
    }

    const units = ['KB', 'MB', 'GB', 'TB'];
    let value = bytes / 1024;
    let unitIndex = 0;

    while (value >= 1024 && unitIndex < units.length - 1) {
      value /= 1024;
      unitIndex++;
    }

    return `${value.toFixed(1)} ${units[unitIndex]}`;
  }

  static formatResultsAsJson(results: ParsedResult[]): any {
    return {
      count: results.length,
      results: results.map((r) => ({
        path: r.path,
        filename: r.filename,
        directory: r.directory,
        extension: r.extension,
      })),
    };
  }

  private static getExtension(filename: string): string {
    const lastDotIndex = filename.lastIndexOf('.');
    if (lastDotIndex === -1 || lastDotIndex === 0) {
      return '';
    }
    return filename.substring(lastDotIndex + 1).toLowerCase();
  }
}
