import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LogOut, Moon, Sun, X } from 'lucide-react';
import { DRAWER_CATEGORY_GROUPS, MORE_DRAWER_TABS } from './navigationConfig';
import MagneticButton from './antigravity/MagneticButton';

interface MoreDrawerProps {
  open: boolean;
  activeTab: string;
  onSelectTab: (tabId: string) => void;
  onClose: () => void;
  isDark?: boolean;
  onToggleTheme?: () => void;
  onLogout?: () => void;
  currentUser?: string;
}

export default function MoreDrawer({
  open,
  activeTab,
  onSelectTab,
  onClose,
  isDark = true,
  onToggleTheme,
  onLogout,
  currentUser = 'User 1',
}: MoreDrawerProps) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-end md:items-stretch"
          role="dialog"
          aria-modal="true"
          aria-label="Toate tab-urile aplicației"
        >
          <motion.button
            type="button"
            aria-label="Închide meniul"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 cursor-pointer bg-[#02050d]/65 backdrop-blur-sm"
          />

          {/* Bottom Sheet pe mobil (<md), Drawer lateral din sticlă înghețată pe desktop */}
          <motion.aside
            initial={{ y: '100%', opacity: 0.85 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.85 }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="frost-glass relative z-10 flex max-h-[86vh] w-full flex-col rounded-t-3xl md:hidden"
          >
            {/* Drag handle ergonomic pentru degetul mare */}
            <div className="flex justify-center pt-2.5 pb-1">
              <span
                aria-hidden="true"
                className="h-1.5 w-11 rounded-full bg-slate-400/50 dark:bg-white/20"
              />
            </div>

            <div className="flex min-h-[54px] items-center justify-between border-b border-slate-900/10 px-4 py-2.5 dark:border-white/10">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900 dark:text-[#f5df9e]">
                  Toate modulele
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {currentUser} · {MORE_DRAWER_TABS.length} module disponibile
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Închide sertarul"
                className="inline-flex h-11 min-h-[44px] w-11 min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-slate-900/10 bg-white/60 text-slate-700 transition-colors active:scale-95 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-4 pt-4 pb-6">
              {DRAWER_CATEGORY_GROUPS.map((group) => {
                const items = MORE_DRAWER_TABS.filter((tab) => tab.category === group.key);
                if (items.length === 0) return null;

                return (
                  <section key={group.key}>
                    <h3 className="mb-2.5 text-xs font-semibold tracking-wide text-slate-500 dark:text-[#e8c574]/80">
                      {group.title}
                    </h3>
                    <div className="grid grid-cols-3 gap-2.5">
                      {items.map(({ id, label, Icon }) => {
                        const isActive = activeTab === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => {
                              onSelectTab(id);
                              onClose();
                            }}
                            aria-current={isActive ? 'page' : undefined}
                            className={`flex min-h-[82px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border p-2.5 text-center transition-all duration-150 active:scale-95 ${
                              isActive
                                ? 'border-[#e8c574] bg-[#e8c574]/16 text-[#6f5011] shadow-[0_8px_22px_-10px_rgba(232,197,116,0.45)] dark:text-[#f8ecc7]'
                                : 'border-slate-900/8 bg-white/55 text-slate-700 hover:bg-white/80 dark:border-white/8 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.09]'
                            }`}
                          >
                            <Icon
                              className={`h-5 w-5 shrink-0 ${
                                isActive ? 'text-[#b88b32] dark:text-[#e8c574]' : ''
                              }`}
                              aria-hidden="true"
                            />
                            <span className="text-[11px] leading-tight font-medium">{label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>

            {/* Acțiuni rapide jos pentru degetul mare (Temă + Deconectare) */}
            {(onToggleTheme || onLogout) && (
              <div className="grid grid-cols-2 gap-2.5 border-t border-slate-900/10 px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+14px)] dark:border-white/10">
                {onToggleTheme && (
                  <button
                    type="button"
                    onClick={onToggleTheme}
                    className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-900/10 bg-white/60 px-3 text-sm font-semibold text-slate-800 active:scale-95 dark:border-white/10 dark:bg-white/6 dark:text-[#f5df9e]"
                  >
                    {isDark ? (
                      <>
                        <Sun className="h-4 w-4 text-[#e8c574]" aria-hidden="true" />
                        <span>Mod Light</span>
                      </>
                    ) : (
                      <>
                        <Moon className="h-4 w-4" aria-hidden="true" />
                        <span>Mod Dark</span>
                      </>
                    )}
                  </button>
                )}
                {onLogout && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onLogout();
                    }}
                    className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#c93b52]/30 bg-[#c93b52]/10 px-3 text-sm font-semibold text-[#912438] active:scale-95 dark:border-[#d94660]/35 dark:bg-[#d94660]/12 dark:text-[#ffd6de]"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Deconectare</span>
                  </button>
                )}
              </div>
            )}
          </motion.aside>

          {/* Sertar lateral pe desktop (md+) */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="frost-glass relative z-10 hidden h-full w-full max-w-[390px] flex-col rounded-l-3xl md:flex"
          >
            <div className="sticky top-0 flex min-h-[68px] items-center justify-between border-b border-slate-900/10 px-5 py-3 dark:border-white/10">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-[#f5df9e]">
                  Toate modulele
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {currentUser} · {MORE_DRAWER_TABS.length} module suplimentare
                </p>
              </div>
              <MagneticButton
                onClick={onClose}
                ariaLabel="Închide sertarul"
                className="inline-flex h-11 min-h-[44px] w-11 min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-slate-900/10 bg-white/60 text-slate-700 transition-colors hover:border-[#b88b32]/40 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-[#e8c574]/40 dark:hover:text-[#f5df9e]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </MagneticButton>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
              {DRAWER_CATEGORY_GROUPS.map((group) => {
                const items = MORE_DRAWER_TABS.filter((tab) => tab.category === group.key);
                if (items.length === 0) return null;

                return (
                  <section key={group.key}>
                    <h3 className="mb-2.5 text-xs font-semibold tracking-wide text-slate-500 dark:text-[#e8c574]/80">
                      {group.title}
                    </h3>
                    <div className="grid grid-cols-3 gap-2.5">
                      {items.map(({ id, label, Icon }) => {
                        const isActive = activeTab === id;
                        return (
                          <motion.button
                            key={id}
                            type="button"
                            whileHover={{ y: -2, scale: 1.02 }}
                            whileTap={{ scale: 0.96 }}
                            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                            onClick={() => {
                              onSelectTab(id);
                              onClose();
                            }}
                            aria-current={isActive ? 'page' : undefined}
                            className={`flex min-h-[84px] cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border p-2.5 text-center transition-colors ${
                              isActive
                                ? 'border-[#e8c574] bg-[#e8c574]/16 text-[#6f5011] shadow-[0_10px_24px_-10px_rgba(232,197,116,0.45)] dark:text-[#f8ecc7]'
                                : 'border-slate-900/8 bg-white/55 text-slate-700 hover:border-[#b88b32]/35 hover:bg-white/80 dark:border-white/8 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-[#e8c574]/35 dark:hover:bg-white/[0.09]'
                            }`}
                          >
                            <Icon
                              className={`h-5 w-5 shrink-0 ${
                                isActive ? 'text-[#b88b32] dark:text-[#e8c574]' : ''
                              }`}
                              aria-hidden="true"
                            />
                            <span className="text-[12px] leading-tight font-medium">{label}</span>
                          </motion.button>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
