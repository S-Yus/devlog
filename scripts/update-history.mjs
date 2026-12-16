import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  appendHistory,
  formatJapanTimestamp,
  planHistoryUpdate,
} from './history-rules.mjs';

const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const fileArgument = args.find((argument) => !argument.startsWith('--'));

if (!fileArgument) {
  console.error('使い方: npm run history -- src/content/.../記事.md [--dry-run]');
  process.exit(1);
}

const filePath = resolve(projectRoot, fileArgument);
const relativePath = relative(projectRoot, filePath).split(sep).join('/');
if (!/^src\/content\/(?:guides|devlog|reading|projects)\/.+\.md$/.test(relativePath)) {
  console.error('src/content/guides，devlog，reading，projects内のMarkdownを指定してください。');
  process.exit(1);
}

const currentSource = await readFile(filePath, 'utf8');

let previousSource;
try {
  previousSource = execFileSync('git', ['show', `HEAD:${relativePath}`], {
    cwd: projectRoot,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  });
} catch {
  previousSource = undefined;
}

const plan = planHistoryUpdate(previousSource, currentSource);
if (plan.action === 'skip') {
  const messages = {
    draft: '下書きのため更新履歴は追加しません。',
    'already-added': '現在の変更に対する更新履歴はすでに追加されています。',
    minor: `細かい変更のみです（正規化後の変更量: ${plan.textChangeSize ?? 0}文字）。更新履歴は追加しません。`,
  };
  console.log(messages[plan.reason]);
  process.exit(0);
}

const timestamp = formatJapanTimestamp();

if (dryRun) {
  console.log(`追加予定: ${timestamp} ${plan.summary}`);
  process.exit(0);
}

await writeFile(filePath, appendHistory(currentSource, timestamp, plan.summary), 'utf8');
console.log(`更新履歴を追加しました: ${plan.summary}`);
