import { execFileSync } from 'node:child_process';

const runGit = (args) => execFileSync('git', args, {
  encoding: 'utf8',
  stdio: ['ignore', 'pipe', 'ignore'],
}).trim();

try {
  runGit(['rev-parse', '--show-toplevel']);
} catch {
  console.log('Gitリポジトリ外のためGitフック設定をスキップしました。');
  process.exit(0);
}

let currentPath = '';
try {
  currentPath = runGit(['config', '--local', '--get', 'core.hooksPath']);
} catch {
  currentPath = '';
}

if (currentPath && currentPath !== '.githooks') {
  console.warn(`core.hooksPathが「${currentPath}」に設定済みのため，上書きしませんでした。`);
  console.warn('必要に応じて git config core.hooksPath .githooks を実行してください。');
  process.exit(0);
}

execFileSync('git', ['config', '--local', 'core.hooksPath', '.githooks'], {
  stdio: 'ignore',
});
console.log('Gitフックを有効化しました。');
