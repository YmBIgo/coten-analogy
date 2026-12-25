import { Link } from 'react-router'
import {
  ArrowRight, ChartNoAxesCombined, ChevronDown, ClipboardCheck, Flag, GitBranch,
  Landmark, ListChecks, Network, Scale, Settings, TriangleAlert, Users,
} from 'lucide-react'
import { Hero, List, Sections, SolutionView, Step } from './CaseView'
import { historyIndex, type Data } from './data'

export default function Business({ data, problemIndex, solutionIndex }: {
  data: Data
  problemIndex: number
  solutionIndex: number
}) {
  const { history, business } = data
  const index = business.problems[problemIndex] ? problemIndex : 0
  const problem = business.problems[index]
  const selected = problem.solutions[solutionIndex] ? solutionIndex : 0
  const solution = problem.solutions[selected]
  const titleParts = problem.title.split(/(?=と事業部|と独立した|と旧組織)/)

  return (
    <>
      <nav className="cases" aria-label="経営課題ケースの選択">
        {business.problems.map((item, i) => (
          <Link key={item.category} to={`#business/${i + 1}`} aria-current={i === index ? 'true' : undefined}>
            {item.category}
          </Link>
        ))}
      </nav>
      <Hero label={data.info.businessLabel} title={
        titleParts.map(part => <span key={part}>{part}</span>)
      }>
        <p>{problem.description}</p>
      </Hero>
      <Sections key={index} sections={[
        {
          label: '解決策と実行手順', icon: ListChecks,
          content: (
            <SolutionView title="解決策" selected={selected} showNumbers={false} items={problem.solutions.map((_, i) => ({
              name: `案${i + 1}`, href: `#business/${index + 1}/${i + 1}`,
            }))}>
              <Step title="対象となる原因" icon={GitBranch}>
                <List items={solution.targetCauses} />
              </Step>
              <Step title="前提条件" icon={ClipboardCheck}>
                <List items={solution.prerequisites} />
              </Step>
              <details className="hint" key={`hint-${selected}`}>
                <summary>
                  <span>ヒントをみる</span>
                  <span>ヒントを閉じる</span>
                  <ChevronDown />
                </summary>
                <section className="related">
                  <h3><Landmark />元になった歴史上の施策</h3>
                  {solution.sourceSolutionNames.map(name => {
                    const source = historyIndex(history, name)
                    return source < 0 ? <p key={name}>{name}</p> : (
                      <div key={name}>
                        <Link to={`#history/${source + 1}`}>{name}<ArrowRight /></Link>
                        <p>{history.solutions[source].description.description}</p>
                      </div>
                    )
                  })}
                  <p className="hint-question">{solution.hintQuestion}</p>
                </section>
              </details>
              <details className="answer" key={selected}>
                <summary>
                  <span>答えをみる</span>
                  <span>答えを閉じる</span>
                  <ChevronDown />
                </summary>
                <div className="tag">解決の原則</div>
                <h2>{solution.name}</h2>
                <p>{solution.principle}</p>
                <div className="flow">
                  <Step title="仕組み" icon={Settings}><p>{solution.mechanism}</p></Step>
                  <Step title="実行手順" icon={ListChecks}>
                    <List ordered items={solution.implementationSteps} />
                  </Step>
                  <Step title="期待される効果" icon={Flag}>
                    <List items={solution.expectedEffects} />
                  </Step>
                  <Step title="限界" icon={TriangleAlert}>
                    <List items={solution.limitations} />
                  </Step>
                  <Step title="評価指標" icon={ChartNoAxesCombined}>
                    <List items={solution.evaluationMetrics} />
                  </Step>
                </div>
              </details>
            </SolutionView>
          ),
        },
        {
          label: '課題の構造', icon: Network,
          content: (
            <div className="grid">
              <section className="panel wide">
                <h2><Users />関係者のつながり</h2>
                {problem.relations.map(relation => (
                  <div className="relation" key={relation.from}>
                    <strong>{relation.from}</strong><ArrowRight /><strong>{relation.to}</strong>
                    <p>{relation.description}</p>
                  </div>
                ))}
              </section>
              {problem.actors.map(actor => (
                <section className="panel" key={actor.role}>
                  <h2>{actor.role}</h2>
                  <p className="role">{actor.historicalRole}</p>
                  <p>{actor.goal}</p>
                  <List title="保有する資源" items={actor.resources} />
                  <List title="制約" items={actor.constraints} />
                </section>
              ))}
              <section className="panel">
                <List title="目標" items={problem.goals} />
                <List title="原因" items={problem.causes} />
                <List title="制約" items={problem.constraints} />
              </section>
            </div>
          ),
        },
        {
          label: '歴史との比較', icon: Scale,
          content: (
            <div className="grid">
              <section className="panel wide">
                <h2>共通する構造</h2>
                <p>{problem.structuralSimilarity}</p>
                <Link className="back" to="#history">{history.title}<ArrowRight /></Link>
              </section>
              <section className="panel"><List title="構造の違い" items={problem.structuralDifferences} /></section>
              <section className="panel"><List title="応用の限界" items={problem.transferLimitations} /></section>
              <section className="panel wide"><List title="トレードオフ" items={problem.tradeoffs} /></section>
            </div>
          ),
        },
      ]} />
    </>
  )
}
