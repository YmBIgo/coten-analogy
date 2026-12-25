import { convertString } from "../utils/values.js";

type Evidence = {
  description: string;
  sourceNodeIds: string[];
  basis: "reported_fact" | "speaker_view" | "inference";
};

type Solution = {
  name: string;
  status: "implemented" | "considered" | "unknown";
  description: Evidence;
  reasons: Evidence[];
  mechanisms: Evidence[];
  intendedOutcomes: Evidence[];
  actualOutcomes: Evidence[];
  sideEffects: Evidence[];
};

type Result = {
  problemNodeId: string;
  title: string;
  actors: string[];
  problem: Evidence;
  goals: Evidence[];
  background: Evidence[];
  causes: Evidence[];
  constraints: Evidence[];
  stakeholderInterests: Evidence[];
  solutions: Solution[];
  overallOutcomes: Evidence[];
  unresolvedProblems: Evidence[];
  uncertainties: string[];
};

export function convertToEvidence(obj: any): Evidence {
  return {
    description: convertString(obj?.description),
    sourceNodeIds: obj?.sourceNodeIds?.map(convertString) || [],
    basis: obj?.basis || "reported_fact"
  };
}
export function convertToSolution(obj: any): Solution {
  return {
    name: convertString(obj?.name),
    status: obj?.status || "unknown",
    description: convertToEvidence(obj?.description),
    reasons: (obj?.reasons || []).map(convertToEvidence),
    mechanisms: (obj?.mechanisms || []).map(convertToEvidence),
    intendedOutcomes: (obj?.intendedOutcomes || []).map(convertToEvidence),
    actualOutcomes: (obj?.actualOutcomes || []).map(convertToEvidence),
    sideEffects: (obj?.sideEffects || []).map(convertToEvidence)
  };
}

export function convertToAnalysisResult(obj: any): Result {
  return {
    problemNodeId: convertString(obj?.problemNodeId),
    title: convertString(obj?.title),
    actors: (obj?.actors || []).map(convertString),
    problem: convertToEvidence(obj?.problem),
    goals: (obj?.goals || []).map(convertToEvidence),
    background: (obj?.background || []).map(convertToEvidence),
    causes: (obj?.causes || []).map(convertToEvidence),
    constraints: (obj?.constraints || []).map(convertToEvidence),
    stakeholderInterests: (obj?.stakeholderInterests || []).map(convertToEvidence),
    solutions: (obj?.solutions || []).map(convertToSolution),
    overallOutcomes: (obj?.overallOutcomes || []).map(convertToEvidence),
    unresolvedProblems: (obj?.unresolvedProblems || []).map(convertToEvidence),
    uncertainties: (obj?.uncertainties || []).map(convertString)
  };
}

type AbstractActor = {
  role: string;
  goal: string;
  resources: string[];
  constraints: string[];
};

type Relation = {
  from: string;
  to: string;
  description: string;
};

type AbstractSolution = {
  name: string;
  principle: string;
  mechanism: string;
  targetCauses: string[];
  structuralChanges: string[];
  expectedEffects: string[];
  observedEffects: string[];
  prerequisites: string[];
  limitations: string[];
  sourceNodeIds: string[];
};

type AbstractResult = {
  problemNodeId: string;
  title: string;
  abstractProblem: string;
  actors: AbstractActor[];
  relations: Relation[];
  goals: string[];
  causes: string[];
  constraints: string[];
  solutions: AbstractSolution[];
  tradeoffs: string[];
  unresolvedProblems: string[];
  transferLimitations: string[];
  uncertainties: string[];
};

export function convertToAbstractActor(obj: any): AbstractActor {
  return {
    role: convertString(obj?.role),
    goal: convertString(obj?.goal),
    resources: (obj?.resources || []).map(convertString),
    constraints: (obj?.constraints || []).map(convertString)
  }
}

export function convertToAbstractRelation(obj: any): Relation {
  return {
    from: convertString(obj?.from),
    to: convertString(obj?.to),
    description: convertString(obj?.description)
  };
}

export function convertToAbstractSolution(obj: any): AbstractSolution {
  return {
    name: convertString(obj?.name),
    principle: convertString(obj?.principle),
    mechanism: convertString(obj?.mechanism),
    targetCauses: (obj?.targetCauses || []).map(convertString),
    structuralChanges: (obj?.structuralChanges || []).map(convertString),
    expectedEffects: (obj?.expectedEffects || []).map(convertString),
    observedEffects: (obj?.observedEffects || []).map(convertString),
    prerequisites: (obj?.prerequisites || []).map(convertString),
    limitations: (obj?.limitations || []).map(convertString),
    sourceNodeIds: (obj?.sourceNodeIds || []).map(convertString)
  };
}

export function convertToAbstractResult(obj: any): AbstractResult {
  return {
    problemNodeId: convertString(obj?.problemNodeId),
    title: convertString(obj?.title),
    abstractProblem: convertString(obj?.abstractProblem),
    actors: (obj?.actors || []).map(convertToAbstractActor),
    relations: (obj?.relations || []).map(convertToAbstractRelation),
    goals: (obj?.goals || []).map(convertString),
    causes: (obj?.causes || []).map(convertString),
    constraints: (obj?.constraints || []).map(convertString),
    solutions: (obj?.solutions || []).map(convertToAbstractSolution),
    tradeoffs: (obj?.tradeoffs || []).map(convertString),
    unresolvedProblems: (obj?.unresolvedProblems || []).map(convertString),
    transferLimitations: (obj?.transferLimitations || []).map(convertString),
    uncertainties: (obj?.uncertainties || []).map(convertString)
  };
}

export type AnalogousManagementProblem = {
  title: string;
  category: string;
  description: string;

  // 歴史的問題との構造的な共通点
  structuralSimilarity: string;

  actors: {
    role: string;
    historicalRole: string;
    goal: string;
    resources: string[];
    constraints: string[];
  }[];

  relations: {
    from: string;
    to: string;
    description: string;
  }[];

  goals: string[];
  causes: string[];
  constraints: string[];

  solutions: {
    name: string;
    sourceSolutionNames: string[];

    principle: string;
    mechanism: string;
    targetCauses: string[];

    implementationSteps: string[];
    expectedEffects: string[];
    prerequisites: string[];
    limitations: string[];
    evaluationMetrics: string[];
  }[];

  tradeoffs: string[];
  structuralDifferences: string[];
  transferLimitations: string[];
};

export type ManagementProblemGenerationResult = {
  sourceProblemNodeId: string;
  problems: AnalogousManagementProblem[];
};

export function convertToAnalogousManagementProblem(obj: any): AnalogousManagementProblem {
  return {
    title: convertString(obj?.title),
    category: convertString(obj?.category),
    description: convertString(obj?.description),

    structuralSimilarity: convertString(obj?.structuralSimilarity),

    actors: (obj?.actors || []).map((actor: any) => ({
      role: convertString(actor?.role),
      historicalRole: convertString(actor?.historicalRole),
      goal: convertString(actor?.goal),
      resources: (actor?.resources || []).map(convertString),
      constraints: (actor?.constraints || []).map(convertString)
    })),

    relations: (obj?.relations || []).map((relation: any) => ({
      from: convertString(relation?.from),
      to: convertString(relation?.to),
      description: convertString(relation?.description)
    })),

    goals: (obj?.goals || []).map(convertString),
    causes: (obj?.causes || []).map(convertString),
    constraints: (obj?.constraints || []).map(convertString),

    solutions: (obj?.solutions || []).map((solution: any) => ({
      name: convertString(solution?.name),
      sourceSolutionNames: (solution?.sourceSolutionNames || []).map(convertString),

      principle: convertString(solution?.principle),
      mechanism: convertString(solution?.mechanism),
      targetCauses: (solution?.targetCauses || []).map(convertString),

      implementationSteps: (solution?.implementationSteps || []).map(convertString),
      expectedEffects: (solution?.expectedEffects || []).map(convertString),
      prerequisites: (solution?.prerequisites || []).map(convertString),
      limitations: (solution?.limitations || []).map(convertString),
      evaluationMetrics: (solution?.evaluationMetrics || []).map(convertString)
    })),

    tradeoffs: (obj?.tradeoffs || []).map(convertString),
    structuralDifferences: (obj?.structuralDifferences || []).map(convertString),
    transferLimitations: (obj?.transferLimitations || []).map(convertString)
  };
}

export function convertToManagementProblemGenerationResult(obj: any): ManagementProblemGenerationResult {
  return {
    sourceProblemNodeId: convertString(obj?.sourceProblemNodeId),
    problems: (obj?.problems || []).map(convertToAnalogousManagementProblem)
  };
}