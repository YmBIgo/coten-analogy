import { BrowserRouter, Link, Route, Routes, useLocation, useParams } from 'react-router'
import { useEffect, useState } from 'react'
import { ArrowRight, BriefcaseBusiness, Landmark, LibraryBig, RefreshCw } from 'lucide-react'
import { loadData, type Data } from './data'
import History from './History'
import Business from './Business'
import './App.css'

function Home() {
  return (
    <div className="history">
      <header>
        <div className="wrap masthead">
          <Link className="brand" to="/"><LibraryBig />歴史から学ぶ現代経営</Link>
        </div>
      </header>
      <main className="wrap">
        <h1>事例一覧</h1>
        <Link className="hero case-link" to="/case/66">
          <div className="intro">
            <div className="eyebrow">COTEN RADIO 第66回</div>
            <h2>独裁を忌避するローマでの統治の課題</h2>
            <span>事例を見る<ArrowRight /></span>
          </div>
        </Link>
      </main>
    </div>
  )
}

function CasePage({ caseId }: { caseId: string }) {
  const { hash } = useLocation()
  const [data, setData] = useState<Data>()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    loadData(caseId).then(result => {
      if (active) setData(result)
    }).catch(() => {
      if (active) setFailed(true)
    })
    return () => { active = false }
  }, [caseId])

  const [page, first, second] = hash.slice(1).split('/')
  const business = page === 'business'
  const problemIndex = business && first ? Number(first) - 1 : 0
  const solutionIndex = Number(business ? second : first) - 1

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [business, problemIndex])

  return (
    <div className={business ? 'business' : 'history'}>
      <header>
        <div className="wrap masthead">
          <Link className="brand" to="/"><LibraryBig />歴史から学ぶ現代経営</Link>
          <nav aria-label="事例の切り替え">
            <Link to="#history" aria-current={!business ? 'page' : undefined}><Landmark />歴史事例</Link>
            <Link to="#business" aria-current={business ? 'page' : undefined}><BriefcaseBusiness />経営課題ケース</Link>
          </nav>
          <span className="episode">COTEN RADIO <b>第{caseId}回</b></span>
        </div>
      </header>
      <main className="wrap">
        {failed ? (
          <div className="notice" role="alert">
            データを読み込めませんでした。
            <button onClick={() => location.reload()}><RefreshCw />再読み込み</button>
          </div>
        ) : !data ? <p className="notice" role="status">読み込み中…</p> : business ? (
          <Business data={data} problemIndex={problemIndex} solutionIndex={solutionIndex} />
        ) : (
          <History data={data} solutionIndex={solutionIndex} />
        )}
      </main>
    </div>
  )
}

function CaseRoute() {
  const { caseId } = useParams()
  return caseId && /^\d+$/.test(caseId) ? <CasePage key={caseId} caseId={caseId} /> : <NotFound />
}

function NotFound() {
  return <p className="notice">ページが見つかりません。 <Link to="/">事例一覧に戻る</Link></p>
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/case/:caseId" element={<CaseRoute />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}
