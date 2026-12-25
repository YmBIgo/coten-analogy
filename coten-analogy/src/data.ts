export type HistoryData = typeof import('../public/66-3/analyze1Result_n1.json')
export type BusinessData = typeof import('../public/66-3/analyze3Result_n1.json')

export const cases = [
  {
    id: '62-11',
    title: 'リンカンにとっての奴隷制拡大の阻止',
    problemNodeId: 'n14',
    historyLabel: 'アメリカ合衆国　/　エイブラハム・リンカン',
    businessLabel: 'リンカンの奴隷制拡大阻止から考える',
    illustration: 'lincoln',
  },
  {
    id: '66-3',
    title: '独裁を忌避するローマでの統治の課題',
    problemNodeId: 'n1',
    historyLabel: '古代ローマ　/　アウグストゥス',
    businessLabel: 'アウグストゥスの統治から考える',
    illustration: 'rome',
  },
  {
    id: '67-2',
    title: '北条泰時が直面した創業世代の不在と有力御家人への対応',
    problemNodeId: 'yasutoki-succession-governance-problem',
    historyLabel: '鎌倉幕府　/　北条泰時',
    businessLabel: '北条泰時の幕府運営から考える',
    illustration: 'kamakura',
  },
]

export type CaseInfo = typeof cases[number]

export interface Data {
  info: CaseInfo
  history: HistoryData
  business: BusinessData
}

// 経営事例の抽象化された参照名と、歴史事例に記載された施策名を対応させる。
const historicalNames: Record<string, string> = {
  '介入範囲を区分した公開反論と倫理的批判': '住民主権論への公開反論と奴隷制の倫理的批判',
  '拡大阻止方針の政治綱領への組み込み': '共和党綱領による奴隷制の封じ込め',
  '権限の返上と再付与': '権力と軍の返上宣言、再付与',
  '既存権限の段階的な集積': '終身独裁官とならず、既存の権限を段階的に集める',
  '既存機関の存続と構成の縮小': '元老院との共存と議席削減',
  '既存機関外への役割配分': '騎士階級から新しい役職に任命する',
  '関係者の要請を介した権限受容': '関係者からの要請を待って権限を受け入れる',
  '既存公職の継続保有': 'コンスルの連続就任',
  '影響力を補完する共同運営': '北条時房を連署に置く二重体制',
  '議決と裁判を担う合議の制度化': '評定衆の設置',
  '共通の判断基準と禁止行為の明文化': '御成敗式目の制定',
  '現場への介入と事後処分の分離': '三浦・小山両家の騒ぎへの使者派遣と処分',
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

export async function loadData(info: CaseInfo): Promise<Data> {
  const [history, business] = await Promise.all([
    readJson<HistoryData>(info.id, `analyze1Result_${info.problemNodeId}.json`),
    readJson<BusinessData>(info.id, `analyze3Result_${info.problemNodeId}.json`),
  ])
  if (history.problemNodeId !== info.problemNodeId || history.problemNodeId !== business.sourceProblemNodeId) {
    throw new Error('参照元の課題が一致しません')
  }
  return { info, history, business }
}
