import OpenAI, { toFile } from "openai";
import fsPromises from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { basename } from "node:path";
import { openAIClient } from "./llm/openai.js";
import { CORRECT_TRANSCRIPTION_PROMPT, GENERATE_HISTORY_KEYWORDS_PROMPT } from "./prompt/transcribe.js";
import { applyTranscriptionDiff, convertToTranscriptionCorrection } from "./converter/diff.js";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const execFileAsync = promisify(execFile);

async function compressAudio(
  inputPath: string,
  outputPath: string
): Promise<void> {
  await execFileAsync("ffmpeg", [
    "-y",
    "-i", inputPath,
    "-vn",
    "-ac", "1",
    "-ar", "24000",
    "-c:a", "libmp3lame",
    "-b:a", "64k",
    "-map_metadata", "-1",
    outputPath,
  ]);
}

async function splitAudio(
  inputPath: string,
  outputDir: string,
  segmentTime = 600
): Promise<string[]> {
  await fsPromises.mkdir(outputDir, { recursive: true });

  await execFileAsync("ffmpeg", [
    "-y",
    "-i", inputPath,
    "-vn",
    "-ac", "1",
    "-ar", "24000",
    "-c:a", "libmp3lame",
    "-b:a", "64k",
    "-map_metadata", "-1",
    "-f", "segment",
    "-segment_time", String(segmentTime),
    "-reset_timestamps", "1",
    `${outputDir}/chunk_%03d.mp3`,
  ], { maxBuffer: 10 * 1024 * 1024 });

  return (await fsPromises.readdir(outputDir))
    .filter(name => /^chunk_\d+\.mp3$/.test(name))
    .sort()
    .map(name => `${outputDir}/${name}`);
}

export async function transcribe(
  filePath: string,
  title: string,
  description: string,
  keywords: string[]
): Promise<string> {
  const buffer = await fsPromises.readFile(filePath);

  console.log("File:", filePath);
  console.log("Size:", buffer.length / 1024 / 1024, "MiB");

  if (buffer.length > 25_000_000) {
    throw new Error("File size exceeds 25MB");
  }

  const file = await toFile(
    buffer,
    basename(filePath),
    { type: "audio/mpeg" }
  );

  console.log("Starting transcription...");
  console.time("transcription");

  const result = await openai.audio.transcriptions.create({
    file,
    model: "gpt-transcribe",
    prompt: `鎌倉時代の元寇に関する歴史解説ポッドキャスト。
    
テーマ：${title}

説明：${description}

キーワード：${keywords.join(", ")}`,
    keywords: keywords,
  });

  console.timeEnd("transcription");
  
  console.log("Starting correction...");
  console.time("correction");

  let correctedTranscript: string = result.text;

  try {
    const correctionPropmt = `動画タイトル: ${title}
参考となる歴史用語：${keywords.join(", ")}
文字起こし: ${correctedTranscript}`
    const correctionResponse = await openAIClient.getResponse(
      correctionPropmt,
      CORRECT_TRANSCRIPTION_PROMPT,
      true,
      1,
      "gpt-6.1-terra"
    );
    let correctionData = JSON.parse(correctionResponse);
    correctionData = convertToTranscriptionCorrection(correctionData);
    correctedTranscript = applyTranscriptionDiff(correctedTranscript, correctionData.diff);
  } catch (error) {
    console.error("Failed to apply transcription corrections:", error);
  }
  console.timeEnd("correction");

  return correctedTranscript;
}

async function main(filePath: string, title: string, description: string, outputFilePath: string) {
  console.log("Title:", title);
  console.log("Generating keywords...");
  const keywordResponse = await openAIClient.getResponse(
`タイトル: ${title}
説明: ${description}`,
    GENERATE_HISTORY_KEYWORDS_PROMPT,
    true,
  );
  let keywords: string[] = [];
  try {
    const parsed = JSON.parse(keywordResponse);
    if (parsed.keywords && Array.isArray(parsed.keywords)) {
      keywords = parsed.keywords;
    }
  } catch (error) {
    console.error("Failed to parse keyword response:", error);
    return;
  }
  console.log("Finished generating keywords");
  console.log("Keywords Length:", keywords.length);
  const files = await splitAudio(
    filePath,
    "data/20261224005501/chunks"
  );

  const transcripts: string[] = [];

  for (const file of files) {
    const text = await transcribe(file, title, description, keywords);
    transcripts.push(text);
  }

  let correctedTranscript: string = transcripts.join("\n");

  await fsPromises.mkdir(`data/20261224005501`, { recursive: true });
  await fsPromises.writeFile(outputFilePath, correctedTranscript);
}

// to change target file, please edit filepath and title and description and outputFilePath accordingly
const filePath = "seed/20261224230019/11_compressed.mp3";
const title = "【64-12】辞表？西郷が？バグだらけの明治政府β版 〜征韓論をめぐる亀裂〜【COTEN RADIO 西郷隆盛編12】";
const description = "主要陣は海外視察に、「留守」政府の改革／久光と西郷のわだかまり／征韓論と西郷の心中／上奏を巡る命がけのやりとり／薩摩勢大勢辞職、高まる氏族の不満";
const outputFilePath = `data/20261224230019/11.txt`;

main(filePath, title, description, outputFilePath).catch(console.error);