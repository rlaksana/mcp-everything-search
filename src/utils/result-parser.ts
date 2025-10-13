export interface ParsedResult {
  path: string;
  filename: string;
  directory: string;
  extension: string;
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

      const lastSlashIndex = Math.max(
        trimmedLine.lastIndexOf('\\'),
        trimmedLine.lastIndexOf('/')
      );

      if (lastSlashIndex === -1) {
        results.push({
          path: trimmedLine,
          filename: trimmedLine,
          directory: '',
          extension: this.getExtension(trimmedLine)
        });
      } else {
        const directory = trimmedLine.substring(0, lastSlashIndex);
        const filename = trimmedLine.substring(lastSlashIndex + 1);

        results.push({
          path: trimmedLine,
          filename: filename,
          directory: directory,
          extension: this.getExtension(filename)
        });
      }
    }

    return results;
  }

  static formatResults(results: ParsedResult[], includeStats: boolean = false): string {
    if (results.length === 0) {
      return 'No results found.';
    }

    let output = `Found ${results.length} result(s):\n\n`;

    for (const result of results) {
      output += `${result.path}\n`;
    }

    return output.trim();
  }

  static formatResultsAsJson(results: ParsedResult[]): any {
    return {
      count: results.length,
      results: results.map(r => ({
        path: r.path,
        filename: r.filename,
        directory: r.directory,
        extension: r.extension
      }))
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
