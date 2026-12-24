import { convertString } from "../utils/values.js";
import type { OperationResult } from "./operation.js";

export type InsightType = "problem" | "decision";

export const knowledgeTreeTypes = ["topic", "concept", "event", "problem", "solution", "outcome"] as const;
export type KnowledgeTreeType = (typeof knowledgeTreeTypes)[number];

export const isKnowledgeTreeType = (value: string): value is KnowledgeTreeType => {
  return knowledgeTreeTypes.some(type => type === value);
};

export type KnowledgeTree = {
  id: string;
  name: string;
  description: string;
  type: KnowledgeTreeType | "not found";
  insightTypes?: InsightType[];
  segmentIds?: string[];
  children: KnowledgeTree[];
};

export function convertToKnowledgeTree(data: any): KnowledgeTree {
  // Implement the conversion logic here if needed
  return {
    id: convertString(data.id),
    name: convertString(data.name),
    description: convertString(data.description),
    type: isKnowledgeTreeType(data.type) ? convertString(data.type) as KnowledgeTreeType : "not found",
    insightTypes: data?.insightTypes?.map(convertString) || [],
    segmentIds: data?.segmentIds?.map(convertString) || [],
    children: (data.children ?? []).map(convertToKnowledgeTree),
  }
}

export function convertToSingleTree(data: any): KnowledgeTree {
  // Implement the conversion logic here if needed
  return {
    id: convertString(data.id),
    name: convertString(data.name),
    description: convertString(data.description),
    type: isKnowledgeTreeType(data.type) ? convertString(data.type) as KnowledgeTreeType : "not found",
    insightTypes: data?.insightTypes?.map(convertString) || [],
    segmentIds: data?.segmentIds?.map(convertString) || [],
    children: [],
  }
}

export function traverseTree(tree: KnowledgeTree, callback: (node: KnowledgeTree) => void) {
  callback(tree);
  for (const child of tree.children) {
    traverseTree(child, callback);
  }
}

export const generateTreeByOperation = (
  currentTree: KnowledgeTree | null,
  operations: OperationResult,
  index: string
): KnowledgeTree => {
  if (!currentTree) {
    throw new Error("Current tree is null");
  }

  const nextTree = structuredClone(currentTree);
  const nodeMap = new Map<string, KnowledgeTree>();

  traverseTree(nextTree, (node) => {
    if (nodeMap.has(node.id)) {
      throw new Error(`Duplicate node ID: ${node.id}`);
    }

    nodeMap.set(node.id, node);
  });

  for (const op of operations.operations) {
    if (op.type === "add") {
      const parent = nodeMap.get(op.parentId);

      if (!parent) {
        throw new Error(`Parent not found: ${op.parentId}`);
      }

      if (nodeMap.has(op.node.id)) {
        throw new Error(`Duplicate node ID: ${op.node.id}`);
      }

      if (!isKnowledgeTreeType(op.node.addedType)) {
        throw new Error(`Invalid addedType for new node: ${op.node.id}`);
      }
      const newNode: KnowledgeTree = {
        id: op.node.id,
        name: op.node.name,
        description: op.node.description,
        segmentIds: [index],
        type: op.node.addedType,
        insightTypes: op.node.insightTypes,
        children: [],
      };

      parent.children.push(newNode);
      nodeMap.set(newNode.id, newNode);

    } else if (op.type === "update") {
      const node = nodeMap.get(op.nodeId);

      if (!node) {
        throw new Error(`Node not found: ${op.nodeId}`);
      }

      if (op.name?.trim()) {
        node.name = op.name;
      }

      if (op.description?.trim() !== undefined) {
        node.description = op.description;
      }
      node.segmentIds = [...new Set([...(node.segmentIds ?? []), index])];
      if (op.addedType !== undefined && isKnowledgeTreeType(op.addedType)) {
        node.type = op.addedType;
      }
      if (op.insightTypes !== undefined) {
        node.insightTypes = [...op.insightTypes];
      }
    }
  }

  return nextTree;
};
