---
title: "IC Coder"
description: "SuicaとPINを使って、手元のファイルをロック・解除するCLI"
publishedAt: 2026-12-16
status: completed
tags:
  - Development
  - Windows
  - WSL
  - Encryption
technologies:
  - Python
  - PC/SC
  - FeliCa
  - Windows DPAPI
  - AES-256-GCM
repositoryUrl: "https://github.com/S-Yus/ic-coder"
siteUrl: ""
history:
  - at: "2026-12-16T21:31:27+09:00"
    summary: "初版公開"
  - at: "2026-12-16T21:33:41+09:00"
    summary: "状態を更新"
  - at: "2026-12-17T18:25:05+09:00"
    summary: "「概要」と「目的」などの概要，コード例と参照先を更新"
draft: false
---

## 概要

IC Coderは、SuicaなどのICカードとPINで、手元のファイルをロック・解除するPython製のCLIです。ファイルをロックすると拡張子が `.iclock` になり、解除するときは登録したカードをリーダーにかざしてPINを入力します。カードをなくしたときや別のPCで開きたいときは、初期設定で発行する復旧キーを使えます。

## 目的

普段持ち歩くSuicaを、PC上のファイルを開く操作に使えないかと思ったのがきっかけです。カードをかざす操作は取り入れつつ、カードの識別子だけではファイルを開けない構成にしました。また、カードやPCを失っても、自分のファイルまで失わないように復旧手段を用意しました。

## 担当範囲

- PC/SC経由のカード読み取りと、カード登録・ロック・解除のCLI
- 暗号化ファイル形式と復旧キーによる解除の実装
- WindowsとWSLからの起動方法の整備、GitHubへの公開

## 設計と実装

SuicaのIDmは登録したカードを見分けるために使います。IDmは読み取りで取得できる値なので、ファイルの暗号鍵には使いません。ファイルごとにランダムな鍵を作り、AES-256-GCMで暗号化します。その鍵は、ロック時点で登録済みのカード用の公開鍵と、復旧用の公開鍵でそれぞれ暗号化して保存します。

カードで解除するときは、PINとカード識別子、WindowsのDPAPIで保護した端末秘密を使って、カード用の秘密鍵を取り出します。WSLから起動した場合も、カードリーダーへのアクセスはWindows側のPythonが担当します。

## 現在の状態

カード登録、ファイルの暗号化・復号、復旧キーによる解除を実装しました。ダミーファイルで暗号化した後、元と同じ内容に戻ることを確認しています。Windows実機でのカード読み取りと、WSLからの一連の操作は、今回の更新時には確認していません。

あとから登録したカードでは、登録前にロックしたファイルは開けません。試すときは元ファイルのコピーを使い、復旧キーは別に保管してください。

## 関連リンク

- [GitHub：S-Yus/ic-coder](https://github.com/S-Yus/ic-coder)
- [Guide一覧](/guides/)
- [Devlog一覧](/devlog/)
- [Reading一覧](/reading/)
- [Projects一覧](/projects/)---
title: "IC Coder"
description: "SuicaとPINを使って、手元のファイルをロック・解除するCLI"
publishedAt: 2026-12-16
status: completed
tags:
  - Development
  - Windows
  - WSL
  - Encryption
technologies:
  - Python
  - PC/SC
  - FeliCa
  - Windows DPAPI
  - AES-256-GCM
repositoryUrl: "https://github.com/S-Yus/ic-coder"
siteUrl: ""
history:
  - at: "2026-12-16T21:31:27+09:00"
    summary: "初版公開"
  - at: "2026-12-16T21:33:41+09:00"
    summary: "状態を更新"
draft: false
---

## 概要

IC Coderは、SuicaなどのICカードとPINで、手元のファイルをロック・解除するPython製のCLIです。ファイルをロックすると拡張子が `.iclock` になり、解除するときは登録したカードをリーダーにかざしてPINを入力します。カードをなくしたときや別のPCで開きたいときは、初期設定で発行する復旧キーを使えます。

## 目的

普段持ち歩くSuicaを、PC上のファイルを開く操作に使えないかと思ったのがきっかけです。カードをかざす操作は取り入れつつ、カードの識別子だけではファイルを開けない構成にしました。また、カードやPCを失っても、自分のファイルまで失わないように復旧手段を用意しました。

## 担当範囲

- PC/SC経由のカード読み取りと、カード登録・ロック・解除のCLI
- 暗号化ファイル形式と復旧キーによる解除の実装
- WindowsとWSLからの起動方法の整備、GitHubへの公開

## 設計と実装

SuicaのIDmは登録したカードを見分けるために使います。IDmは読み取りで取得できる値なので、ファイルの暗号鍵には使いません。ファイルごとにランダムな鍵を作り、AES-256-GCMで暗号化します。その鍵は、ロック時点で登録済みのカード用の公開鍵と、復旧用の公開鍵でそれぞれ暗号化して保存します。

カードで解除するときは、PINとカード識別子、WindowsのDPAPIで保護した端末秘密を使って、カード用の秘密鍵を取り出します。WSLから起動した場合も、カードリーダーへのアクセスはWindows側のPythonが担当します。

## 現在の状態

カード登録、ファイルの暗号化・復号、復旧キーによる解除を実装しました。ダミーファイルで暗号化した後、元と同じ内容に戻ることを確認しています。Windows実機でのカード読み取りと、WSLからの一連の操作は、今回の更新時には確認していません。

あとから登録したカードでは、登録前にロックしたファイルは開けません。試すときは元ファイルのコピーを使い、復旧キーは別に保管してください。

## 関連リンク

- [GitHub：S-Yus/ic-coder](https://github.com/S-Yus/ic-coder)
- [Guide一覧](/guides/)
- [Devlog一覧](/devlog/)
- [Reading一覧](/reading/)
- [Projects一覧](/projects/)