#!/usr/bin/env node
/**
 * Compatibility shim: agent-kit historically shipped validate.mjs.
 * The product validator lives in validate-audiodn-project.mjs (from ai-plugin).
 */
import { realpathSync } from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const mod = await import(pathToFileURL(join(here, 'validate-audiodn-project.mjs')).href);

export const runValidation = mod.runValidation;
export const printFindings = mod.printFindings;

// /tmp and macOS temp dirs are symlinks; compare real paths like the product validator.
function invokedDirectly() {
  try {
    return (
      Boolean(process.argv[1]) &&
      realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))
    );
  } catch {
    return false;
  }
}

if (invokedDirectly()) {
  const root = process.argv[2] || '.';
  const result = runValidation(root, {});
  printFindings(result);
  process.exit(result.errorCount > 0 ? 1 : 0);
}
