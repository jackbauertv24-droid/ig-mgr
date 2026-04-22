import { IgCliConfig } from "./types";

export function output(data: unknown, pretty?: boolean): void {
  const indent = pretty ? 2 : 0;
  process.stdout.write(JSON.stringify(data, null, indent) + "\n");
}

export function outputError(message: string, code?: string): void {
  const err = { error: true, message, ...(code ? { code } : {}) };
  process.stdout.write(JSON.stringify(err) + "\n");
  process.exit(1);
}
