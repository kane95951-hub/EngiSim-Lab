import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { KNOWN_MODELS, scenarioStore } from '../app/scenarios'
import { useScenarios } from '../app/useScenarios'
import { usePreferences } from '../app/preferences-context'
import { SIMULATORS } from '../catalog/simulators'
import { downloadText } from '../services/import-export/download'
import { scenarioFileName } from '../services/persistence/scenarios'
import type { MessageKey } from '../i18n/fr'

const MAX_IMPORT_BYTES = 5 * 1024 * 1024

interface Message {
  key: MessageKey
  params?: Record<string, string | number>
}

export default function Travaux() {
  const { language, t } = usePreferences()
  const { items, skipped } = useScenarios()
  const navigate = useNavigate()
  const [message, setMessage] = useState<Message | null>(null)
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const [confirmingId, setConfirmingId] = useState<string | null>(null)

  const toolName = (simulatorId: string): string => {
    const simulator = SIMULATORS.find((s) => s.id === simulatorId)
    return simulator ? simulator.name[language] : t('work.unknownTool')
  }

  function startRename(id: string, current: string) {
    setRenamingId(id)
    setRenameValue(current)
    setConfirmingId(null)
  }

  function confirmRename(id: string) {
    const ok = scenarioStore.rename(id, renameValue)
    setMessage({ key: ok ? 'work.renamed' : 'work.actionFailed' })
    if (ok) setRenamingId(null)
  }

  function duplicate(id: string) {
    const result = scenarioStore.duplicate(id, t('work.copySuffix'))
    setMessage({ key: result.ok ? 'work.duplicated' : 'work.actionFailed' })
  }

  function remove(id: string) {
    const ok = scenarioStore.remove(id)
    setConfirmingId(null)
    setMessage({ key: ok ? 'work.deleted' : 'work.actionFailed' })
  }

  async function importFile(file: File) {
    if (file.size > MAX_IMPORT_BYTES) {
      setMessage({ key: 'work.import.tooLarge' })
      return
    }
    try {
      const result = scenarioStore.importText(await file.text())
      if (!result.ok) {
        setMessage({ key: 'work.import.failed' })
        return
      }
      setMessage({
        key: 'work.import.done',
        params: {
          imported: result.imported,
          rejected: result.rejected.length,
          mismatches: result.versionMismatches,
        },
      })
    } catch {
      setMessage({ key: 'work.import.read' })
    }
  }

  return (
    <main>
      <h1>{t('work.title')}</h1>
      <p>{t('work.intro')}</p>
      <p className="muted">{t('scenario.localNote')}</p>

      <div className="actions">
        <button
          type="button"
          disabled={items.length === 0}
          onClick={() => downloadText('engisim-travaux.json', scenarioStore.exportAll(), 'application/json;charset=utf-8')}
        >
          {t('work.exportAll')}
        </button>
        <label className="file-button">
          {t('work.import')}
          <input
            type="file"
            accept=".json,application/json"
            onChange={(event) => {
              const file = event.target.files?.[0]
              event.target.value = ''
              if (file) void importFile(file)
            }}
          />
        </label>
      </div>
      <p className="muted">{t('work.importNote')}</p>

      {message && (
        <p className="notice" role="status">
          {t(message.key, message.params)}
        </p>
      )}
      {skipped > 0 && <p className="notice">{t('work.skipped', { count: skipped })}</p>}

      {items.length === 0 ? (
        <p className="muted">{t('work.empty')}</p>
      ) : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">{t('work.col.name')}</th>
                <th scope="col">{t('work.col.tool')}</th>
                <th scope="col">{t('work.col.version')}</th>
                <th scope="col">{t('work.col.updated')}</th>
                <th scope="col">{t('work.col.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const current = KNOWN_MODELS[item.simulatorId]
                return (
                  <tr key={item.id}>
                    <th scope="row">
                      {renamingId === item.id ? (
                        <div className="inline-edit">
                          <label className="sr-only" htmlFor={`rename-${item.id}`}>
                            {t('work.renameLabel', { name: item.name })}
                          </label>
                          <input
                            id={`rename-${item.id}`}
                            type="text"
                            maxLength={200}
                            value={renameValue}
                            onChange={(event) => setRenameValue(event.target.value)}
                          />
                          <button type="button" onClick={() => confirmRename(item.id)}>
                            {t('work.renameSave')}
                          </button>
                          <button type="button" onClick={() => setRenamingId(null)}>
                            {t('work.cancel')}
                          </button>
                        </div>
                      ) : (
                        item.name
                      )}
                    </th>
                    <td>{toolName(item.simulatorId)}</td>
                    <td>
                      {item.modelVersion}
                      {current !== undefined && current !== item.modelVersion
                        ? ` — ${t('work.versionDiffers', { current })}`
                        : ''}
                    </td>
                    <td>{new Date(item.updatedAt).toLocaleString(language)}</td>
                    <td>
                      <div className="row-actions">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/outil/${item.simulatorId}`, { state: { scenarioId: item.id } })
                          }
                        >
                          {t('work.open')}
                        </button>
                        <button type="button" onClick={() => startRename(item.id, item.name)}>
                          {t('work.rename')}
                        </button>
                        <button type="button" onClick={() => duplicate(item.id)}>
                          {t('work.duplicate')}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const text = scenarioStore.exportScenario(item.id)
                            if (text) downloadText(scenarioFileName(item.name), text, 'application/json;charset=utf-8')
                          }}
                        >
                          {t('work.export')}
                        </button>
                        {confirmingId === item.id ? (
                          <>
                            <button type="button" onClick={() => remove(item.id)}>
                              {t('work.confirmDelete', { name: item.name })}
                            </button>
                            <button type="button" onClick={() => setConfirmingId(null)}>
                              {t('work.cancel')}
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmingId(item.id)
                              setRenamingId(null)
                            }}
                          >
                            {t('work.delete')}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}
