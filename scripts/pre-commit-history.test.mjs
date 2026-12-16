import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { countHistoryEntries, splitDocument } from './history-rules.mjs';

const hookScript = fileURLToPath(new URL('./pre-commit-history.mjs', import.meta.url));

const git = (cwd, args) => execFileSync('git', args, {
  cwd,
  encoding: 'utf8',
  stdio: ['ignore', 'pipe', 'pipe'],
});

const newArticle = `---
title: "Test"
description: "Test article"
publishedAt: 2026-12-14
status: ongoing
tags:
  - Test
technologies:
  - Astro
history: []
draft: false
---

## 記録

フックの確認。
`;

test('commit前処理が新規公開記事の履歴を生成して再ステージする', async () => {
  const repository = await mkdtemp(join(tmpdir(), 'yusei-history-hook-'));
  const article = 'src/content/projects/test-project.md';

  try {
    git(repository, ['init', '-q']);
    const articlePath = join(repository, article);
    await mkdir(dirname(articlePath), { recursive: true });
    await writeFile(articlePath, newArticle, 'utf8');
    git(repository, ['add', '--', article]);

    execFileSync(process.execPath, [hookScript], { cwd: repository, stdio: 'pipe' });

    const workingSource = await readFile(articlePath, 'utf8');
    const stagedSource = git(repository, ['show', `:${article}`]);
    assert.equal(countHistoryEntries(splitDocument(workingSource).frontmatter), 1);
    assert.equal(countHistoryEntries(splitDocument(stagedSource).frontmatter), 1);
    assert.match(stagedSource, /summary: "初版公開"/);

    execFileSync(process.execPath, [hookScript], { cwd: repository, stdio: 'pipe' });
    const secondRunSource = git(repository, ['show', `:${article}`]);
    assert.equal(countHistoryEntries(splitDocument(secondRunSource).frontmatter), 1);
  } finally {
    await rm(repository, { recursive: true, force: true });
  }
});

test('記事に未ステージ変更があるときは安全に停止する', async () => {
  const repository = await mkdtemp(join(tmpdir(), 'yusei-history-hook-partial-'));
  const article = 'src/content/devlog/2026-12-14.md';

  try {
    git(repository, ['init', '-q']);
    const articlePath = join(repository, article);
    await mkdir(dirname(articlePath), { recursive: true });
    await writeFile(articlePath, newArticle, 'utf8');
    git(repository, ['add', '--', article]);
    await writeFile(articlePath, `${newArticle}\n未ステージの追記\n`, 'utf8');

    const result = spawnSync(process.execPath, [hookScript], {
      cwd: repository,
      encoding: 'utf8',
    });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /未ステージ変更/);
    assert.equal(await readFile(articlePath, 'utf8'), `${newArticle}\n未ステージの追記\n`);
  } finally {
    await rm(repository, { recursive: true, force: true });
  }
});
