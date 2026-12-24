import { convertString } from "../utils/values.js";
import { isKnowledgeTreeType, type InsightType, type KnowledgeTreeType } from "./tree.js";

export type Operation =
  | {
      type: "add";
      parentId: string;
      node: {
        id: string;
        name: string;
        description: string;
        insightTypes: InsightType[];
        addedType: KnowledgeTreeType;
      };
    }
  | {
      type: "update";
      nodeId: string;
      name?: string;
      description?: string;
      insightTypes?: InsightType[];
      addedType?: KnowledgeTreeType;
    };

export type OperationResult = {
  operations: Operation[];
};

export function convertOperationResult(data: any): OperationResult {
  if (!Array.isArray(data?.operations)) {
    throw new Error("Expected an operations array");
  }
  return { operations: data.operations.map(convertOperation) };
}

function parseAddedType(value: unknown): KnowledgeTreeType | undefined {
  if (typeof value !== "string") return undefined;
  const normalized = value.trim().toLowerCase();
  return isKnowledgeTreeType(normalized) ? normalized : undefined;
}

function parseInsightTypes(value: unknown): InsightType[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return value.filter((label): label is InsightType => label === "problem" || label === "decision");
}

export function convertOperation(data: any): Operation {
  if (data.type === "add") {
    const addedType = parseAddedType(data.node?.addedType);
    if (!addedType) {
      throw new Error(`Invalid node.addedType for new node: ${data.node?.id}`);
    }
    return {
      type: "add",
      parentId: convertString(data.parentId),
      node: {
        id: convertString(data.node.id),
        name: convertString(data.node.name),
        description: convertString(data.node.description),
        addedType,
        insightTypes: parseInsightTypes(data.node.insightTypes) ?? [],
      },
    };
  }
  if (data.type === "update") {
    const operation: Operation = { type: "update", nodeId: convertString(data.nodeId) };
    if (typeof data.name === "string") operation.name = data.name;
    if (typeof data.description === "string") operation.description = data.description;

    const addedType = parseAddedType(data.addedType);
    if (addedType) operation.addedType = addedType;
    const insightTypes = parseInsightTypes(data.insightTypes);
    if (insightTypes) operation.insightTypes = insightTypes;
    return operation;
  }
  throw new Error("Invalid operation type");
}
