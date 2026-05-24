import { readFileSync, existsSync, writeFileSync } from 'node:fs';

export function readMarkdown(path) {
  if (!existsSync(path)) {
    throw new Error(`File not found: ${path}`);
  }
  return readFileSync(path, 'utf-8');
}

export function writeOutput(path, content) {
  writeFileSync(path, content, 'utf-8');
}

export { existsSync } from 'node:fs';
