import { ProjectUpdates } from './ProjectUpdates';
import { Suspense, lazy, useEffect, useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import {
  FilePlus2,
  Filter,
  LogOut,
  Menu,
  Moon,
  RefreshCw,
  Sun,
} from 'lucide-react';
import G4AiAssistant from './G4AiAssistant';
import LoginGate from './LoginGate';
import MoreDrawer from './MoreDrawer';
import TabSkeleton from './TabSkeleton';
import AmbientBackground from './antigravity/AmbientBackground';
import MagneticButton from './antigravity/MagneticButton';
import { ALL_WORKSPACE_TABS, PRIMARY_NAV_TABS, getTabDefinition } from './navigationConfig';
import {
  SESSION_UNLOCK_KEY,
  SESSION_USER_KEY,
  readSessionUser,
  recordGlobalAuditAction,
} from '../data/users';

// Lazy-load unvisited tabs for fast mobile initial load
const Plan90Dashboard = lazy(() => import('./Plan90Dashboard'));
const G4PlanDashboard = lazy(() => import('./G4PlanDashboard'));
const G4PlanAdmin = lazy(() => import('./G4PlanAdmin'));
const HermesWorkspace = lazy(() => import('./HermesWorkspace'));
const TradingCategoryTab = lazy(() => import('./tabs/TradingCategoryTab'));
const AnalysisCategoryTab = lazy(() => import('./tabs/AnalysisCategoryTab'));
const CommercialCategoryTab = lazy(() => import('./tabs/CommercialCategoryTab'));
const TradingChatTab = lazy(() => import('./tabs/TradingChatTab'));

const THEME_STORAGE_KEY = 'g4_amx_theme';

const TAB_SPRING = {
  type: 'spring',
  stiffness: 420,
  damping: 34,
  mass: 0.75,
};

function getInitialTheme() {
  if (typeof window === 'undefined') return true;
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light') return false;
    if (saved === 'dark') return true;
  } catch {
    // Ignore storage availability errors
  }
  // Dark mode dominant implicit pentru estetica Holiday Anti-Gravitațională
  return true;
}

function getInitialAuth() {
  if (typeof window === 'undefined') return false;
  try {
    return sessionStorage.getItem(SESSION_UNLOCK_KEY) === 'true';
  } catch {
    return false;
  }
}

const TRADING_TAB_IDS = new Set(['trading', 'signals', 'copy-trading', 'whale-radar']);
const ANALYSIS_TAB_IDS = new Set([
  'analytics',
  'ai-analysis',
  'ai-insights',
  'risk-lab',
  'backtester',
  'saved-configs',
]);
const COMMERCIAL_TAB_IDS = new Set([
  'live-stream',
  'billing',
  'courses',
  'indicators',
  'merch-store',
  'settings',
  'profile',
]);

function getInitialTabFromPath() {
  if (typeof window === 'undefined') return 'prezentare';
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/trading' || path === '/signals') return 'signals';
  if (path === '/plan-g4' || path === '/strategic') return 'strategic';
  const slug = path.slice(1);
  if (slug && ALL_WORKSPACE_TABS.some((tab) => tab.id === slug)) return slug;
  return 'prezentare';
}

function getPathForTab(tabId) {
  switch (tabId) {
    case 'prezentare':
      return '/';
    case 'signals':
    case 'trading':
      return '/signals';
    case 'strategic':
      return '/plan-g4';
    case 'updates':
      return '/updates';
    default:
      return `/${tabId}`;
  }
}

export default function AppLayout() {
  const [isAuthenticated, setIsAuthenticated] = useState(getInitialAuth);
  const [currentUser, setCurrentUser] = useState(() => readSessionUser() || 'User 1');
  const [activeTab, setActiveTab] = useState(getInitialTabFromPath);
  const [strategicMode, setStrategicMode] = useState('view');
  const [openNewReportSignal, setOpenNewReportSignal] = useState(0);
  const [refreshSignal, setRefreshSignal] = useState(0);
  const [filterOpen, setFilterOpen] = useState(false);
  const [moreDrawerOpen, setMoreDrawerOpen] = useState(false);
  const [isDark, setIsDark] = useState(getInitialTheme);

  const activeDef = getTabDefinition(activeTab);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage quota/availability errors
    }
  }, [isDark]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const onPopState = () => {
      setActiveTab(getInitialTabFromPath());
    };
    window.addEventListener('popstate', onPopState);
    if (window.location.pathname === '/trading') {
      window.history.replaceState({}, '', '/signals');
    }
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleSelectTab = (tabId) => {
    const normalizedTab = tabId === 'trading' ? 'signals' : tabId;
    setActiveTab(normalizedTab);
    setFilterOpen(false);
    if (typeof window !== 'undefined') {
      const nextPath = getPathForTab(normalizedTab);
      if (window.location.pathname !== nextPath) {
        window.history.pushState({}, '', nextPath);
      }
    }
  };

  const handleAuthenticated = (matchedUser) => {
    const userLabel = matchedUser?.label || 'User 1';
    setCurrentUser(userLabel);
    setIsAuthenticated(true);
    try {
      sessionStorage.setItem(SESSION_UNLOCK_KEY, 'true');
      sessionStorage.setItem(SESSION_USER_KEY, userLabel);
    } catch {
      // Ignore storage quota/availability errors
    }
    recordGlobalAuditAction(
      'Autentificare',
      null,
      userLabel,
      `${userLabel} s-a autentificat în aplicație.`,
      'Info'
    );
  };

  const handleLogout = () => {
    recordGlobalAuditAction(
      'Deconectare',
      null,
      currentUser,
      `${currentUser} s-a deconectat din aplicație.`,
      'Info'
    );
    setIsAuthenticated(false);
    try {
      sessionStorage.removeItem(SESSION_UNLOCK_KEY);
      sessionStorage.removeItem(SESSION_USER_KEY);
    } catch {
      // Ignore storage quota/availability errors
    }
  };

  const renderTabContent = () => {
    if (activeTab === 'strategic') {
      return (
        <div>
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 pt-4 sm:flex-row sm:items-center sm:justify-between md:px-8 md:pt-6">
            <p className="text-xs font-medium text-slate-500 dark:text-[#e8c574]/80">
              Spațiu strategic &amp; administrativ · Observator Read-Only · Modificări prin JWT
            </p>
            <div
              role="tablist"
              aria-label="Mod afișare Plan G4"
              className="frost-glass inline-flex w-full items-center gap-1 rounded-2xl p-1 sm:w-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={strategicMode === 'view'}
                onClick={() => setStrategicMode('view')}
                className={`min-h-[44px] flex-1 cursor-pointer whitespace-nowrap rounded-xl px-4 py-1.5 text-sm font-semibold transition-all duration-200 sm:flex-initial ${
                  strategicMode === 'view'
                    ? 'bg-[#e8c574] text-[#0b1222] shadow-md shadow-[#e8c574]/25'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-[#f5df9e]'
                }`}
              >
                Plan Strategic
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={strategicMode === 'admin'}
                onClick={() => setStrategicMode('admin')}
                className={`min-h-[44px] flex-1 cursor-pointer whitespace-nowrap rounded-xl px-4 py-1.5 text-sm font-semibold transition-all duration-200 sm:flex-initial ${
                  strategicMode === 'admin'
                    ? 'bg-[#e8c574] text-[#0b1222] shadow-md shadow-[#e8c574]/25'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-[#f5df9e]'
                }`}
              >
                Admin Panel
              </button>
            </div>
          </div>
          {strategicMode === 'admin' ? (
            <G4PlanAdmin key={`admin-${refreshSignal}`} currentUser={currentUser} />
          ) : (
            <G4PlanDashboard
              key={`plan-${refreshSignal}`}
              externalIsDark={isDark}
              currentUser={currentUser}
              onOpenAdmin={() => setStrategicMode('admin')}
              onOpenHermes={() => handleSelectTab('hermes')}
            />
          )}
        </div>
      );
    }
    if (activeTab === 'updates') {
      return <ProjectUpdates />;
    }


    if (activeTab === 'hermes' || activeTab === 'audit') {
      return (
        <HermesWorkspace
          key={`${activeTab}-${refreshSignal}`}
          currentUser={currentUser}
          initialFocus={activeTab === 'audit' ? 'audit' : 'command'}
          onOpenPlanG4={() => handleSelectTab('strategic')}
        />
      );
    }

    if (activeTab === 'trading-chat') {
      return <TradingChatTab />;
    }

    if (TRADING_TAB_IDS.has(activeTab)) {
      return (
        <TradingCategoryTab
          tabId={activeTab}
          filterOpen={filterOpen}
          refreshSignal={refreshSignal}
          isDark={isDark}
        />
      );
    }

    if (ANALYSIS_TAB_IDS.has(activeTab)) {
      return <AnalysisCategoryTab tabId={activeTab} />;
    }

    if (COMMERCIAL_TAB_IDS.has(activeTab)) {
      return (
        <CommercialCategoryTab
          tabId={activeTab}
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
          onNavigate={handleSelectTab}
        />
      );
    }

    // Existing AMX Team core tabs: prezentare, etape, raportare, audit
    return (
      <Plan90Dashboard
        externalTab={activeTab}
        onTabChange={handleSelectTab}
        externalIsDark={isDark}
        hideHeader
        openNewReportSignal={openNewReportSignal}
        currentUser={currentUser}
      />
    );
  };

  if (!isAuthenticated) {
    return (
      <MotionConfig reducedMotion="user">
        <div className="g4-ambient-canvas relative min-h-screen overflow-x-clip text-slate-900 transition-colors duration-300 dark:text-slate-100">
          <AmbientBackground isDark={isDark} />
          <div className="relative z-10">
            <LoginGate
              onAuthenticated={handleAuthenticated}
              isDark={isDark}
              onToggleTheme={() => setIsDark((prev) => !prev)}
            />
          </div>
        </div>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="g4-ambient-canvas relative flex min-h-screen flex-col overflow-x-clip text-slate-900 transition-colors duration-300 dark:text-slate-100">
        {/* Fundal global cu particule digitale și auroră subtilă */}
        <AmbientBackground isDark={isDark} />

        {/* Sticky Frosted Glass Header — compact pe mobil pentru respectarea regulii <=15% */}
        <header className="frost-glass-header sticky top-0 z-30 transition-colors duration-300">
          <div className="mx-auto flex min-h-[56px] max-w-7xl items-center justify-between gap-2 px-3 py-1.5 md:min-h-[68px] md:gap-6 md:px-8 md:py-2">
            {/* Stânga: Brand wordmark unic pe desktop, titlu activ pe mobil */}
            <div className="flex min-w-0 items-center">
              <button
                type="button"
                onClick={() => handleSelectTab('prezentare')}
                className="hidden min-h-[44px] shrink-0 cursor-pointer items-center whitespace-nowrap font-display text-xl font-bold tracking-tight transition-opacity hover:opacity-85 md:inline-flex"
              >
                <span className="text-champagne-gradient">G4 Markets</span>
              </button>

              <div className="min-w-0 md:hidden">
                <h1 className="truncate font-display text-base font-bold tracking-tight text-slate-900 dark:text-[#f5df9e]">
                  {activeDef.label}
                </h1>
              </div>
            </div>

            {/* Centru: Navigare principală Desktop (5 tab-uri) */}
            <nav
              aria-label="Navigare principală desktop"
              className="hidden items-center gap-1 rounded-2xl border border-slate-900/10 bg-white/55 p-1 backdrop-blur-xl md:flex dark:border-white/10 dark:bg-[#091224]/70"
            >
              {PRIMARY_NAV_TABS.map(({ id, label, Icon }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelectTab(id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative inline-flex h-11 min-h-[44px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl px-3.5 text-sm transition-colors duration-200 lg:px-4 ${
                      isActive
                        ? 'font-semibold text-[#6f5011] dark:text-[#f8ecc7]'
                        : 'font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300/80 dark:hover:text-white'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="desktop-active-tab"
                        transition={TAB_SPRING}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-xl border border-[#b88b32]/30 bg-white/95 shadow-md shadow-[#b88b32]/15 dark:border-[#e8c574]/35 dark:bg-gradient-to-b dark:from-[#1f2940]/95 dark:to-[#11192d]/95 dark:shadow-[0_6px_20px_-6px_rgba(232,197,116,0.3)]"
                      />
                    )}
                    <Icon
                      className={`relative z-10 h-4 w-4 shrink-0 transition-colors ${
                        isActive
                          ? 'text-[#b88b32] dark:text-[#e8c574]'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                      strokeWidth={isActive ? 2.25 : 1.75}
                      aria-hidden="true"
                    />
                    <span className="relative z-10">{label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Dreapta: Utilizator activ + Acțiuni contextuale magnetice, min 44x44px */}
            <div className="flex shrink-0 items-center gap-1.5">
              <span
                className="hidden whitespace-nowrap px-2 font-mono text-xs font-medium text-slate-600 lg:inline dark:text-[#f5df9e]"
                title={`Conectat ca ${currentUser}`}
              >
                {currentUser}
              </span>
              {activeDef.hasRefresh && (
                <MagneticButton
                  onClick={() => setRefreshSignal((prev) => prev + 1)}
                  ariaLabel="Reîmprospătează"
                  title="Reîmprospătează"
                  className="inline-flex h-11 min-h-[44px] w-11 min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-slate-900/10 bg-white/65 text-slate-700 backdrop-blur-md transition-colors hover:border-[#b88b32]/40 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-[#e8c574]/40 dark:hover:bg-white/10 dark:hover:text-[#f5df9e]"
                >
                  <RefreshCw className="h-4.5 w-4.5" aria-hidden="true" />
                </MagneticButton>
              )}

              {activeDef.hasFilter && (
                <MagneticButton
                  onClick={() => setFilterOpen((prev) => !prev)}
                  ariaPressed={filterOpen}
                  ariaLabel="Filtre"
                  title="Filtre"
                  className={`inline-flex h-11 min-h-[44px] w-11 min-w-[44px] cursor-pointer items-center justify-center rounded-xl border backdrop-blur-md transition-colors ${
                    filterOpen
                      ? 'border-[#e8c574] bg-[#e8c574] text-[#091120] shadow-md shadow-[#e8c574]/30'
                      : 'border-slate-900/10 bg-white/65 text-slate-700 hover:border-[#b88b32]/40 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-[#e8c574]/40 dark:hover:bg-white/10'
                  }`}
                >
                  <Filter className="h-4.5 w-4.5" aria-hidden="true" />
                </MagneticButton>
              )}

              <MagneticButton
                role="switch"
                ariaChecked={isDark}
                ariaLabel={isDark ? 'Comută la tema Light' : 'Comută la tema Dark'}
                onClick={() => setIsDark((prev) => !prev)}
                className="hidden h-11 min-h-[44px] w-11 min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-slate-900/10 bg-white/65 text-slate-700 backdrop-blur-md transition-colors hover:border-[#b88b32]/40 sm:inline-flex dark:border-white/10 dark:bg-white/5 dark:text-[#e8c574] dark:hover:border-[#e8c574]/40 dark:hover:bg-white/10"
              >
                {isDark ? (
                  <Sun className="h-4.5 w-4.5 text-[#e8c574]" aria-hidden="true" />
                ) : (
                  <Moon className="h-4.5 w-4.5 text-slate-700" aria-hidden="true" />
                )}
              </MagneticButton>

              <MagneticButton
                onClick={handleLogout}
                ariaLabel="Deconectare"
                title="Deconectare"
                className="hidden h-11 min-h-[44px] w-11 min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-slate-900/10 bg-white/65 text-slate-700 backdrop-blur-md transition-colors hover:border-[#c93b52]/50 hover:text-[#c93b52] lg:inline-flex dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-[#d94660]/50 dark:hover:bg-[#d94660]/10 dark:hover:text-[#f2748b]"
              >
                <LogOut className="h-4.5 w-4.5" aria-hidden="true" />
              </MagneticButton>

              <MagneticButton
                onClick={() => {
                  handleSelectTab('raportare');
                  setOpenNewReportSignal((prev) => prev + 1);
                }}
                className="hidden h-11 min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#d4a94e] via-[#e8c574] to-[#c9a14a] px-4 text-sm font-semibold text-[#0a1120] shadow-lg shadow-[#e8c574]/20 transition-all hover:shadow-[#e8c574]/35 xl:inline-flex"
              >
                <FilePlus2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Raport nou</span>
              </MagneticButton>

              {/* Buton "More" pentru toate modulele suplimentare */}
              <MagneticButton
                onClick={() => setMoreDrawerOpen(true)}
                ariaLabel="Mai multe module"
                title="Module"
                className="inline-flex h-11 min-h-[44px] w-11 min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-[#b88b32]/25 bg-white/75 text-slate-900 backdrop-blur-md transition-colors hover:border-[#b88b32]/55 dark:border-[#e8c574]/25 dark:bg-white/8 dark:text-[#f5df9e] dark:hover:border-[#e8c574]/55 dark:hover:bg-[#e8c574]/12"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </MagneticButton>
            </div>
          </div>
        </header>

        {/* Conținut principal lazy-loaded cu tranziție lină GPU */}
        <main className="relative z-10 min-w-0 flex-1">
          <Suspense fallback={<TabSkeleton variant={activeDef.skeleton} />}>
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              {renderTabContent()}
            </motion.div>
          </Suspense>
        </main>

        {/* Navigare Bottom Bar Mobile — Thumb-Zone Ergonomics (5 iconițe) */}
        <nav
          aria-label="Navigare principală mobilă"
          className="frost-glass-bottom-nav fixed inset-x-0 bottom-0 z-40 pb-[env(safe-area-inset-bottom)] transition-colors duration-300 md:hidden"
        >
          <div className="grid grid-cols-5 px-1 py-1">
            {PRIMARY_NAV_TABS.map(({ id, shortLabel, label, Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectTab(id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative flex h-13 min-h-[48px] min-w-[44px] cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl px-0.5 transition-transform duration-150 active:scale-95 ${
                    isActive
                      ? 'text-[#8c6419] dark:text-[#f5df9e]'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {isActive && (
                    <>
                      <motion.span
                        layoutId="mobile-active-tab-line"
                        transition={TAB_SPRING}
                        aria-hidden="true"
                        className="absolute -top-1 h-0.5 w-8 rounded-full bg-gradient-to-r from-[#b88b32] via-[#e8c574] to-[#b88b32] shadow-[0_0_12px_rgba(232,197,116,0.65)]"
                      />
                      <motion.span
                        layoutId="mobile-active-tab-bg"
                        transition={TAB_SPRING}
                        aria-hidden="true"
                        className="absolute inset-0.5 rounded-xl border border-[#b88b32]/20 bg-[#e8c574]/12 dark:border-[#e8c574]/25 dark:bg-[#e8c574]/12"
                      />
                    </>
                  )}
                  <Icon
                    className={`relative z-10 h-5 w-5 shrink-0 ${
                      isActive ? 'text-[#b88b32] dark:text-[#e8c574]' : ''
                    }`}
                    strokeWidth={isActive ? 2.25 : 1.75}
                    aria-hidden="true"
                  />
                  <span
                    className={`relative z-10 truncate text-[10px] leading-none tracking-tight ${
                      isActive ? 'font-semibold' : 'font-medium'
                    }`}
                  >
                    {shortLabel || label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Bottom-Sheet pe mobile / Sertar glassmorphism pe desktop */}
        <MoreDrawer
          open={moreDrawerOpen}
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          onClose={() => setMoreDrawerOpen(false)}
          isDark={isDark}
          onToggleTheme={() => setIsDark((prev) => !prev)}
          onLogout={handleLogout}
          currentUser={currentUser}
        />

        {/* Asistentul AI plutitor */}
        {activeTab !== 'trading-chat' && !TRADING_TAB_IDS.has(activeTab) && (
          <G4AiAssistant activeTab={activeTab} />
        )}
      </div>
    </MotionConfig>
  );
}
