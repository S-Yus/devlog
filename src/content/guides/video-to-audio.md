---
title: "ffmpegで動画ファイルを音声ファイルに変換する"
description: "Windowsで動画ファイルを音声ファイルに変換する手順"
publishedAt: 2026-12-18
status: draft
category: development
tags:
  - cmd
  - ffmpeg
environment:
  - "WSL2 Ubuntu"
estimatedMinutes: 10
history:
  - at: "2026-12-18T11:45:16+09:00"
    summary: "初版公開"
draft: false
---
動画ファイル（MP4など）から音声のみを取り出したい場合、FFmpegを使えばコマンド一つで変換できる。
今回は、Windows環境でのFFmpegの導入から、音声の抽出、音質の指定、一括変換までの方法を紹介する。

## 1. FFmpegの導入
FFmpeg公式サイトからWindows向けのビルドをダウンロードする。

ダウンロードしたファイルを展開し、ffmpeg.exe が格納されている bin ディレクトリを環境変数 `Path` に追加する。
`C:\ffmpeg\bin`

設定後、ターミナルを開き直し、以下のコマンドで動作を確認する。
```cmd
ffmpeg -version
```

バージョン情報が表示されれば導入完了。

## 2. 動画をMP3に変換する
MP4形式の動画ファイルをMP3形式の音声ファイルに変換する。
```cmd
ffmpeg -i input.mp4 -vn output.mp3
```

- -i：入力ファイルの指定
- -vn：映像データを除外
- output.mp3：出力ファイル名

## 3. 音質を劣化させずに抽出する
元の音声データを再エンコードせず、そのまま抽出する場合は、-c:a copy を指定する。
```cmd
ffmpeg -i input.mp4 -vn -c:a copy output.m4a
```

再エンコードを行わないため、音質の劣化がなく、処理速度も速い。

ただし、元の音声コーデックが出力先のコンテナ形式に対応している必要がある。一般的なAAC音声を含むMP4ファイルであれば、M4A形式に抽出できる。

## 4. 音声のビットレートを指定する
MP3に変換する際、-b:a オプションを使用することで音声のビットレートを指定できる。

以下は192kbpsで出力する例。
```cmd
ffmpeg -i input.mp4 -vn -b:a 192k output.mp3
```

| ビットレート | 用途の目安 |
|---|---|
| 64kbps | 会話・音声記録 |
| 128kbps | ファイルサイズを抑えた音声 |
| 192kbps | 音質と容量のバランス |
| 320kbps | 高ビットレートのMP3 |


なお、元の音声より高いビットレートを指定しても、失われた音質が復元されるわけではない。

## 5. フォルダ内の動画を一括変換する
複数の動画ファイルを変換する場合は、ループ処理を利用する。 \
**コマンドプロンプト（CMD）**
```cmd
for %f in (*.mp4) do ffmpeg -i "%f" -vn "%~nf.mp3"
```
**PowerShell**
```powershell
Get-ChildItem -Filter *.mp4 | ForEach-Object {
    ffmpeg -i $_.FullName -vn "$($_.BaseName).mp3"
}
```

実行したディレクトリ内にあるすべてのMP4ファイルが、元のファイル名を維持したままMP3形式に変換される。
## まとめ
| 目的 | コマンド |
|---|---|
| 動作確認 | `ffmpeg -version` |
| MP3への変換 | `ffmpeg -i input.mp4 -vn output.mp3` |
| 再エンコードなしの抽出 | `ffmpeg -i input.mp4 -vn -c:a copy output.m4a` |
| ビットレートの指定 | `ffmpeg -i input.mp4 -vn -b:a 192k output.mp3` |


単純に音声を取り出したい場合は再エンコードなしの抽出を、互換性を重視する場合はMP3への変換を利用するとよい。

## 参考資料
- FFmpeg — Download
- FFmpeg — Documentation

## 関連リンク

- [Guide一覧](/guides/)
- [Devlog一覧](/devlog/)
- [Reading一覧](/reading/)
- [Projects](/projects/)
