import { Link } from 'react-router'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronRight, type LucideIcon } from 'lucide-react'

export function Hero({ label, title, children }: {
  label: string
  title: ReactNode
  children: ReactNode
}) {
  return (
    <section className="hero">
      <div className="intro">
        <div className="eyebrow">{label}</div>
        <h1>{title}</h1>
        {children}
      </div>
    </section>
  )
}

export function Sections({ sections }: {
  sections: { label: string; icon: LucideIcon; content: ReactNode }[]
}) {
  const [selected, select] = useState(0)
  return (
    <>
      <div className="sections">
        {sections.map(({ label, icon: Icon }, index) => (
          <button key={label} aria-pressed={index === selected} onClick={() => select(index)}>
            <Icon />{label}
          </button>
        ))}
      </div>
      {sections[selected].content}
    </>
  )
}

export function SolutionView({ title, items, selected, showNumbers = true, children }: {
  title: string
  items: { name: string; href: string; note?: string }[]
  selected: number
  showNumbers?: boolean
  children: ReactNode
}) {
  const detail = useRef<HTMLElement>(null)
  const previous = useRef(selected)
  useEffect(() => {
    if (previous.current !== selected && detail.current) {
      const top = detail.current.getBoundingClientRect().top
      if (top < 0 || window.matchMedia('(max-width: 760px)').matches) {
        detail.current.scrollIntoView({ block: 'start' })
      }
    }
    previous.current = selected
  }, [selected])

  return (
    <div className="layout">
      <aside className="panel">
        <h2>{title}<span>{items.length}件</span></h2>
        <ol className="choices">
          {items.map(({ name, href, note }, index) => (
            <li key={name}>
              <Link to={href} aria-current={index === selected ? 'true' : undefined}>
                {showNumbers && <span className="number">{String(index + 1).padStart(2, '0')}</span>}
                <span>{name}{note && <small>{note}</small>}</span>
                <ChevronRight />
              </Link>
            </li>
          ))}
        </ol>
      </aside>
      <article className="panel detail" ref={detail}>
        {children}
      </article>
    </div>
  )
}

export function Step({ icon: Icon, title, children }: {
  icon: LucideIcon
  title: string
  children: ReactNode
}) {
  return (
    <section className="step">
      <div className="symbol"><Icon /></div>
      <div>
        <h3>{title}</h3>
        {children}
      </div>
    </section>
  )
}

export function List({ title, items, ordered = false }: {
  title?: string
  items: string[]
  ordered?: boolean
}) {
  const Tag = ordered ? 'ol' : 'ul'
  return (
    <section>
      {title && <h3>{title}</h3>}
      <Tag className="points">{items.map(item => <li key={item}>{item}</li>)}</Tag>
    </section>
  )
}
