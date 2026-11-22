import { Link } from 'react-router-dom'
import { usePreferences } from '../../app/preferences-context'
import { DOMAINS } from '../../catalog/simulators'
import type { SimulatorMeta } from '../../catalog/types'
import FidelityBadge from '../scientific/FidelityBadge'
import StatusBadge from './StatusBadge'

// Carte d'un outil du catalogue (utilisée par l'accueil et par l'exploration).
export default function ToolCard({ simulator }: { simulator: SimulatorMeta }) {
  const { language } = usePreferences()
  const domain = DOMAINS.find((d) => d.id === simulator.domain)
  return (
    <li className="tool-card">
      <h3>
        <Link to={`/outil/${simulator.id}`}>{simulator.name[language]}</Link>
      </h3>
      <p>
        <StatusBadge status={simulator.status} />{' '}
        {simulator.fidelityLevel && <FidelityBadge level={simulator.fidelityLevel} />}
      </p>
      <p>{simulator.description[language]}</p>
      <p className="muted">{domain?.name[language]}</p>
    </li>
  )
}
