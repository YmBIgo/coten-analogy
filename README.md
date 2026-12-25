# 歴史から学ぶ現代経営

COTEN RADIO の音声を文字起こしし、歴史上の課題と施策を分析します。Web アプリでは、歴史上の施策と、それを参考にした現代の経営施策を対応づけて閲覧できます。

## 登録済みの事例を見る

Node.js と npm を用意し、リポジトリの直下で次のコマンドを実行します。

```sh
cd coten-analogy
npm ci
npm run dev
```

ターミナルに表示された URL を開き、事例一覧から見たい回を選びます。

## 新しい事例を追加する

音声の取得には uv と Python 3.15 以上、文字起こしには FFmpeg（`ffmpeg`）が必要です。文字起こしから分析までは OpenAI API を使うため、実行するシェルで環境変数 `OPENAI_API_KEY` を設定してください。

以下ではリンカン編の第 11 回を例に使います。各コマンド例はリポジトリの直下から実行してください。

### 1. 音声を取得する

[main.py](transcript/coten-radio-transcript/src/coten_radio_transcript/main.py) の `if ("62-" not in entry.title):` にある `62-` を、取得したいシリーズの番号に変更します。RSS のタイトルにこの文字列を含む回をまとめて取得します。

```sh
cd transcript/coten-radio-transcript
uv run src/coten_radio_transcript/main.py
```

音声と番組情報は `transcript/coten-radio-transcript/seed/<取得ID>/` に保存されます。取得 ID は実行日時を表す 14 桁の数字です。ファイル名は取得順に `0.mp3`、`0.txt` から始まります。対象の回は同じ番号のテキストファイルのタイトルで確認してください。

### 2. 音声を文字起こしする

取得したフォルダを丸ごと `node/seed/` にコピーし、`node/data/<取得ID>/` を作成します。

[transcribe.ts](node/src/transcribe.ts) の末尾にある次の値を更新します。例では対象の音声が `10.mp3` です。

| 変数 | 設定例 |
| --- | --- |
| `filePath` | `seed/20261225204911/10.mp3` |
| `title` | `10.txt` の先頭行にあるタイトル |
| `description` | `10.txt` の 2 行目以降にある番組説明 |
| `outputFilePath` | `data/20261225204911/10.txt` |

同じファイルの `main` 内にある `splitAudio` の第 2 引数も、`data/20261225204911/chunks/10` のように回ごとの空のフォルダに変更します。処理はこのフォルダ内の分割音声をすべて読み込むため、以前の音声が残っていると文字起こしに混ざります。

```sh
cd node
npm ci
npm run build
npm run transcribe
```

### 3. 知識木を生成する

[generate.ts](node/src/generate.ts) の末尾で `title` に番組タイトル、`filePath` に手順 2 の出力先（例 `./data/20261225204911/10.txt`）、`folderPath` にその親フォルダ（例 `./data/20261225204911`）を設定します。

```sh
cd node
npm run build
npm run generate
```

`node/data/<取得ID>/<生成時刻>/` に、文字起こしの区間ごとに `knowledgeTree_<区間番号>.json` が保存されます。今回作成されたフォルダから、区間番号が最も大きいファイルを選びます。

### 4. 課題と施策を分析する

[analyze.ts](node/src/analyze.ts) の末尾で `filePath` に手順 3 で選んだ JSON のパス、`folderPath` にその親フォルダのパスを設定します。どちらも `node/` からの相対パスです。

```sh
cd node
npm run build
npm run analyze
```

現在の実装は、`problem` として分類されたノードのうち、子孫ノードが 30 個以上ある最初の 1 件を分析します。該当する課題がない場合は分析結果が生成されません。

### 5. Web アプリに事例を登録する

1. `coten-analogy/public/<番組ID>/` を作成し、手順 4 の出力から同じ課題 ID を持つ `analyze1Result_<課題ID>.json` と `analyze3Result_<課題ID>.json` をコピーします。登録済みのリンカン編では、番組 ID が `62-11`、課題 ID が `n14` です。
2. [data.ts](coten-analogy/src/data.ts) の `cases` に事例を追加します。`id` は番組 ID、`problemNodeId` は課題 ID です。歴史事例の `problemNodeId` と経営事例の `sourceProblemNodeId` が同じ課題 ID になっていることを確認します。
3. `title` に一覧で表示する課題名、`historyLabel` と `businessLabel` に各画面の見出しを設定します。`illustration` には [App.css](coten-analogy/src/App.css) で背景画像を指定したクラス名を使います。
4. 経営事例の `sourceSolutionNames` にある参照名が歴史事例の `solutions[].name` と異なる場合は、`data.ts` の `historicalNames` に参照名から歴史上の施策名への対応を追加します。

Web アプリを起動し、事例一覧から追加した回を開いて、歴史と経営の両画面で施策の対応を確認します。
