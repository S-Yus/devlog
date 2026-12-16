import { execFileSync, spawnSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import {
  appendHistory,
  formatJapanTimestamp,
  planHistoryUpdate,
} from './history-rules.mjs';

const git = (args, options = {}) => execFileSync('git', args, {
  cwd: projectRoot,
  encoding: 'utf8',
  stdio: ['ignore', 'pipe', 'pipe'],
  ...options,
});

const rootResult = spawnSync('git', ['rev-parse', '--show-toplevel'], {
  cwd: process.cwd(),
  encoding: 'utf8',
});
if (rootResult.status !== 0) process.exit(0);
const projectRoot = rootResult.stdout.trim();

const stagedFiles = git([
  'diff',
  '--cached',
  '--name-only',
  '--diff-filter=ACMR',
  '-z',
]).split('\0').filter((file) =>
  /^src\/content\/(?:guides|devlog|reading|projects)\/.+\.md$/.test(file),
);

if (stagedFiles.length === 0) process.exit(0);

const partiallyStaged = stagedFiles.filter((file) => {
  const result = spawnSync('git', ['diff', '--quiet', '--', file], { cwd: projectRoot });
  return result.status === 1;
});

if (partiallyStaged.length > 0) {
  console.error('更新履歴の自動生成を安全に行うため，次の記事の未ステージ変更を先にステージしてください。');
  for (const file of partiallyStaged) console.error(`  ${file}`);
  console.error('\ngit add <記事パス> を実行し，もう一度commitしてください。');
  process.exit(1);
}

const timestamp = formatJapanTimestamp();
let addedCount = 0;

for (const file of stagedFiles) {
  const currentSource = git(['show', `:${file}`]);
  let previousSource;
  try {
    previousSource = git(['show', `HEAD:${file}`]);
  } catch {
    previousSource = undefined;
  }

  const plan = planHistoryUpdate(previousSource, currentSource);
  if (plan.action === 'skip') {
    if (plan.reason === 'minor') console.log(`history: ${file} は軽微な変更のため追記なし`);
    continue;
  }

  const updatedSource = appendHistory(currentSource, timestamp, plan.summary);
  await writeFile(resolve(projectRoot, file), updatedSource, 'utf8');
  git(['add', '--', file]);
  console.log(`history: ${file} に「${plan.summary}」を追加`);
  addedCount += 1;
}

if (addedCount > 0) console.log(`history: ${addedCount}件の記事を自動更新しました。`);
