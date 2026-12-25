import fs from "fs/promises";
import { generateTreeByOperation, type KnowledgeTree } from "./converter/tree.js";
import { openAIClient } from "./llm/openai.js";
import { GENERATE_KNOWLEDGE_TREE_PROMPT } from "./prompt/tree.js";
import { convertOperationResult } from "./converter/operation.js";

const TEXT_CHUNK_SIZE = 1000;

async function main(
  title: string,
  filePath: string,
  folderPath: string
) {
  const now = Date.now();
  await fs.mkdir(`${folderPath}/${now}`, { recursive: true });
  let txtContent: string = "";
  try {
    txtContent = await fs.readFile(filePath, "utf-8");
  } catch (error) {
    console.error("Error reading file:", error);
    return;
  }
  // firstly, split the content into segments for further processing
  const segments = txtContent.split("。");
  console.log("Segments Length :", segments.length);
  const segmentsWithPeriod = segments.map(segment => segment + "。");
  const thousandSplitSegments = [];
  let tempSegment = "";
  for (const segment of segmentsWithPeriod) {
    if ((tempSegment + segment).length > TEXT_CHUNK_SIZE) {
      thousandSplitSegments.push(tempSegment);
      tempSegment = segment;
    } else {
      tempSegment += segment;
    }
  }
  if (tempSegment) {
    thousandSplitSegments.push(tempSegment);
  }
  console.log("Thousand Split Segments Length :", thousandSplitSegments.length);
  let knowledgeTree: KnowledgeTree = {
    id: crypto.randomUUID() as string,
    name: title,
    description: title,
    type: "topic",
    children: []
  };
  for (const index in thousandSplitSegments) {
    const segment = thousandSplitSegments[index];
    const prompt = `## 現在の知識木
${JSON.stringify(knowledgeTree, null, 2)}

## 新しいセグメント

${segment}`
    let operationResult;
    let instructions = GENERATE_KNOWLEDGE_TREE_PROMPT;
    for (let attempt = 1; attempt <= 3; attempt++) {
      const response = await openAIClient.getResponse(
        prompt,
        instructions,
        true,
        1,
        "gpt-6.1-terra"
      );
      try {
        operationResult = convertOperationResult(JSON.parse(response));
        break;
      } catch (error) {
        console.error(`Invalid operations for segment ${index}, attempt ${attempt}:`, error);
        instructions = GENERATE_KNOWLEDGE_TREE_PROMPT +
          "\n前回の出力は形式が不正でした。すべてのaddでnode.addedTypeを確認し、operations全体を再生成してください。";
      }
    }
    if (!operationResult) continue;
    console.log("New Operation:", operationResult.operations.length);
    // Apply the new operations to the knowledge tree
    knowledgeTree = generateTreeByOperation(knowledgeTree, operationResult, index);
    await fs.writeFile(`${folderPath}/${now}/knowledgeTree_${index}.json`, JSON.stringify(knowledgeTree, null, 2));
  }
}
const title = "【64-12】辞表？西郷が？バグだらけの明治政府β版 〜征韓論をめぐる亀裂〜【COTEN RADIO 西郷隆盛編12】";
const filePath = "./data/20261224230019/11.txt";
const folderPath = "./data/20261224230019";
main(title, filePath, folderPath);
