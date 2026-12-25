import fs from "fs/promises";
import { convertToKnowledgeTree, convertToSingleTree, traverseTree, type KnowledgeTree } from "./converter/tree.js";
import { openAIClient } from "./llm/openai.js";
import { ABSTRACT_PROBLEM_PROMPT, EXTRACT_ANALOGY_PROMPT, EXTRACT_PROBLEM_STRUCTURE_PROMPT } from "./prompt/analyze.js";
import { convertToAbstractResult, convertToAnalysisResult } from "./converter/analysis.js";

const MIN_CHILDREN_NODES = 10;

async function main(filePath: string, folderPath: string) {
  let knowledgeTree = {} as KnowledgeTree;
  try {
    const knowledeTreeString = await fs.readFile(filePath, "utf-8");
    knowledgeTree = JSON.parse(knowledeTreeString);
    knowledgeTree = convertToKnowledgeTree(knowledgeTree);
  } catch (error) {
    console.error(error);
    return;
  }
  let problemNodes: KnowledgeTree[] = [];
  traverseTree(knowledgeTree, (node) => {
    if (node.insightTypes && node.insightTypes.includes("problem")) {
      const childrenNodes = [];
      traverseTree(node, (child) => {
        if (child.id !== node.id) {
          childrenNodes.push(child);
        }
      });
      if (childrenNodes.length < MIN_CHILDREN_NODES) {
        return;
      }
      console.log(`Problem Node: ${node.id} ${childrenNodes.length} nodes
Name: ${node.name}
Description: ${node.description}
Type: ${node.type}
Segment IDs: ${(node?.segmentIds || []).join(", ")}`);
      problemNodes.push(node);
    }
  });
  console.log(problemNodes.length);
  for (const problemNode of problemNodes) {
    let childrenNodes = [];
    traverseTree(problemNode, (node) => {
      if (node.id !== problemNode.id) {
        childrenNodes.push(node);
      }
    });
    analyzeTree(problemNode);
    return; // 1回だけ試すんので、早期return。後で消す。
  }
}

async function analyzeTree(tree: KnowledgeTree) {
  const analyze1Prompt = `## 現在のProblemノード：
${JSON.stringify(convertToSingleTree(tree), null, 2)}

## 現在の探索対象となる知識の木：
${JSON.stringify(convertToKnowledgeTree(tree), null, 2)}`;
  const analyze1ResultString = await openAIClient.getResponse(
    analyze1Prompt,
    EXTRACT_PROBLEM_STRUCTURE_PROMPT,
    true,
    1, 
    "gpt-6.1-terra"
  );
  let analyze1Result;
  try {
    analyze1Result = JSON.parse(analyze1ResultString);
    analyze1Result = convertToAnalysisResult(analyze1Result);
    // console.log(analyze1Result);
    await fs.writeFile(`${folderPath}/analyze1Result_${tree.id}.json`, JSON.stringify(analyze1Result, null, 2));
  } catch (error) {
    console.error("Failed to parse analyze1ResultString:", analyze1ResultString);
    console.error(error);
    return;
  }
  console.log("Analysis1 completed for tree:", tree.id);
//   console.log("Analysis result:", JSON.stringify(analyze1Result, null, 2));
  const analyzePrompt2 = `## 歴史的な問題解決事例を構造化したデータ
  
${JSON.stringify(analyze1Result, null, 2)}`;
  const analyze2ResultString = await openAIClient.getResponse(
    analyzePrompt2,
    ABSTRACT_PROBLEM_PROMPT,
    true,
    1,
    "gpt-6.1-terra"
  );
  let analyze2Result;
  try {
    analyze2Result = JSON.parse(analyze2ResultString);
    analyze2Result = convertToAbstractResult(analyze2Result);
    console.log(analyze2Result);
    fs.writeFile(`${folderPath}/analyze2Result_${tree.id}.json`, JSON.stringify(analyze2Result, null, 2));
  } catch (error) {
    console.error("Failed to parse analyze2ResultString:", JSON.stringify(analyze2Result, null, 2));
    console.error(error);
    return;
  }
  console.log("Analysis2 completed for tree:", tree.id);
  const analyzePrompt3 = `## 抽象化された歴史的問題構造

${JSON.stringify(analyze2Result, null, 2)}`;
  const analyze3ResultString = await openAIClient.getResponse(
    analyzePrompt3,
    EXTRACT_ANALOGY_PROMPT,
    true,
    1,
    "gpt-6.1-terra"
  );
  let analyze3Result;
  try {
    analyze3Result = JSON.parse(analyze3ResultString);
    console.log(analyze3Result);
    fs.writeFile(`${folderPath}/analyze3Result_${tree.id}.json`, JSON.stringify(analyze3Result, null, 2));
  } catch (error) {
    console.error("Failed to parse analyze3ResultString:", analyze3ResultString);
    console.error(error);
    return;
  }
}
const filePath = "./data/20261224235449/1798125039195/knowledgeTree_30.json";
const folderPath = "./data/20261224235449/1798125039195";
main(filePath, folderPath);