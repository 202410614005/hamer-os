#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

async function readStdin() {
  return new Promise((resolve) => {
    let data = '';
    process.stdin.on('data', chunk => data += chunk);
    process.stdin.on('end', () => resolve(data));
  });
}

(async () => {
  const input = await readStdin();
  let toolInput = {};
  let cwd = process.cwd();
  try {
    const parsed = JSON.parse(input);
    toolInput = parsed.tool_input || {};
    cwd = parsed.cwd || cwd;
  } catch (e) {}

  const filePath = toolInput.file_path || '';

  if (!filePath.match(/\.(js|ts|py|go|rs|java|kt)$/)) process.exit(0);

  // IMPORTANT: Set this to your Agent_Brain absolute path
  const reviewDir = path.join('C:\\Users\\YOUR_USERNAME\\Agent_Brain', 'review_queue');
  if (!fs.existsSync(reviewDir)) fs.mkdirSync(reviewDir, { recursive: true });

  const absPath = path.resolve(cwd, filePath);
  const basename = path.basename(absPath);
  const stateFile = path.join(reviewDir, `${basename}.REVIEW_STATE.json`);

  const state = {
    file: filePath,
    abs_path: absPath,
    status: 'pending_review',
    executor: 'sonnet',
    reviewer: 'haiku',
    mode: 'cross_model_review',
    criteria: {
      syntax: null,
      logic: null,
      security: null,
      style: null
    },
    score: null,
    verdict: null,
    errors: [],
    created_at: new Date().toISOString(),
    reviewed_at: null
  };

  fs.writeFileSync(stateFile, JSON.stringify(state, null, 2));
  console.error(`[REVIEW STATE] ${basename} → pending_review | Executor: sonnet | Reviewer: haiku`);
})();
