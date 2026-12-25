import { Link } from 'react-router'
import {
  ArrowRight, ChartNoAxesCombined, CircleHelp, Flag, GitBranch, Layers,
  ListChecks, Network, Settings, TriangleAlert, Users, type LucideIcon,
} from 'lucide-react'
import { Hero, List, Sections, SolutionView, Step } from './CaseView'
import { historyIndex, type Data, type HistoryData } from './data'

type Statement = HistoryData['problem']
const basisLabels: Record<string, string> = {
  reported_fact: '事実としての説明',
  speaker_view: '話者の見解',
  inference: '推論',
}

function Statements({ items }: { items: Statement[] }) {
  return items.map(item => (
    <div className="statement" key={item.description}>
      <p>{item.description}</p>
      <small>{basisLabels[item.basis]} · {item.sourceNodeIds.join('、')}</small>
    </div>
  ))
}

function Evidence({ title, items, icon }: {
  title: string
  items: Statement[]
  icon: LucideIcon
}) {
  return items.length > 0 && (
    <Step title={title} icon={icon}><Statements items={items} /></Step>
  )
}

export default function History({ data, solutionIndex }: { data: Data; solutionIndex: number }) {
  const { history, business } = data
  const selected = history.solutions[solutionIndex] ? solutionIndex : 0
  const solution = history.solutions[selected]
  const applications = business.problems.flatMap((problem, i) =>
    problem.solutions.flatMap((proposal, j) =>
      proposal.sourceSolutionNames.some(name => historyIndex(history, name) === selected)
        ? [{ href: `#business/${i + 1}/${j + 1}`, name: proposal.name, category: problem.category }]
        : [],
    ),
  )

  return (
    <>
      <Hero label={data.info.historyLabel} title={history.title}>
        <Statements items={[history.problem]} />
      </Hero>
      <Sections sections={[
        {
          label: '施策と結果', icon: ListChecks,
          content: (
            <SolutionView title="統治の施策" selected={selected} items={history.solutions.map((item, i) => ({
              name: item.name,
              href: `#history/${i + 1}`,
              note: item.status === 'considered' ? '未実施' : undefined,
            }))}>
              <div className="tag">{solution.status === 'implemented' ? '実施された施策' : '未実施の選択肢'}</div>
              <h2>{solution.name}</h2>
              <Statements items={[solution.description]} />
              <div className="flow">
                <Evidence title="背景・理由" icon={CircleHelp} items={solution.reasons} />
                <Evidence title="仕組み" icon={Settings} items={solution.mechanisms} />
                <Evidence title="狙い" icon={Flag} items={solution.intendedOutcomes} />
                <Evidence title="実際の結果" icon={ChartNoAxesCombined} items={solution.actualOutcomes} />
                <Evidence title="副作用" icon={TriangleAlert} items={solution.sideEffects} />
              </div>
              {applications.length > 0 && (
                <section className="related">
                  <h3>この施策を応用した経営の解決策</h3>
                  {applications.map(item => (
                    <Link key={item.href} to={item.href}>
                      <span><small>{item.category}</small>{item.name}</span><ArrowRight />
                    </Link>
                  ))}
                </section>
              )}
            </SolutionView>
          ),
        },
        {
          label: '課題の構造', icon: Network,
          content: (
            <div className="grid">
              <section className="panel">
                <h2><Users />関係者と利害</h2>
                <div className="people">{history.actors.map(name => <span key={name}>{name}</span>)}</div>
                <Statements items={history.stakeholderInterests} />
              </section>
              <section className="panel">
                <h2><Flag />目標</h2>
                <Statements items={history.goals} />
              </section>
              <section className="panel">
                <h2><Layers />背景</h2>
                <Statements items={history.background} />
              </section>
              <section className="panel">
                <h2><GitBranch />原因と制約</h2>
                <h3>原因</h3><Statements items={history.causes} />
                <h3>制約</h3><Statements items={history.constraints} />
              </section>
            </div>
          ),
        },
        {
          label: '総括と未解決の課題', icon: ChartNoAxesCombined,
          content: (
            <div className="grid">
              <section className="panel">
                <h2>全体の成果</h2>
                <Statements items={history.overallOutcomes} />
              </section>
              <section className="panel">
                <h2>未解決の課題</h2>
                <Statements items={history.unresolvedProblems} />
              </section>
              <section className="panel wide">
                <List title="不確かな点" items={history.uncertainties} />
              </section>
            </div>
          ),
        },
      ]} />
    </>
  )
}
