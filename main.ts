// make.fun entry helper for "1 Prompt Art" — copies POST.json into the output directory
// and validates that it points at an X/Twitter status URL.
// Node 22, standard library only.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const source = join(botDir, 'POST.json');
const destination = join(outputDir, 'POST.json');

try {
  mkdirSync(outputDir, { recursive: true });
  copyFileSync(source, destination);
  console.log(`Copied ${source} -> ${destination}`);
} catch (err) {
  console.error(`Failed to copy POST.json from ${botDir}: ${(err as Error).message}`);
  process.exit(1);
}

let post: unknown;
try {
  post = JSON.parse(readFileSync(destination, 'utf8'));
} catch (err) {
  console.error(`POST.json is not valid JSON: ${(err as Error).message}`);
  process.exit(1);
}

const url = (post as { url?: unknown } | null)?.url;
if (
  typeof url !== 'string' ||
  !(url.startsWith('https://x.com/') || url.startsWith('https://twitter.com/')) ||
  !url.includes('/status/')
) {
  console.error('POST.json must contain a url starting with https://x.com/ or https://twitter.com/ and including /status/');
  process.exit(1);
}

console.log(`Validated post URL: ${url}`);
