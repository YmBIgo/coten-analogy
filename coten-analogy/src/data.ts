export type HistoryData = typeof import('../public/66/analyze1Result_n1.json')
export type BusinessData = typeof import('../public/66/analyze3Result_n1.json')

export interface Data {
  history: HistoryData
  business: BusinessData
}

// 経営事例の抽象化された参照名と、歴史事例に記載された施策名を対応させる。
const historicalNames: Record<string, string> = {
  '権限の返上と再付与': '権力と軍の返上宣言、再付与',
  '既存権限の段階的な集積': '終身独裁官とならず、既存の権限を段階的に集める',
  '既存機関の存続と構成の縮小': '元老院との共存と議席削減',
  '既存機関外への役割配分': '騎士階級から新しい役職に任命する',
  '関係者の要請を介した権限受容': '関係者からの要請を待って権限を受け入れる',
  '既存公職の継続保有': 'コンスルの連続就任',
}

export function historyIndex(history: HistoryData, reference: string) {
  const name = historicalNames[reference] ?? reference
  return history.solutions.findIndex(solution => solution.name === name)
}

async function readJson<T>(caseId: string, file: string): Promise<T> {
  const response = await fetch(`${import.meta.env.BASE_URL}${caseId}/${file}`)
  if (!response.ok) throw new Error(file)
  return response.json()
}

export async function loadData(caseId: string): Promise<Data> {
  const [history, business] = await Promise.all([
    readJson<HistoryData>(caseId, 'analyze1Result_n1.json'),
    readJson<BusinessData>(caseId, 'analyze3Result_n1.json'),
  ])
  if (history.problemNodeId !== business.sourceProblemNodeId) {
    throw new Error('参照元の課題が一致しません')
  }
  return { history, business }
}
