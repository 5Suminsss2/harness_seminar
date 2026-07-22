#!/usr/bin/env node
// PostToolUse formatter for Write|Edit: prettier + eslint --fix on the saved
// file, if installed. No-op until the project is scaffolded — never blocks.

const { existsSync } = require('fs');
const { execFileSync } = require('child_process');

let data = '';
process.stdin.on('data', (chunk) => (data += chunk));
process.stdin.on('end', () => {
  let input;
  try {
    input = JSON.parse(data || '{}');
  } catch {
    process.exit(0);
  }

  const file = input?.tool_response?.filePath || input?.tool_input?.file_path;
  if (!file || !existsSync('package.json')) process.exit(0);

  const bin = (name) =>
    process.platform === 'win32' ? `node_modules/.bin/${name}.cmd` : `node_modules/.bin/${name}`;

  if (/\.(ts|tsx|js|jsx|json|css)$/.test(file)) {
    const prettier = bin('prettier');
    if (existsSync(prettier)) {
      try {
        execFileSync(prettier, ['--write', file], { stdio: 'ignore' });
      } catch {
        // best-effort; never block the turn
      }
    }
  }

  if (/\.(ts|tsx|js|jsx)$/.test(file)) {
    const eslint = bin('eslint');
    if (existsSync(eslint)) {
      try {
        execFileSync(eslint, ['--fix', file], { stdio: 'ignore' });
      } catch {
        // best-effort; never block the turn
      }
    }
  }

  process.exit(0);
});
