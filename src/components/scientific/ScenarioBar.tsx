import { useState } from 'react'
import { Link } from 'react-router-dom'
import { usePreferences } from '../../app/preferences-context'
import { useScenarios } from '../../app/useScenarios'
import { scenarioStore } from '../../app/scenarios'
import type { MessageKey } from '../../i18n/fr'
import { createEnvelope } from '../../services/persistence/envelope'
import { MAX_SCENARIOS, type SaveError } from '../../services/persistence/scenarios'
import type { RequestedScenario } from './useRequestedScenario'

interface ScenarioBarProps {
  simulatorId: string
  modelVersion: string
  getParameters: () => Record<string, unknown>
  // Applique des paramètres relus ; renvoie false s'ils sont invalides (rien n'est alors modifié).
  restore: (parameters: Record<string, unknown>) => boolean
  requested: RequestedScenario<unknown>
}

interface Message {
  key: MessageKey
  params?: Record<string, string | number>
  tone: 'ok' | 'warn'
}

const ERROR_KEYS: Record<SaveError, MessageKey> = {
  storage: 'scenario.error.storage',
  tooMany: 'scenario.error.tooMany',
  tooLarge: 'scenario.error.tooLarge',
}

// Barre commune aux outils : enregistrer, recharger, imprimer. Les travaux restent sur l'appareil.
export default function ScenarioBar({
  simulatorId,
  modelVersion,
  getParameters,
  restore,
  requested,
}: ScenarioBarProps) {
  const { language, t } = usePreferences()
  const { items } = useScenarios()
  const [name, setName] = useState('')
  const [selectedId, setSelectedId] = useState('')
  const [message, setMessage] = useState<Message | null>(null)
  const [printedOn, setPrintedOn] = useState('')

  const mine = items.filter((item) => item.simulatorId === simulatorId)
  const dateLabel = (iso: string): string => new Date(iso).toLocaleString(language)

  function save() {
    const trimmed = name.trim()
    if (trimmed === '') {
      setMessage({ key: 'scenario.nameRequired', tone: 'warn' })
      return
    }
    const envelope = createEnvelope({
      simulatorId,
      modelVersion,
      name: trimmed.slice(0, 200),
      parameters: getParameters(),
      now: new Date(),
    })
    const result = scenarioStore.save(envelope)
    if (result.ok) {
      setMessage({ key: 'scenario.saved', params: { name: envelope.name }, tone: 'ok' })
      setName('')
    } else {
      setMessage({ key: ERROR_KEYS[result.error], params: { max: MAX_SCENARIOS }, tone: 'warn' })
    }
  }

  function load() {
    const item = mine.find((candidate) => candidate.id === selectedId)
    if (!item) return
    if (!restore(item.parameters)) {
      setMessage({ key: 'scenario.invalid', tone: 'warn' })
      return
    }
    if (item.modelVersion !== modelVersion) {
      setMessage({
        key: 'scenario.versionMismatch',
        params: { saved: item.modelVersion, current: modelVersion },
        tone: 'warn',
      })
    } else {
      setMessage({ key: 'scenario.loaded', params: { name: item.name }, tone: 'ok' })
    }
  }

  function print() {
    setPrintedOn(new Date().toLocaleDateString(language))
    window.setTimeout(() => window.print(), 0)
  }

  const fromWork = requested.scenario
  return (
    <section className="tool-section scenario-bar" aria-labelledby="scenario-title">
      <h2 id="scenario-title">{t('scenario.title')}</h2>

      {fromWork && requested.valid && (
        <p className="notice" role="note">
          {t('scenario.loaded', { name: fromWork.name })}
        </p>
      )}
      {fromWork && !requested.valid && (
        <p className="notice" role="alert">
          {t('scenario.invalid')}
        </p>
      )}
      {fromWork && fromWork.modelVersion !== modelVersion && (
        <p className="notice" role="alert">
          {t('scenario.versionMismatch', { saved: fromWork.modelVersion, current: modelVersion })}
        </p>
      )}

      <div className="field-grid">
        <div className="field">
          <label htmlFor="scenario-name">{t('scenario.name')}</label>
          <input
            id="scenario-name"
            type="text"
            maxLength={200}
            autoComplete="off"
            value={name}
            placeholder={t('scenario.namePlaceholder')}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="scenario-select">{t('scenario.loadLabel')}</label>
          <select
            id="scenario-select"
            value={selectedId}
            disabled={mine.length === 0}
            onChange={(event) => setSelectedId(event.target.value)}
          >
            <option value="">{mine.length === 0 ? t('scenario.none') : t('scenario.choose')}</option>
            {mine.map((item) => (
              <option key={item.id} value={item.id}>
                {`${item.name} — ${dateLabel(item.updatedAt)}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="actions">
        <button type="button" onClick={save}>
          {t('scenario.save')}
        </button>
        <button type="button" disabled={selectedId === ''} onClick={load}>
          {t('scenario.load')}
        </button>
        <button type="button" onClick={print}>
          {t('scenario.print')}
        </button>
        <Link to="/travaux">{t('scenario.openWork')}</Link>
      </div>

      {message && (
        <p className={message.tone === 'warn' ? 'notice' : 'muted'} role="status">
          {t(message.key, message.params)}
        </p>
      )}
      <p className="muted">{t('scenario.localNote')}</p>
      {printedOn !== '' && <p className="print-only">{t('scenario.printedOn', { date: printedOn })}</p>}
    </section>
  )
}
