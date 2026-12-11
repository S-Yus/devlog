---
title: "LLMの最適計算量"
description: "モデルサイズのみではなく学習データ量もバランスよく増やす方が高性能になる"
publishedAt: 2026-08-13
sourceType: paper
sourceTitle: "Training Compute-Optimal Large Language Models"
sourceUrl: "https://example.com"
authors:
  - "Jordan Hoffmann et al."
status: skimmed
# unread | skimmed | read | deep-read
# 読み終えたら YYYY-MM-DDを入力。途中なら空欄のまま。
readAt: 
tags:
  - LLM
history: 
  - at: "2026-08-16T00:00:00+09:00"
    summary: "初版公開"
draft: false
---

## 要点

<!-- この論文を1〜3文で説明する。 -->

> **一言で言うと：**同じ計算量なら、モデルをただ巨大化するより、モデルサイズと学習データ量をバランスよく増やす方が高性能になる

## 問題設定

限られた計算予算の中で、
- モデルをどこまで大きくするか
- どれだけ多くのデータで学習させるか
をどう配分するのが最適かを調べている。

## 核心

従来はモデルサイズを大きくすることが重視されていたが、本論文では、
> モデルサイズを増やすなら、学習トークン数も同程度の割合で増やすべき
と主張している。

## 主な結果
- モデルサイズと学習トークン数は、計算量に対してほぼ同じ割合で増やすのが最適
> Chinchilla：70Bパラメータ、1.4T tokens
> Gopher：280Bパラメータ、約300B tokens
- 同程度の学習計算量でChinchillaの方が高性能
- MMLUではGopher 60.0%に対しChinchilla 67.6%

## 自分の解釈

モデル性能は単純なパラメータ数だけでは決まらず、「モデルの大きさに対して十分な量の学習をしているか」も重要だと分かる。

つまり、大きいだけで学習不足のモデルより、少し小さくても十分に学習したモデルの方が効率がよい。

## 疑問と確認事項
- この法則は現在のLLMでもそのまま成立するか
- データの「量」だけでなく「質」をどう扱うか
- MoEなど別のモデル構造でも同じ結果になるか
- Lossの最適化と実際の能力の最適化は完全に一致するか
- 推論コストまで含めた場合の最適モデルサイズはどうなるか

## 読書履歴

### 2026-08-13

**状態:** 未読

<!-- 読んだ範囲と，次に読む箇所を書く。 -->

## 参照先

- [論文](https://example.com)
- [コード](https://example.com)

## 関連リンク

- [Guide一覧](/guides/)
- [Devlog一覧](/devlog/)
- [Reading一覧](/reading/)
- [Projects](/projects/)
