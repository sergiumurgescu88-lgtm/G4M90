import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Moon, Sun, User } from 'lucide-react';
import { PLAN_META } from '../data/planG4';
import { authenticateUser } from '../data/users';
import LevitationCard from './antigravity/LevitationCard';
import MagneticButton from './antigravity/MagneticButton';

// Exemple momeală (exact 20 de hieroglife distincte fiecare)
const USERNAME_DECOY_EXAMPLE = '𓂀𓃰𓆣𓇳𓈖𓊪𓋹𓌳𓍯𓎛𓏤𓀀𓁹𓂋𓃒𓄿𓅓𓆑𓇋𓈙';
const PASSWORD_DECOY_EXAMPLE = '𓉐𓊖𓋴𓌗𓍢𓎟𓏏𓀂𓁐𓂝𓃭𓄹𓅱𓆤𓇯𓈗𓉔𓊃𓋨𓌅';

const ENTER_TRANSITION = {
  duration: 0.45,
  ease: [0.16, 1, 0.3, 1],
};

export default function LoginGate({ onAuthenticated, isDark, onToggleTheme }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [shakeKey, setShakeKey] = useState(0);

  const handleSubmit = (event) => {
    event.preventDefault();

    const matchedUser = authenticateUser(username, password);
    if (matchedUser) {
      setErrorMessage('');
      onAuthenticated(matchedUser);
      return;
    }

    setErrorMessage(
      'Acces refuzat. Verifică formatul: username must include minim 12 characters și password must include minim 8 characters.'
    );
    setShakeKey((prev) => prev + 1);
  };

  return (
    <div className="relative flex min-h-screen flex-col">
      {/* Top bar minimal: brand wordmark stânga, comutator temă dreapta */}
      <header className="w-full px-4 py-4 md:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <span className="text-champagne-gradient whitespace-nowrap font-display text-lg font-bold tracking-tight">
            {PLAN_META.echipa}
          </span>

          <MagneticButton
            role="switch"
            ariaChecked={isDark}
            ariaLabel={isDark ? 'Comută la tema Light' : 'Comută la tema Dark'}
            onClick={onToggleTheme}
            className="frost-glass inline-flex h-11 min-h-[44px] w-11 min-w-[44px] cursor-pointer items-center justify-center rounded-xl text-slate-700 transition-colors hover:border-[#b88b32]/40 dark:text-[#e8c574] dark:hover:border-[#e8c574]/45"
          >
            {isDark ? (
              <Sun className="h-4.5 w-4.5 text-[#e8c574]" aria-hidden="true" />
            ) : (
              <Moon className="h-4.5 w-4.5 text-slate-700" aria-hidden="true" />
            )}
          </MagneticButton>
        </div>
      </header>

      {/* Zonă principală de autentificare cu efect de levitație anti-gravitațională */}
      <main className="flex flex-1 items-center justify-center px-4 pt-2 pb-12 md:px-8">
        <motion.div
          key={shakeKey}
          initial={shakeKey > 0 ? { x: 0 } : { opacity: 0, y: 20, scale: 0.98 }}
          animate={
            shakeKey > 0
              ? { x: [0, -8, 8, -5, 5, 0] }
              : { opacity: 1, y: 0, scale: 1 }
          }
          transition={
            shakeKey > 0
              ? { duration: 0.35, ease: 'easeOut' }
              : ENTER_TRANSITION
          }
          className="w-full max-w-md"
        >
          <LevitationCard
            variant="gold"
            floatDistance={5}
            floatDuration={8.8}
            className="rounded-3xl p-6 sm:p-8"
          >
            <div className="mb-7">
              <p className="text-xs font-medium tracking-wide text-slate-500 dark:text-[#e8c574]/80">
                {PLAN_META.domeniu} <span aria-hidden="true">·</span> {PLAN_META.displayStart} –{' '}
                {PLAN_META.displayEnd}
              </p>
              <h1 className="text-champagne-gradient mt-2 font-display text-3xl font-bold tracking-tight sm:text-[34px]">
                {PLAN_META.proiect}
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300/85">
                Introdu credențialele autorizate pentru a deschide spațiul de monitorizare și
                raportare.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {/* Username */}
              <div className="space-y-2">
                <div className="flex flex-col gap-0.5">
                  <label
                    htmlFor="g4-login-username"
                    className="text-sm font-semibold text-slate-800 dark:text-slate-100"
                  >
                    Username
                  </label>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    must include minim 12 characters (simboluri, glife, cifre și litere mari)
                  </p>
                </div>

                <div className="relative">
                  <User
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-[#e8c574]/60"
                    aria-hidden="true"
                  />
                  <input
                    id="g4-login-username"
                    name="username"
                    type="text"
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                    placeholder={USERNAME_DECOY_EXAMPLE}
                    className="font-hieroglyphs h-12 min-h-[48px] w-full rounded-xl border border-slate-300/80 bg-white/80 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#b88b32] focus:ring-2 focus:ring-[#e8c574]/25 focus:outline-none dark:border-white/12 dark:bg-[#060c1a]/75 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#e8c574]/70"
                  />
                </div>

                <p className="break-all text-xs text-slate-500 dark:text-slate-400">
                  <span>Exemplu: </span>
                  <span className="font-hieroglyphs text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
                    {USERNAME_DECOY_EXAMPLE}
                  </span>
                </p>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <div className="flex flex-col gap-0.5">
                  <label
                    htmlFor="g4-login-password"
                    className="text-sm font-semibold text-slate-800 dark:text-slate-100"
                  >
                    Password
                  </label>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    must include minim 8 characters (cheie encriptată în secvență hieroglifică)
                  </p>
                </div>

                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-[#e8c574]/60"
                    aria-hidden="true"
                  />
                  <input
                    id="g4-login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="off"
                    spellCheck={false}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorMessage) setErrorMessage('');
                    }}
                    placeholder={PASSWORD_DECOY_EXAMPLE}
                    className="font-hieroglyphs h-12 min-h-[48px] w-full rounded-xl border border-slate-300/80 bg-white/80 pr-12 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#b88b32] focus:ring-2 focus:ring-[#e8c574]/25 focus:outline-none dark:border-white/12 dark:bg-[#060c1a]/75 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#e8c574]/70"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ascunde parola' : 'Arată parola'}
                    className="absolute top-1/2 right-1 inline-flex h-11 min-h-[44px] w-11 min-w-[44px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-900/5 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-[#f5df9e]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>

                <p className="break-all text-xs text-slate-500 dark:text-slate-400">
                  <span>Exemplu: </span>
                  <span className="font-hieroglyphs text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
                    {PASSWORD_DECOY_EXAMPLE}
                  </span>
                </p>
              </div>

              {/* Eroare rubin rafinat */}
              {errorMessage && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-[#c93b52]/30 bg-[#c93b52]/10 px-3.5 py-3 text-xs leading-relaxed text-[#7c1d2e] dark:border-[#d94660]/40 dark:bg-[#d94660]/12 dark:text-[#ffd6de]"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#c93b52] dark:text-[#f2748b]"
                    aria-hidden="true"
                  />
                  <span>{errorMessage}</span>
                </div>
              )}

              <MagneticButton
                type="submit"
                className="inline-flex h-12 min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#d4a94e] via-[#e8c574] to-[#c9a14a] px-5 py-3 text-sm font-bold text-[#0a1120] shadow-[0_14px_34px_-12px_rgba(232,197,116,0.45)] transition-shadow hover:shadow-[0_18px_40px_-10px_rgba(232,197,116,0.6)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8c574]"
              >
                <span>Autentificare</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </MagneticButton>
            </form>

            <p className="mt-6 border-t border-slate-900/10 pt-4 text-center text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
              Acces monitorizat pentru echipa {PLAN_META.echipa} · 90 de zile lucrătoare
            </p>
          </LevitationCard>
        </motion.div>
      </main>
    </div>
  );
}
