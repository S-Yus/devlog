---
title: "WSLで「:Zone.Identifier」を消す方法"
description: "WSLで「:Zone.Identifier」を消す方法"
publishedAt: 2026-12-16
status: draft
category: development
tags:
  - Windows
  - WSL
  - Ubuntu
environment:
  - Windows（ビルド 10.0.26300）
  - WSL 2.4.13 / カーネル 5.15.167.4
  - Ubuntu 24.04.5 LTS
  - inotify-tools 3.22.6
estimatedMinutes: 20
history:
  - at: "2026-12-16T01:35:10+09:00"
    summary: "初版公開"
draft: false
---
Windows のエクスプローラーで WSL のフォルダ（`\\wsl.localhost\Ubuntu\...`）にファイルをコピペすると、こんなファイルが一緒にできることがあります。

```
$ ls
report.pdf
report.pdf:Zone.Identifier
```

放っておくとどんどん増えます。筆者の環境では、気づいたときにはホームフォルダ以下に **2,600 個以上** たまっていました。この記事では、このファイルの正体と、消し方・出さない方法をまとめます。

## TL;DR

- 正体は、Windows がダウンロードしたファイルに付ける **「インターネットから来た」という印**（Mark of the Web）
- **消しても問題ない**：`find ~ -name '*:Zone.Identifier' -type f -delete`
- コピペを続けたまま出さないなら、**WSL 側で自動削除するスクリプトを常駐させる**のがおすすめ

## 正体：Mark of the Web

ブラウザでファイルをダウンロードすると、Windows はそのファイルに「どこから来たか」という情報を付けます。中身はただのテキストです。

```
[ZoneTransfer]
ZoneId=3
ReferrerUrl=https://example.com/
HostUrl=https://example.com/report.pdf
```

`ZoneId` は、ファイルがどこから来たかを表す番号です。

| ZoneId | 意味 |
|---|---|
| 0 | ローカルコンピューター |
| 1 | ローカル イントラネット |
| 2 | 信頼済みサイト |
| 3 | インターネット |
| 4 | 制限付きサイト |

ダウンロードした exe を開くと「このファイルはインターネットから取得しました」と警告が出たり、Office ファイルが「保護ビュー」で開いたりするのは、この印があるからです。

### なぜ WSL では別ファイルとして見えるのか

Windows（NTFS）では、この印はファイル本体とは別の**代替データストリーム**（Alternate Data Stream, ADS）という裏側の領域に入っています。そのため、普段はエクスプローラーにも表示されません。

エクスプローラーでコピーすると、この ADS も一緒にコピーされます。ところが、WSL の Linux 側のファイルシステム（ext4）には ADS の仕組みがありません。そこで WSL は、ADS を `ファイル名:Zone.Identifier` という**普通のファイル**として書き出します。これが正体です。

つまり、次の2つの条件がそろうと必ずできます。

1. ダウンロードなどで、ファイルに印（ADS）が付いている
2. それを Windows 側の操作（エクスプローラーのコピペやドラッグ＆ドロップなど）で WSL のフォルダにコピーする

自分で作ったファイルのように、もともと印のないファイルならできません。

## 消しても大丈夫？

**大丈夫です。** Linux 側ではどのプログラムもこのファイルを使いません。ホーム以下をまとめて消すコマンドはこれです。

```bash
# 消す前に、何が対象になるか確認
find ~ -name '*:Zone.Identifier' -type f

# まとめて削除
find ~ -name '*:Zone.Identifier' -type f -delete
```

## 出さない方法

| 方法 | コピペのまま使える | 手間 | Windows のセキュリティへの影響 |
|---|---|---|---|
| 1. WSL の `cp` でコピーする | ✕ | 少 | なし |
| 2. コピー前に `Unblock-File` で印を外す | ○ | 毎回 | なし |
| 3. **WSL 側で自動削除する（おすすめ）** | ○ | 最初だけ | なし |
| 4. Windows に印を付けさせない | ○ | 最初だけ | **あり（非推奨）** |

### 1. WSL の `cp` でコピーする

WSL から `/mnt/c` 経由でコピーすれば、ファイルの中身だけがコピーされ、印は付いてきません。

```bash
cp /mnt/c/Users/<ユーザー名>/Downloads/report.pdf ~/work/
cp -r /mnt/c/Users/<ユーザー名>/Downloads/project ~/work/
```

確実ですが、エクスプローラーでコピペしたい人には向きません。

### 2. コピー前に印を外す

PowerShell の `Unblock-File` で印を外してからコピペすれば、`:Zone.Identifier` はできません。ファイルのプロパティにある「許可する」にチェックを入れるのと同じ操作です。

```powershell
# ダウンロードフォルダのファイルからまとめて印を外す
Get-ChildItem $HOME\Downloads -Recurse | Unblock-File
```

ただし、ダウンロードするたびに実行が必要です。また、印を外したファイルは、開くときに警告が出なくなります。信用できるファイルにだけ使いましょう。

### 3. WSL 側で自動削除する（おすすめ）

エクスプローラーでのコピペは今までどおり続けて、**できた瞬間に WSL 側で消す**方法です。Windows 側の設定は一切変えないので、セキュリティにも影響しません。

Linux のファイル監視の仕組み（inotify）を使います。まず `inotify-tools` をインストールします。

```bash
sudo apt install -y inotify-tools
```

次のスクリプトを `~/.local/bin/zone-identifier-cleaner.sh` として保存します。

```bash
#!/usr/bin/env bash
# 監視フォルダに作られる *:Zone.Identifier を見つけ次第削除する
[ $# -gt 0 ] || { echo "usage: $0 <監視するフォルダ>..." >&2; exit 2; }
find "$@" -name '*:Zone.Identifier' -type f -delete   # 起動時に既存分も掃除
inotifywait -m -r -q -e create -e moved_to --format '%e %w%f' "$@" |
while read -r event path; do
  if [[ "$event" == *ISDIR* ]]; then
    # フォルダごとコピーされた場合、監視が付く前に中身ができていることがあるので走査する
    find "$path" -name '*:Zone.Identifier' -type f -delete
  elif [[ "$path" == *:Zone.Identifier ]]; then
    rm -f -- "$path"
  fi
done
```

```bash
chmod +x ~/.local/bin/zone-identifier-cleaner.sh

# 試しに動かす（Ctrl+C で終了）
~/.local/bin/zone-identifier-cleaner.sh ~/work
```

この状態でエクスプローラーから `~/work` にファイルやフォルダをコピペすると、`:Zone.Identifier` はできた直後に消えます。

#### ポイント：フォルダごとのコピペにも対応する

`inotifywait -r` は、新しくできたフォルダにも自動で監視を付けます。ただ、フォルダごとコピペした場合は、**監視が付く前に中のファイルができてしまう**ことがあります。そのため、フォルダができたら中身を `find` で調べて掃除しています。

なお、inotifywait の `--include ':Zone\.Identifier$'` で対象を絞る書き方もできそうに見えます。しかしこれを使うと、条件に合わない新しいフォルダに監視が付かなくなり、サブフォルダ内のファイルを取りこぼしました。そのため、絞り込みはスクリプト側で行っています。

#### 監視するフォルダは絞る

inotify で監視できるフォルダの数には上限があります（`/proc/sys/fs/inotify/max_user_watches`、筆者の環境では 65,536）。`.venv` や `node_modules` を含むホームフォルダ全体を監視すると、簡単に上限を超えます（筆者の環境ではホーム以下に約 10 万フォルダありました）。

**コピペ先として使うフォルダだけを指定**しましょう。複数のフォルダも指定できます。

```bash
~/.local/bin/zone-identifier-cleaner.sh ~/work ~/Downloads-wsl
```

どうしても広く監視したい場合は、上限を引き上げます。

```bash
echo 'fs.inotify.max_user_watches=524288' | sudo tee /etc/sysctl.d/99-inotify.conf
sudo sysctl --system
```

#### WSL の起動時に自動で動かす（systemd）

WSL で systemd が有効になっていれば（`/etc/wsl.conf` に `[boot]` `systemd=true` があれば）、ユーザーサービスとして常駐させられます。

`~/.config/systemd/user/zone-identifier-cleaner.service`:

```ini
[Unit]
Description=Delete Zone.Identifier files copied from Windows

[Service]
ExecStart=%h/.local/bin/zone-identifier-cleaner.sh %h/work
Restart=on-failure

[Install]
WantedBy=default.target
```

`%h` はホームフォルダに置き換わります。監視したいフォルダに合わせて書き換えてください。

```bash
systemctl --user daemon-reload
systemctl --user enable --now zone-identifier-cleaner.service

# 動作確認
systemctl --user status zone-identifier-cleaner.service
```

これで、WSL を起動するたびに自動で監視が始まります。

### 4. Windows に印を付けさせない（非推奨）

グループポリシーの「添付ファイルのゾーン情報を保持しない」を有効にすると、ダウンロードしたファイルに印が付かなくなります。レジストリで設定するならこうです。

```powershell
New-Item -Force 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Policies\Attachments' | Out-Null
Set-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Policies\Attachments' -Name SaveZoneInformation -Type DWord -Value 1
```

ただしこの設定では、ダウンロードしたファイルを開くときの警告、SmartScreen、Office の保護ビューといった**Windows の安全機能がまとめて効かなくなります**。マルウェア対策の大事な仕組みなので、`:Zone.Identifier` を消したいだけなら方法 3 をおすすめします。すでに印が付いているファイルには効果がない点にも注意してください。

## おまけ：Git に紛れ込ませない

うっかり `git add .` でコミットしないように、Git 全体で無視する設定にしておくと安心です。

```bash
mkdir -p ~/.config/git
echo '*:Zone.Identifier' >> ~/.config/git/ignore
```

## まとめ

- `:Zone.Identifier` は、Windows の「インターネットから来た」という印（ADS）が、WSL 上で普通のファイルとして見えているもの
- WSL 上では不要なので、消して問題ない
- コピペを続けるなら、inotify で自動削除するのが Windows の安全機能を損なわずに済む方法
  - フォルダごとのコピペに備えて、新しいフォルダの中身も調べる
  - 監視するフォルダはコピペ先に絞る

## 動作確認環境

- Windows（ビルド 10.0.26300）
- WSL 2.4.13 / カーネル 5.15.167.4
- Ubuntu 24.04.5 LTS
- inotify-tools 3.22.6

## 関連リンク

- [Guide一覧](/guides/)
- [Devlog一覧](/devlog/)
- [Reading一覧](/reading/)
- [Projects](/projects/)
