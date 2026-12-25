1 : transcript/coten-radio-transcript で、ラジオの音声ファイルを取得
    transcript/coten-radio-transcript/src/coten_radio_transcript/main.py の17行目の数字部分を編集し、取得するラジオの回を決め、以下を実行

```
cd transcript/coten-radio-transcript
uv run src/coten_radio_transcript/main.py
```

2 : transcript/coten-radio-transcript/seed/[newID] のフォルダを、node/seed に貼り付け、node/data/[newID]フォルダを新規作成

3 : node/src/transcribe.ts の filePath, title, description, outputFilePath を編集し以下を実行

```
cd node
npm run build
npm run transcribe
```

4 : node/src/generate.ts の title, filePath, folderPath を編集し、以下を実行

```
cd node
npm run build
npm run generate
```

5 : node/src/analyze.ts の filePath（knowledgeGraphのJSONのパス）, folderPathを編集し、以下を実行

```
cd node
npm run build
npm run analyze
```

6 : ５の結果のanalyze1Result_[id].jsonとanalyze3Result_[id].jsonをcoten-analogyのpublic/[番組id]配下に置き、ちょっとHome.tsxを直せば、反映できます。