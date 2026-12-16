# 記事を投稿する手順

### 1. プロジェクトを最新にする
```bash
cd ~/workspace/yusei-dev
git switch main
git pull --ff-only
```
### 2. 記事またはProjectsを作る
- **完成した手順・解説**を書く場合は`Guide`。
```bash
npm run new:guide -- install-lean-on-wsl
```
生成先:
`src/content/guides/install-lean-on-wsl.md`

- **日誌**を書く場合は`Devlog - Journal`。
```bash
npm run new:journal
```
生成先:
`src/content/devlog/2026-08-06.md`

- **開発途中の記録**を書く場合は`Devlog`。
```bash
npm run new:devlog -- first-llm-test
```
生成先:
`src/content/devlog/first-llm-test.md`

- **論文や記事をざっくり読む**場合は`Reading`。
```bash
npm run new:reading -- performance-law-of-large-language-models
```
生成先:
`src/content/reading/performance-law-of-large-language-models.md`

- **重要な論文をがっつり読む**場合は詳細版の`Reading`。
```bash
npm run new:reading:deep -- performance-law-of-large-language-models
```
同じ生成先に，メソッド，実験，限界，関連論文まで書けるテンプレートが生成される。

- **制作物や継続中のプロジェクトを紹介する**場合は`Projects`。
```bash
npm run new:project -- bulletin-board
```
生成先:
`src/content/projects/bulletin-board.md`

Projectsもほかの記事と同じMarkdown形式で，`draft`，更新履歴，前後の記事，いいね，検索，RSSの対象になる。再現手順は`Guide`，制作中の詳しい経過は`Devlog`へ書き，Project記事には制作物の概要，設計上の判断，現在の状態，関連リンクをまとめる。

Markdown記事のslugには小文字英数字とハイフンだけを使う。
```text
O: install-lean-on-wsl
X: Install_Lean
X: 日本語タイトル
```

### 3. VS Codeで編集する
プロジェクト全体を開く場合：
```bash
code .
```
作成した`Guide`だけを開く場合：
```bash
code src/content/guides/install-lean-on-wsl.md
```
記事タイトルはファイル先頭の`Frontmatter`で設定する。
```markdown
---
title: "WSL2 UbuntuにLeanをインストールする"
description: "WSL2 UbuntuへLean 4を導入し，動作確認するまでの手順。"
publishedAt: 2026-08-05
status: verified
category: development
tags:
  - Lean
  - WSL2
environment:
  - "Windows 11"
  - "WSL2 Ubuntu"
  - "Node.js 24"
estimatedMinutes: 20
history: []
draft: true
---
```
執筆中は`draft: true`のまま。

`Project`のFrontmatterは次の形。

```markdown
---
title: "掲示板"
description: "仕組みを理解しながら実装する小規模な掲示板"
publishedAt: 2026-12-16
status: ongoing
tags:
  - Web
technologies:
  - Node.js
  - SQLite
repositoryUrl: "https://github.com/ユーザー名/リポジトリ名"
siteUrl: ""
history: []
draft: true
---
```

`repositoryUrl`と`siteUrl`は任意。公開先がまだなければ，値を空欄のままにする。

### 4. ローカルで表示を確認する
```bash
npm run dev
```
ターミナルに表示されたURLをブラウザで開く。通常は次:
```text
http://localhost:4321
```
`Guide`なら以下:
```text
http://localhost:4321/guides/
```
`Devlog`なら以下:
```text
http://localhost:4321/devlog/
```
`Reading`なら以下:
```text
http://localhost:4321/reading/
```
`Projects`なら以下:
```text
http://localhost:4321/projects/
```
開発環境では`draft: true`の記事も表示される。

### 5. 公開状態へ変更する
記事が完成したら，`Frontmatter`を変更する。
```markdown
draft: false
```
`Guide`は，実際に手順を確認できた場合に次の状態にする。
```markdown
status: verified
```
公開時は記事を`git add`してcommitするだけでよい。commit直前にGitフックが`history`を自動生成し，同じcommitに含める。

新規記事には`初版公開`が追加される。更新記事では，コード，数式，URL，数値，重要表現，一定量以上の本文変更が履歴になる。句読点，空白，見出し階層，コメント，短い表記修正だけなら追加されない。下書きは`history: []`のままcommitできる。

生成結果は次の形になる。
```markdown
history:
  - at: "2026-08-08T12:00:00+09:00"
    summary: "初版公開"
  - at: "2026-08-09T18:30:00+09:00"
    summary: "検証手順を追加"
```
`Devlog`の`status`は以下から選ぶ。
```markdown
planning
ongoing
blocked
completed
abandoned
```
| status | 使う場面 |
|---|---|
| `planning` | まだ着手前。計画や調査項目を整理している |
| `ongoing` | 作業・検証を進めている途中 |
| `blocked` | エラーや外部要因で進められない |
| `completed` | 目的を達成し，作業が完了した |
| `abandoned` | 中止した。今後続ける予定がない |

`Reading`の`status`は以下から選ぶ。

| status | 使う場面 |
|---|---|
| `unread` | 未読 |
| `skimmed` | ざっくり読みが終わった |
| `read` | 全体を読み終えた |
| `deep-read` | 手法や実験結果まで精読した |

読書中は`readAt: `を空欄のままにする。読み終えたら読了日を入れる。

```markdown
status: read
readAt: 2026-08-10
```

本文の`読書履歴`は読んだ範囲や理解度の記録，Frontmatterの`history`はサイトでの公開・更新履歴として使い分ける。

`Project`の`status`は以下から選ぶ。

| status | 使う場面 |
|---|---|
| `planning` | 構想や設計を整理している |
| `ongoing` | 開発・改善を続けている |
| `paused` | 一時的に作業を止めている |
| `completed` | 当初の目的を達成した |
| `archived` | 終了し，今後は更新しない |

### 6. 本番ビルドを確認する
先に記事をcommitし，更新履歴が入った後にビルドを確認する。
```bash
npm run check
npm run build
```
両方ともエラーなく終わることを確認。
検索も確認する場合：
```bash
npm run preview
```
表示されたURLで`/search/?q=Lean`を開く。

### 7. GitHubへpushする
変更内容を確認。
```bash
git status
git diff
```
`Guide`の場合：
```bash
git add src/content/guides/install-lean-on-wsl.md
git commit -m "Add guide: Install Lean on WSL"
git push origin main
```
`Devlog`の場合：
```bash
git add src/content/devlog/first-llm-test.md
git commit -m "Add devlog: First LLM test"
git push origin main
```
`Reading`の場合：
```bash
git add src/content/reading/performance-law-of-large-language-models.md
git commit -m "Add reading: Performance law of large language models"
git push origin main
```
`Projects`の場合：
```bash
git add src/content/projects/bulletin-board.md
git commit -m "Add project: Bulletin board"
git push origin main
```

### 8. 自動公開を確認する
push後は自動で処理される。
1. GitHub Actionsで検査
2. Cloudflareがリポジトリを取得
3. Astroがサイトを生成
4. Pagefindが検索インデックスを生成
5. yusei.devへ公開
確認する場所は次の2つ:
GitHubリポジトリの"Actions"
Cloudflareプロジェクトの"Deployments"
どちらも成功したら，記事URLを開く。
```url
https://yusei.dev/guides/install-lean-on-wsl/
```
### 普段使うコマンドまとめ
```bash
cd ~/workspace/yusei-dev
git switch main
git pull --ff-only

npm run new:guide -- article-slug
# または npm run new:reading -- paper-slug
# または npm run new:reading:deep -- paper-slug
# または npm run new:project -- project-slug
code .
npm run dev

# 執筆後，draft: falseへ変更

git add src/content/guides/article-slug.md
git commit -m "Add guide: Article title"
npm run build
git push origin main
# git push origin main まで実行すると公開処理が始まる。
```

`npm install`時にGitフックが自動で有効化される。commit時に履歴が入らない場合は次を一度実行する。

```bash
npm run setup:hooks
```

`npm run history -- 記事パス`は手動確認・復旧用で，通常の公開手順では使わない。

### リンクのつけ方
#### サイト内リンク
`[Guides一覧](/guides/)`
特定の記事へのリンク：
`[Astroで軽量な静的サイトを構築する](/guides/astro-static-site-basics/)`
Devlogへのリンク：
`[開発記録](/devlog/first-site-build/)`
Readingへのリンク：
`[論文メモ](/reading/performance-law-of-large-language-models/)`

#### 外部サイトへのリンク
[Astro公式ドキュメント](https://docs.astro.build/)
文章中でも使えます。
詳しい仕様は[Astro公式ドキュメント](https://docs.astro.build/)を確認してください。

#### 同じ記事内の見出しへのリンク
`[トラブルシューティングへ移動](#トラブルシューティング)`
リンク先になる見出し：
`## トラブルシューティング`
URLをそのまま表示する
`<https://yusei.dev/>`

#### 画像を表示する
画像は次の場所へ入れる。
'public/images/'
たとえば：
`public/images/lean-install-result.png`
記事には次のように書きます。
`![Leanのインストール結果](/images/lean-install-result.png)`
[]の中には，画像の内容を説明する文章を書く。
画像をクリックできるリンクにする
`[![Leanのインストール結果](/images/lean-install-result.png)](/images/lean-install-result.png)`
よく使う形
- `[Astro公式ドキュメント](https://docs.astro.build/)`
- `[Pagefind公式ドキュメント](https://pagefind.app/)`
- `[関連するGuide](/guides/astro-static-site-basics/)`
- `[表示する文字](リンク先)`\

### 数式を書く

数式はLaTeX記法を使う。文章中の短い数式は`$`で囲む。

```markdown
モデルサイズを $S$，MMLUスコアを $P$ とする。
```

独立した数式は`$$`で囲む。

```markdown
$$
P = a \\log S + b
$$
```

複数行の数式：

```markdown
$$
\\begin{aligned}
P &= f(N, h, d, T, S) \\\\
  &= a \\log N + b \\log T + c
\\end{aligned}
$$
```

`\documentclass`，`\begin{document}`，`\end{document}`などのLaTeX文書全体の記述は不要。数式部分だけを書く。

### 音声ファイルを配置する
1. `public/audio`に音声ファイルを配置
2. 記事に埋め込む
```html
<audio controls preload="metadata">
  <source src="/audio/lean-installation-guide.mp3" type="audio/mpeg">
  音声を再生できません。
</audio>
```
3. ダウンロードリンクも付ける
```markdown
[音声ファイルをダウンロード](/audio/lean-installation-guide.mp3)
```
4. 組み合わせる場合
```markdown
<audio controls preload="metadata">
  <source src="/audio/lean-installation-guide.mp3" type="audio/mpeg">
  音声を再生できません。
</audio>

<p>
  <a href="/audio/lean-installation-guide.mp3" download>
    音声ファイルをダウンロード
  </a>
</p>
```
