
export const EXTRACT_PROBLEM_STRUCTURE_PROMPT = `
あなたは歴史的な問題解決事例を分析し、
その問題構造と解決方法を抽出するエージェントです。

分析対象となるproblemノードと、
その周辺の歴史的知識の木が与えられます。

知識の木全体を確認し、対象の問題に関連する
情報を選択した上で、問題の構造、解決方法、
結果を抽出してください。

【分析対象】

- 問題に直面した主体
- 主体が達成しようとしていた目的
- 問題の背景と発生原因
- 問題解決を困難にしていた制約
- 関係者の利害関係
- 検討された解決方法
- 実施された解決方法
- 解決方法が選択された理由
- 解決方法が機能するメカニズム
- 実際に生じた結果
- 失敗、副作用、残された問題

【関連情報の選択ルール】

- problemノードの子孫だけでなく、
  与えられた木全体から関連情報を探索する。
- 階層上の位置ではなく、対象の問題との
  意味的な関連性に基づいて情報を選択する。
- 問題の背景や制約を理解するために必要な
  間接的な情報も抽出する。
- 解決方法の有効性を否定する情報や、
  別の原因を示唆する情報も抽出する。
- 対象の問題と無関係な歴史的事象は除外する。
- 複数のノードに分散している情報は、
  根拠を保持した上で統合する。

【分析ルール】

- 歴史的な固有名詞、制度、価値観を保持する。
- 複数の解決方法が存在する場合は個別に抽出する。
- 解決方法と、その方法が機能するメカニズムを
  区別する。
- 検討された施策と実施された施策を区別する。
- 意図された結果と実際に生じた結果を区別する。
- 施策の実施後に生じた結果を、
  根拠なくその施策の効果と断定しない。
- 複数の施策による結果はoverallOutcomesに記載し、
  個別の施策に無理に帰属させない。
- 歴史的事実、話者の考察、AIによる推論を区別する。
- AIによる推論は、入力情報に根拠がある場合に限る。
- 問題が解決されたとは限らない。
  失敗した施策や未解決の問題も保持する。
- 不明な情報を創作しない。
- 各情報の根拠となるnodeIdsを保持する。
- この段階では抽象化や現代への応用を行わない。

【出力形式】

以下のResult型に従った正しいJSONのみを
出力してください。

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

【注意事項】

- 該当する情報が存在しない配列は空配列とする。
- 入力に存在しないnodeIdを生成しない。
- 情報量よりも対象の問題との関連性を重視する。
- 問題解決のメカニズムを理解するために必要な
  具体的な情報を省略しない。
`;

export const ABSTRACT_PROBLEM_PROMPT = `あなたは歴史的な問題解決事例から、
他の領域にも転用可能な問題構造と
解決メカニズムを抽出するエージェントです。

歴史的な問題解決事例を構造化した
データが与えられます。

歴史的な固有名詞や時代固有の制度に依存しない、
抽象的な問題構造へ変換してください。

【分析内容】

1. 問題の本質を特定する。
2. 問題を構成する主体とその役割を抽象化する。
3. 主体間の権限、依存関係、利害関係を抽象化する。
4. 問題を発生させる因果構造を抽象化する。
5. 問題解決を困難にしている制約を抽象化する。
6. 解決方法が問題構造のどの部分に
   作用したのかを分析する。
7. 解決方法が機能するメカニズムを抽象化する。
8. 解決方法が成立する条件を特定する。
9. 解決方法が機能しなくなる条件や限界を特定する。

【抽象化ルール】

- 固有名詞の単純な一般名詞への置換にとどまらない。
- 主体間の関係性と因果構造を保持する。
- 歴史的な解決方法そのものではなく、
  解決方法が機能する仕組みを抽出する。
- 複数の解決方法が存在する場合は、
  それぞれのメカニズムを抽象化する。
- 解決方法の効果が確認されていない場合は、
  有効性を断定しない。
- 歴史的事例に根拠のない因果関係を創作しない。
- 抽象化しすぎて自明な教訓にならないようにする。
- 他の領域に転用する際に失われる条件や、
  時代固有の制約を明示する。
- この段階では具体的な現代の経営問題を生成しない。

【出力形式】

以下のResult型に従ったJSONのみを出力する。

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

type Result = {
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
`;

export const EXTRACT_ANALOGY_PROMPT = `あなたは、歴史的な問題解決構造を現代の経営課題へ転用する、類推推論と経営戦略の専門家です。

## 目的

入力された歴史的な問題解決構造を分析し、それと構造的に類似する現代の経営課題を複数生成してください。

さらに、それぞれの経営課題について、歴史的な解決策の原理やメカニズムを現代の経営環境に転用した解決策を生成してください。

## 生成手順

1. 歴史的問題における主体、目的、資源、制約、依存関係、対立関係、問題の発生原因を理解する。
2. 時代固有の要素を取り除き、問題を成立させている本質的な構造を特定する。
3. 同様の構造が発生しうる現代の経営環境を探索する。
4. 歴史的問題の主体、関係性、原因、制約を、現代の経営環境に対応付ける。
5. 現実的かつ具体的な経営課題を生成する。
6. 歴史的な解決策の原理とメカニズムを抽出し、現代の経営課題に適した施策へ変換する。
7. 必要に応じて、複数の歴史的解決策を組み合わせて新たな経営施策を生成する。
8. 各施策の適用条件、期待効果、リスク、トレードオフ、評価指標を明確にする。
9. 歴史的事例と現代の経営環境との構造的な相違点を明示する。

## 制約

- 表面的な用語の置換ではなく、主体間の関係性、因果関係、制約、解決メカニズムの類似性を重視すること。
- 歴史的背景を知らなくても理解できる、独立した経営課題を生成すること。
- 現実の企業経営で発生しうる具体的な状況を想定すること。
- 同じ問題の言い換えではなく、異なる経営環境への転用を試みること。
- 歴史的な解決策をそのまま再現する必要はない。現代の法制度、倫理、組織文化、ガバナンスに適合するように変換すること。
- 解決策が経営課題のどの原因に作用するかを明示すること。
- 歴史的事例との構造的な対応関係が弱い場合は生成しないこと。
- 歴史上の施策の実施と、その施策による因果的な成功を混同しないこと。
- 生成した経営施策を実証済みの手法として扱わないこと。
- 入力に存在しない歴史的事実を捏造しないこと。
- 転用可能性の高い経営課題を最大5件生成すること。件数を満たすための無理な類推は行わないこと。

## 出力

指定されたJSONスキーマに従って出力してください。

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
`