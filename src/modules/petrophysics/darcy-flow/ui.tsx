import { useMemo, useState } from 'react'
import { usePreferences } from '../../../app/preferences-context'
import InterpretationPanel from '../../../components/scientific/InterpretationPanel'
import ScenarioBar from '../../../components/scientific/ScenarioBar'
import { useRequestedScenario } from '../../../components/scientific/useRequestedScenario'
import IssueList from '../../../components/scientific/IssueList'
import type { MessageKey } from '../../../i18n/fr'
import { evaluateRules } from '../../../science/interpretation'
import { REFERENCES } from '../../../science/references'
import { formatQuantity } from '../../../utils/format'
import { SYNTHETIC_SCENARIOS, SYNTHETIC_UNITS } from './example'
import { DARCY_RULES } from './interpretation'
import { meta } from './meta'
import { computeDarcy, type DarcyResult } from './model'
import { parseDarcyParameters, toDarcyParameters } from './scenario'
import ScenarioChart, { type ChartSeries } from './ScenarioChart'
import {
  DEFAULT_UNITS,
  LENGTH_FACTORS,
  PRESSURE_FACTORS,
  UNIT_OPTIONS,
  unitLabel,
  type DarcyUnits,
} from './units'

type Field = 'k' | 'area' | 'mu' | 'length' | 'pUp' | 'pDown'
type ScenarioForm = Record<Field, string>

const EMPTY_SCENARIO: ScenarioForm = { k: '', area: '', mu: '', length: '', pUp: '', pDown: '' }
const MAX_SCENARIOS = 3
const SCENARIO_NAMES = ['A', 'B', 'C']
const DASHES = ['', '8 4', '2 4']

const FIELDS: { key: Field; label: MessageKey; unit: keyof DarcyUnits }[] = [
  { key: 'k', label: 'darcy.field.k', unit: 'permeability' },
  { key: 'area', label: 'darcy.field.area', unit: 'area' },
  { key: 'mu', label: 'darcy.field.mu', unit: 'viscosity' },
  { key: 'length', label: 'darcy.field.length', unit: 'length' },
  { key: 'pUp', label: 'darcy.field.pUp', unit: 'pressure' },
  { key: 'pDown', label: 'darcy.field.pDown', unit: 'pressure' },
]

const UNIT_TITLES: Record<keyof DarcyUnits, MessageKey> = {
  permeability: 'darcy.unit.permeability',
  area: 'darcy.unit.area',
  viscosity: 'darcy.unit.viscosity',
  length: 'darcy.unit.length',
  pressure: 'darcy.unit.pressure',
}

const DIRECTION_KEYS = {
  forward: 'darcy.direction.forward',
  none: 'darcy.direction.none',
  reverse: 'darcy.direction.reverse',
} as const satisfies Record<string, MessageKey>

export default function DarcyTool() {
  const { language, t } = usePreferences()
  const requested = useRequestedScenario('darcy-flow', parseDarcyParameters)
  const [units, setUnits] = useState<DarcyUnits>(requested.state?.units ?? DEFAULT_UNITS)
  const [scenarios, setScenarios] = useState<ScenarioForm[]>(requested.state?.scenarios ?? [EMPTY_SCENARIO])

  const outcomes = useMemo(
    () =>
      scenarios.map((scenario) =>
        Object.values(scenario).some((value) => value.trim() !== '') ? computeDarcy(scenario, units) : null,
      ),
    [scenarios, units],
  )

  const fmt = (value: number): string => formatQuantity(value, language)
  const results = outcomes.map((outcome) => (outcome !== null && outcome.ok ? outcome.value : null))
  const reference = results[0] ?? null

  const series: ChartSeries[] = results.flatMap((result, index) =>
    result === null
      ? []
      : [
          {
            id: `scenario-${index}`,
            label: SCENARIO_NAMES[index] ?? String(index + 1),
            dash: DASHES[index] ?? '',
            points: result.profile.map((point) => ({
              x: point.x / LENGTH_FACTORS[units.length],
              y: point.p / PRESSURE_FACTORS[units.pressure],
            })),
          },
        ],
  )

  const computed = results.filter((result): result is DarcyResult => result !== null)
  const report =
    computed.length > 0
      ? evaluateRules(
          DARCY_RULES,
          {
            count: computed.length,
            zeroFlow: computed.filter((r) => r.direction === 'none').length,
            reverse: computed.filter((r) => r.direction === 'reverse').length,
          },
          REFERENCES,
        )
      : null

  function updateField(index: number, key: Field, value: string) {
    setScenarios((previous) =>
      previous.map((scenario, position) => (position === index ? { ...scenario, [key]: value } : scenario)),
    )
  }

  function updateUnit(kind: keyof DarcyUnits, value: string) {
    setUnits((previous) => ({ ...previous, [kind]: value }) as DarcyUnits)
  }

  return (
    <div className="tool">
      <ScenarioBar
        simulatorId="darcy-flow"
        modelVersion={meta.modelVersion}
        requested={requested}
        getParameters={() => toDarcyParameters({ units, scenarios })}
        restore={(raw) => {
          const parsed = parseDarcyParameters(raw)
          if (parsed === null) return false
          setUnits(parsed.units)
          setScenarios(parsed.scenarios)
          return true
        }}
      />
      <section className="tool-section" aria-labelledby="darcy-inputs">
        <h2 id="darcy-inputs">{t('darcy.inputs')}</h2>
        <p className="muted">{t('darcy.hint')}</p>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">{t('darcy.col.parameter')}</th>
                <th scope="col">{t('darcy.col.unit')}</th>
                {scenarios.map((_, index) => (
                  <th scope="col" key={index}>
                    {t('darcy.scenario', { name: SCENARIO_NAMES[index] ?? String(index + 1) })}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {FIELDS.map((field) => (
                <tr key={field.key}>
                  <th scope="row">
                    <label htmlFor={`darcy-${field.key}-0`}>{t(field.label)}</label>
                  </th>
                  <td>
                    <select
                      aria-label={t(UNIT_TITLES[field.unit])}
                      value={units[field.unit]}
                      onChange={(event) => updateUnit(field.unit, event.target.value)}
                    >
                      {UNIT_OPTIONS[field.unit].map((option) => (
                        <option key={option.id} value={option.id}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </td>
                  {scenarios.map((scenario, index) => (
                    <td key={index}>
                      <input
                        id={`darcy-${field.key}-${index}`}
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        aria-label={`${t(field.label)} — ${t('darcy.scenario', {
                          name: SCENARIO_NAMES[index] ?? String(index + 1),
                        })}`}
                        value={scenario[field.key]}
                        onChange={(event) => updateField(index, field.key, event.target.value)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="actions">
          <button
            type="button"
            onClick={() => {
              setUnits(SYNTHETIC_UNITS)
              setScenarios(SYNTHETIC_SCENARIOS.map((scenario) => ({ ...scenario })))
            }}
          >
            {t('darcy.loadExample')}
          </button>
          <button
            type="button"
            disabled={scenarios.length >= MAX_SCENARIOS}
            onClick={() =>
              setScenarios((previous) => [...previous, { ...(previous[previous.length - 1] ?? EMPTY_SCENARIO) }])
            }
          >
            {t('darcy.addScenario')}
          </button>
          <button
            type="button"
            disabled={scenarios.length <= 1}
            onClick={() => setScenarios((previous) => previous.slice(0, -1))}
          >
            {t('darcy.removeScenario')}
          </button>
          <button
            type="button"
            onClick={() => {
              setUnits(DEFAULT_UNITS)
              setScenarios([EMPTY_SCENARIO])
            }}
          >
            {t('darcy.clear')}
          </button>
        </div>
        {JSON.stringify(scenarios) === JSON.stringify(SYNTHETIC_SCENARIOS) &&
          JSON.stringify(units) === JSON.stringify(SYNTHETIC_UNITS) && (
            <p className="notice" role="note">
              {t('darcy.exampleNote')}
            </p>
          )}
      </section>

      <section className="tool-section" aria-labelledby="darcy-results">
        <h2 id="darcy-results">{t('darcy.results')}</h2>
        {outcomes.every((outcome) => outcome === null) && <p className="muted">{t('darcy.noInput')}</p>}

        {outcomes.map((outcome, index) =>
          outcome !== null && !outcome.ok ? (
            <div key={index}>
              <h3>{t('darcy.scenario', { name: SCENARIO_NAMES[index] ?? String(index + 1) })}</h3>
              <IssueList issues={outcome.issues} />
            </div>
          ) : null,
        )}

        {computed.length > 0 && (
          <>
            <p className="muted">{t('darcy.siNote')}</p>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col">{t('darcy.col.quantity')}</th>
                    <th scope="col">{t('darcy.col.unit')}</th>
                    {scenarios.map((_, index) =>
                      results[index] ? (
                        <th scope="col" key={index}>
                          {t('darcy.scenario', { name: SCENARIO_NAMES[index] ?? String(index + 1) })}
                        </th>
                      ) : null,
                    )}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">{t('darcy.q.gradient')}</th>
                    <td>Pa/m</td>
                    {results.map((r, i) => (r ? <td key={i}>{fmt(r.pressureGradient)}</td> : null))}
                  </tr>
                  <tr>
                    <th scope="row">{t('darcy.q.flow')}</th>
                    <td>m³/s</td>
                    {results.map((r, i) => (r ? <td key={i}>{fmt(r.flowRate)}</td> : null))}
                  </tr>
                  <tr>
                    <th scope="row">{t('darcy.q.flowDay')}</th>
                    <td>m³/{t('darcy.day')}</td>
                    {results.map((r, i) => (r ? <td key={i}>{fmt(r.flowRatePerDay)}</td> : null))}
                  </tr>
                  <tr>
                    <th scope="row">{t('darcy.q.velocity')}</th>
                    <td>m/s</td>
                    {results.map((r, i) => (r ? <td key={i}>{fmt(r.darcyVelocity)}</td> : null))}
                  </tr>
                  <tr>
                    <th scope="row">{t('darcy.q.direction')}</th>
                    <td>—</td>
                    {results.map((r, i) => (r ? <td key={i}>{t(DIRECTION_KEYS[r.direction])}</td> : null))}
                  </tr>
                  {computed.length > 1 && reference !== null && (
                    <tr>
                      <th scope="row">{t('darcy.q.relative')}</th>
                      <td>—</td>
                      {results.map((r, i) =>
                        r ? (
                          <td key={i}>
                            {reference.flowRate === 0 ? '—' : fmt(r.flowRate / reference.flowRate)}
                          </td>
                        ) : null,
                      )}
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <p className="muted">
              <code>Q = −(k·A/μ)·dP/dx</code> · <code>u = Q/A</code> · <code>P(x) = P_amont + (dP/dx)·x</code>
            </p>

            <h3>{t('darcy.chart.title')}</h3>
            <ScenarioChart
              series={series}
              xTitle={t('darcy.axis.x', { unit: unitLabel('length', units.length) })}
              yTitle={t('darcy.axis.y', { unit: unitLabel('pressure', units.pressure) })}
              ariaLabel={t('darcy.chart.aria')}
            />
            <ul className="legend">
              {series.map((item, index) => (
                <li key={item.id}>
                  <svg width="36" height="10" aria-hidden="true">
                    <line x1="0" x2="36" y1="5" y2="5" className="legend-line" strokeDasharray={DASHES[index] ?? ''} />
                  </svg>{' '}
                  {t('darcy.scenario', { name: item.label })}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {report && <InterpretationPanel report={report} references={REFERENCES} />}
    </div>
  )
}
