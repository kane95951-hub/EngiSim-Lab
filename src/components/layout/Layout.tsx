import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { usePreferences } from '../../app/preferences-context'
import ErrorBoundary from './ErrorBoundary'
import LanguageSwitcher from './LanguageSwitcher'

export default function Layout() {
  const { t } = usePreferences()
  const { pathname } = useLocation()
  return (
    <>
      <button
        type="button"
        className="skip-link"
        onClick={() => document.getElementById('content')?.focus()}
      >
        {t('nav.skip')}
      </button>
      <header className="site-header">
        <span className="brand">EngiSim Lab</span>
        <nav aria-label={t('nav.aria')}>
          <NavLink to="/" end>
            {t('nav.home')}
          </NavLink>
          <NavLink to="/explorer">{t('nav.explore')}</NavLink>
          <NavLink to="/travaux">{t('nav.work')}</NavLink>
          <NavLink to="/parametres">{t('nav.settings')}</NavLink>
          <NavLink to="/a-propos">{t('nav.about')}</NavLink>
        </nav>
        <LanguageSwitcher />
      </header>
      <div id="content" tabIndex={-1}>
        <ErrorBoundary key={pathname}>
          <Outlet />
        </ErrorBoundary>
      </div>
      <footer className="site-footer">
        <p>
          {t('footer.disclaimer')} <Link to="/a-propos">{t('footer.fullDisclaimer')}</Link>
        </p>
      </footer>
    </>
  )
}
