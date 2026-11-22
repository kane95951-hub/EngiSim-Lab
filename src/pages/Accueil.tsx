import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useScenarios } from '../app/useScenarios'
import { usePreferences } from '../app/preferences-context'
import { DOMAINS, SIMULATORS } from '../catalog/simulators'
import type { Domain, Status } from '../catalog/types'
import ToolCard from '../components/catalog/ToolCard'

const RECENT_COUNT = 3

function countByStatus(status: Status): number {
  return SIMULATORS.filter((simulator) => simulator.status === status).length
}

export default function Accueil() {
  const { language, t } = usePreferences()
  const navigate = useNavigate()
  const { items } = useScenarios()
  const [query, setQuery] = useState('')
  const [domain, setDomain] = useState<Domain | 'all'>('all')

  const functional = SIMULATORS.filter((simulator) => simulator.status !== 'planned')
  const recent = [...items]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, RECENT_COUNT)
  const toolName = (simulatorId: string): string =>
    SIMULATORS.find((s) => s.id === simulatorId)?.name[language] ?? simulatorId

  return (
    <main>
      <h1>EngiSim Lab</h1>
      <p>{t('home.intro')}</p>

      <section className="tool-section" aria-labelledby="home-search">
        <h2 id="home-search">{t('home.search')}</h2>
        <form
          className="filters"
          onSubmit={(event) => {
            event.preventDefault()
            navigate('/explorer', { state: { query, domain } })
          }}
        >
          <label>
            {t('catalog.search')}
            <input
              type="search"
              value={query}
              placeholder={t('home.searchPlaceholder')}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <label>
            {t('catalog.domain')}
            <select value={domain} onChange={(event) => setDomain(event.target.value as Domain | 'all')}>
              <option value="all">{t('catalog.allDomains')}</option>
              {DOMAINS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name[language]}
                </option>
              ))}
            </select>
          </label>
          <div className="actions">
            <button type="submit">{t('home.searchButton')}</button>
            <Link to="/explorer">{t('home.exploreLink')}</Link>
          </div>
        </form>
      </section>

      <section className="tool-section" aria-labelledby="home-tools">
        <h2 id="home-tools">{t('home.toolsTitle')}</h2>
        <p className="muted">{t('home.toolsHint')}</p>
        <ul className="tool-grid">
          {functional.map((simulator) => (
            <ToolCard key={simulator.id} simulator={simulator} />
          ))}
        </ul>
      </section>

      <section className="tool-section" aria-labelledby="home-recent">
        <h2 id="home-recent">{t('home.recentTitle')}</h2>
        {recent.length === 0 ? (
          <p className="muted">{t('home.recentEmpty')}</p>
        ) : (
          <ul className="recent-list">
            {recent.map((item) => (
              <li key={item.id}>
                <strong>{item.name}</strong> — {toolName(item.simulatorId)} —{' '}
                {new Date(item.updatedAt).toLocaleDateString(language)}{' '}
                <button
                  type="button"
                  onClick={() => navigate(`/outil/${item.simulatorId}`, { state: { scenarioId: item.id } })}
                >
                  {t('home.recentOpen')}
                </button>
              </li>
            ))}
          </ul>
        )}
        <p>
          <Link to="/travaux">{t('home.recentAll')}</Link>
        </p>
      </section>

      <section className="tool-section" aria-labelledby="home-planned">
        <h2 id="home-planned">{t('home.plannedTitle')}</h2>
        <p>
          {t('home.catalogState', {
            available: countByStatus('available'),
            prototype: countByStatus('prototype'),
            planned: countByStatus('planned'),
          })}{' '}
          {t('home.plannedNote')}
        </p>
        <p>
          <button type="button" onClick={() => navigate('/explorer', { state: { status: 'planned' } })}>
            {t('home.plannedLink')}
          </button>
        </p>
      </section>

      <p>
        {t('home.externalIntro')}{' '}
        <a
          href="https://kane95951-hub.github.io/Rock-Eval-Simulator/"
          target="_blank"
          rel="noopener noreferrer"
        >
          {t('home.externalLink')}
        </a>
        .
      </p>
    </main>
  )
}
