import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { usePreferences } from '../../app/preferences-context'

function ErrorFallback() {
  const { t } = usePreferences()
  return (
    <main role="alert">
      <h1>{t('error.title')}</h1>
      <p>{t('error.text')}</p>
      <p>
        <button type="button" onClick={() => window.location.reload()}>
          {t('error.reload')}
        </button>{' '}
        <Link to="/">{t('error.home')}</Link>
      </p>
    </main>
  )
}

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  failed: boolean
}

// Évite l'écran blanc : une erreur dans une page affiche un message clair au lieu de bloquer toute l'application.
export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { failed: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Erreur d’affichage EngiSim Lab', error, info.componentStack)
  }

  render() {
    return this.state.failed ? <ErrorFallback /> : this.props.children
  }
}
