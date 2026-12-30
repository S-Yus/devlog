---
title: "VSCodeでJavaの開発環境を構築する"
description: "JDKをインストールし、VSCodeでJavaを実行できる環境を構築する"
publishedAt: 2026-12-30
status: draft
category: development
tags:
  - Java
  - VScode
  - WSL
  - Ubuntu
  - Windows
environment:
  - "WSL2 Ubuntu"
estimatedMinutes: 10
history:
  - at: "2026-12-30T13:48:51+09:00"
    summary: "初版公開"
draft: false
---

Visual Studio Code（以下、VS Code）でJavaの開発環境を構築する手順をまとめる。

本記事では、WindowsとWSL（Ubuntu）の両方に対応する。VS Codeはインストール済みとする。

## 1. JDKの確認

Javaの開発には、JDK（Java Development Kit）が必要になる。

Windowsの場合はPowerShell、WSLの場合はUbuntuのターミナルで、以下のコマンドを実行する。

```bash
java --version
```
```bash
javac --version
```

両方のバージョンが表示されれば、基本的な開発環境はインストール済みである。コマンドが見つからない場合は、次の手順でJDKをインストールする。

## 2. JDKのインストール

### Windowsの場合

以下のいずれかの公式サイトからJDKをダウンロードし、インストールする。

- [Oracle Java Downloads](https://www.oracle.com/java/technologies/downloads/)
- [Microsoft Build of OpenJDK](https://learn.microsoft.com/ja-jp/java/openjdk/download)

インストール後、PowerShellを開き直し、バージョンを確認する。

```bash
java --version
```
```bash
javac --version
```

### WSL（Ubuntu）の場合

Ubuntuのターミナルで以下のコマンドを実行する。

```bash
sudo apt update
```
```bash
sudo apt install default-jdk
```

インストール後、バージョンを確認する。

```bash
java --version
```
```bash
javac --version
```

WindowsにインストールしたJDKとWSL内のJDKは別の環境にある。WSLで開発する場合は、WSL内にJDKをインストールする。

## 3. VS Codeの拡張機能をインストール

WSLを使用する場合は、Windows側のVS CodeにMicrosoft製の **WSL** 拡張機能をインストールする。その後、Ubuntuのターミナルで作業ディレクトリを開き、以下のコマンドを実行する。

```bash
code .
```

VS Codeの左下にWSLへの接続状態が表示されていることを確認する。

VS Codeの拡張機能（Extensions）を開き、以下を検索してインストールする。

- **Extension Pack for Java**（Microsoft）

[Extension Pack for Java](https://marketplace.visualstudio.com/items?itemName=vscjava.vscode-java-pack)

WSLを使用している場合は、拡張機能をWSL側にインストールする。

## 4. Javaプログラムの実行

任意の作業ディレクトリに `Main.java` を作成し、以下のコードを記述する。

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}
```

VS Code上に表示される `Run` を押して実行する。または、ターミナルから以下のコマンドを実行する。

```bash
javac Main.java
```
```bash
java Main
```

以下が表示されれば、Javaの開発環境の構築は完了である。

```text
Hello, World!
```

## 参考

- [Getting Started with Java in VS Code](https://code.visualstudio.com/docs/java/java-tutorial)
- [Developing in WSL](https://code.visualstudio.com/docs/remote/wsl)

## 関連リンク

- [Guide一覧](/guides/)
- [Devlog一覧](/devlog/)
- [Reading一覧](/reading/)
- [Projects](/projects/)
