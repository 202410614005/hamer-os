#!/usr/bin/env node
/**
 * Auto Verify - PostToolUse Hook for Edit|Write
 * Runs lint and tests after Claude edits a source file. Blocks Claude on failure.
 * Logs to: ~/.claude/hooks-logs/
 *
 * Supported stacks (auto-detected from project root):
 *   Node.js  — npm run lint + npm run test (--if-present)
 *   Python   — python -m pytest -x -q
 *   Go       — go test ./...
 *
 * Exit codes:
 *   0  — checks passed (or skipped for non-source files)
 *   2  — checks failed → Claude sees the error and must fix before continuing
 *
 * Setup in .claude/settings.json:
 * {
 *   "hooks": {
 *     "PostToolUse": [{
 *       "matcher": "Edit|Write",
 *       "hooks": [{ "type": "command", "command": "node /path/to/auto-verify.js" }]
 *     }]
 *   }
 * }
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const SOURCE_EXTENSIONS = /\.(ts|tsx|js|jsx|py|go|rs|java|kt)$/;

const LOG_DIR = path.join(process.env.HOME || process.env.USERPROFILE, '.claude', 'hooks-logs');

function log(data) {
  try {
    if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true });
    const file = path.join(LOG_DIR, `${new Date().toISOString().slice(0, 10)}.jsonl`);
    fs.appendFileSync(file, JSON.stringify({ ts: new Date().toISOString(), hook: 'auto-verify', ...data }) + '\n');
  } catch {}
}

function findProjectRoot(startDir) {
  let dir = startDir;
  const markers = ['package.json', 'pyproject.toml', 'requirements.txt', 'go.mod'];
  for (let i = 0; i < 10; i++) {
    if (markers.some(m => fs.existsSync(path.join(dir, m)))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return startDir;
}

function runVerification(projectRoot) {
  const hasPkg    = fs.existsSync(path.join(projectRoot, 'package.json'));
  const hasPyproj = fs.existsSync(path.join(projectRoot, 'pyproject.toml'));
  const hasPyreq  = fs.existsSync(path.join(projectRoot, 'requirements.txt'));
  const hasGoMod  = fs.existsSync(path.join(projectRoot, 'go.mod'));

  const opts = { cwd: projectRoot, stdio: ['inherit', process.stderr, process.stderr] };

  if (hasPkg) {
    execSync('npm run lint --if-present', opts);
    execSync('npm run test --if-present', opts);
    return 'node';
  }

  if (hasPyproj || hasPyreq) {
    execSync('python -m pytest -x -q', opts);
    return 'python';
  }

  if (hasGoMod) {
    execSync('go test ./...', opts);
    return 'go';
  }

  return null;
}

async function main() {
  let input = '';
  for await (const chunk of process.stdin) input += chunk;

  let data;
  try {
    data = JSON.parse(input);
  } catch {
    console.log('{}');
    return;
  }

  const { tool_name, tool_input, session_id, cwd } = data;

  if (!['Edit', 'Write'].includes(tool_name)) {
    console.log('{}');
    return;
  }

  const filePath = tool_input?.file_path;
  if (!filePath || !SOURCE_EXTENSIONS.test(filePath)) {
    console.log('{}');
    return;
  }

  const absPath = path.isAbsolute(filePath) ? filePath : path.join(cwd || process.cwd(), filePath);
  const projectRoot = findProjectRoot(path.dirname(absPath));

  log({ level: 'START', file: absPath, projectRoot, session_id });

  try {
    const stack = runVerification(projectRoot);
    if (stack) {
      log({ level: 'PASS', file: absPath, stack, session_id });
    } else {
      log({ level: 'SKIP', reason: 'no recognized project root', file: absPath, session_id });
    }
    console.log('{}');
  } catch (e) {
    log({ level: 'FAIL', file: absPath, error: e.message, session_id });
    console.error('[auto-verify] Verification failed. Fix errors before continuing.');
    process.exit(2);
  }
}

if (require.main === module) {
  main();
} else {
  module.exports = { findProjectRoot, runVerification };
}
