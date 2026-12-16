---
title: "IC Coder"
description: "Suicaをかざしてファイルを暗号化・復号する操作を試作する"
publishedAt: 2026-12-16
status: completed
tags:
  - Development
  - WSL
  - Ubuntu
  - Encryption
technologies:
  - Python
  - PC/SC
  - FeliCa
  - Encryption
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

IC Coderは、Suicaをリーダーにかざして、ファイルの暗号化・復号を始められるようにする個人開発プロジェクトです。PaSoRi RC-S300でカードを読み取り、PythonのCLIから操作する形を考えています。現時点で公開しているのはカードの読み取り部分で、暗号化・復号はまだ実装していません。

## 目的

普段持ち歩いているカードを、手元のファイルを開く操作に使えないか試したのがきっかけです。カードをかざすだけなら操作は簡単ですが、誰でも読み取れる情報にファイルの安全性を任せることはできません。そこで、カードの読み取りと鍵の管理を分けて、どこまで使いやすくできるかを試します。

## 担当範囲

- PC/SC経由でのカード読み取りと、結果を確認するCLIの実装
- 暗号化・復号の操作手順と、鍵・復旧方法の設計
- READMEの整備とGitHubへのソース公開

## 設計と実装

読み取り部分はPythonと `pyscard` で実装しました。対応するリーダーを通じて、カードの基本情報やFeliCaの識別子（IDm）を取得できます。カードへの書き込みは行いません。

暗号化側では、**Suicaは操作のきっかけに使い、IDmを暗号鍵には使わない**方針です。IDmはカードを識別する値で、通常の読み取りで取得できます。IDmをハッシュしても、元の値を知っていれば同じ結果を計算できるため、秘密の鍵の代わりにはなりません。[SonyのFeliCa技術資料](https://www.sony.net/Products/felica/business/tech-support/data/fls_scrty_1.12.pdf#page=9)

まずはカードとは別にパスフレーズを用意し、そこから鍵を生成して、既存のライブラリでファイルの暗号化と改ざんの検出を行う案を検討しています。この案では、カードを紛失してもパスフレーズで復旧できる一方、カードの提示だけで本人確認ができるわけではありません。[libsodiumのファイル暗号化ドキュメント](https://doc.libsodium.org/secret-key_cryptography/secretstream)

## 現在の状態

カード読み取り用のCLIとREADMEを公開しました。実カードの読み取り結果やデバッグログは、識別子などが含まれうるため公開していません。

次は、カードなしで小さなファイルを暗号化し、元と同じ内容に復号できるところまで作ります。誤ったパスフレーズや改ざんされたファイルでは復号に失敗することを確認してから、カードをかざす操作をつなぎます。Ubuntu／WSLでのリーダー接続についても、再現できた手順を別途まとめます。

## 関連リンク

- [GitHub：S-Yus/ic-coder](https://github.com/S-Yus/ic-coder)
- [Guide一覧](/guides/)
- [Devlog一覧](/devlog/)
- [Reading一覧](/reading/)
- [Projects一覧](/projects/)