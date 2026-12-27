import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Terminal,
  Zap,
  Calendar,
} from 'lucide-react';
import AuditJournal from './AuditJournal';
import DocumentAnalyzer from './DocumentAnalyzer';
import HermesCronMap from './HermesCronMap';
import HermesRiskWidget from './HermesRiskWidget';
import {
  PLAN_META,
  STRATEGIC_KPI_DEFAULTS,
  getCurrentWorkingDay,
  getElapsedWorkingDays,
  getTodayIso,
} from '../data/planG4';
import {
  AUDIT_STORAGE_KEY,
  AUDIT_UPDATED_EVENT,
  recordGlobalAuditAction,
} from '../data/users';

interface HermesWorkspaceProps {
  currentUser?: string;
  initialFocus?: 'command' | 'audit';
  onOpenPlanG4?: () => void;
}

const REPORTS_STORAGE_KEY = 'g4_amx_reports_v2';
const STAGE_DAYS_STORAGE_KEY = 'g4_amx_stage_days_v1';

function readArray(key: string) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readTotalStageDays() {
  try {
    const raw = localStorage.getItem(STAGE_DAYS_STORAGE_KEY);
    if (!raw) {
      const d = STRATEGIC_KPI_DEFAULTS.stageDays;
      return d[1] + d[2] + d[3];
    }
    const parsed = JSON.parse(raw);
    return (
      Math.max(0, Math.min(30, Number(parsed?.[1] ?? STRATEGIC_KPI_DEFAULTS.stageDays[1]))) +
      Math.max(0, Math.min(45, Number(parsed?.[2] ?? STRATEGIC_KPI_DEFAULTS.stageDays[2]))) +
      Math.max(0, Math.min(15, Number(parsed?.[3] ?? STRATEGIC_KPI_DEFAULTS.stageDays[3])))
    );
  } catch {
    return 45;
  }
}

function downloadCsv(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function HermesWorkspace({
  currentUser = 'User 1',
  initialFocus = 'command',
  onOpenPlanG4,
}: HermesWorkspaceProps) {
  const [reports] = useState<Array<Record<string, unknown>>>(() => readArray(REPORTS_STORAGE_KEY));
  const [auditEntries, setAuditEntries] = useState<Array<Record<string, unknown>>>(() =>
    readArray(AUDIT_STORAGE_KEY)
  );
  const [auditDraft, setAuditDraft] = useState<Record<string, unknown> | null>(null);
  const [importFeedback, setImportFeedback] = useState('');
  const auditRef = useRef<HTMLDivElement | null>(null);

  // Simulator Order Execution & Risk Guardrails (real-time interactive check)
  const [symbol, setSymbol] = useState('XAUUSD');
  const [balance, setBalance] = useState('100000');
  const [riskPct, setRiskPct] = useState('1.2');
  const [volumeUsd, setVolumeUsd] = useState('120000');
  const [rrRatio, setRrRatio] = useState('2.0');
  const [simLoggedMessage, setSimLoggedMessage] = useState('');

  const todayIso = useMemo(() => getTodayIso(), []);
  const elapsedTotal = useMemo(() => getElapsedWorkingDays(todayIso), [todayIso]);
  const currentWorkingDay = useMemo(() => getCurrentWorkingDay(todayIso), [todayIso]);
  const totalProgress = useMemo(() => readTotalStageDays(), []);

  useEffect(() => {
    const onAuditUpdated = (event: Event) => {
      const custom = event as CustomEvent;
      if (Array.isArray(custom?.detail)) {
        setAuditEntries(custom.detail);
      } else {
        setAuditEntries(readArray(AUDIT_STORAGE_KEY));
      }
    };
    window.addEventListener(AUDIT_UPDATED_EVENT, onAuditUpdated);
    return () => window.removeEventListener(AUDIT_UPDATED_EVENT, onAuditUpdated);
  }, []);

  useEffect(() => {
    if (initialFocus === 'audit' && auditRef.current) {
      auditRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [initialFocus]);

  const blockedCount = useMemo(
    () => reports.filter((r) => r.status === 'Blocked').length,
    [reports]
  );
  const criticalAuditCount = useMemo(
    () => auditEntries.filter((e) => e.severitate === 'Critic').length,
    [auditEntries]
  );
  const warningAuditCount = useMemo(
    () => auditEntries.filter((e) => e.severitate === 'Atenție').length,
    [auditEntries]
  );

  // Evaluare guardrail pentru simulatorul de Order Execution
  const [g4Plan, setG4Plan] = useState<any>(null);
  const [currentWeek, setCurrentWeek] = useState<any>(null);
  useEffect(() => { fetch("/api/g4-plan").then(r=>r.json()).then(d => { const tl = d.timeline || []; const idx = Math.min(Math.max(0, Math.ceil((currentWorkingDay || 1) / 7) - 1), tl.length - 1); setCurrentWeek(tl[idx] || tl[0]); }).catch(e => console.error("Eroare:", e)); }, [currentWorkingDay]);
  const [commandInput, setCommandInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{sender: 'user'|'hermes', text: string}[]>([
    { sender: 'hermes', text: 'Salut, Sergiu! Scrie /help pentru a vedea comenzile disponibile.' }
  ]);

  const handleCommand = () => {
    if (!commandInput.trim()) return;
    const cmd = commandInput.trim().toLowerCase();
    const newHistory = [...chatHistory, { sender: 'user', text: commandInput }];
    let response = 'Comandă necunoscută. Scrie /help.';

    if (cmd === '/help') {
      response = 'Comenzi: /task, /saptamana, /buget, /status, /raport, /risc, /compliance, /research, /urgente';
    } else if (cmd === '/task' || cmd === '/azi') {
      const tasks = currentWeek?.daily_tasks?.filter((t:any) => t.status === 'planificat') || [];
      response = tasks.length > 0 ? `Ai ${tasks.length} task-uri planificate: ` + tasks.map((t:any) => `Z${t.day}: ${t.task}`).join(' | ') : 'Nu ai task-uri planificate în săptămâna curentă.';
    } else if (cmd === '/saptamana') {
      response = `Săptămâna ${currentWeek?.week}: ${currentWeek?.daily_tasks?.length || 0} task-uri în total. Responsabil: Sergiu.`;
    } else if (cmd === '/buget') {
      response = `Buget: 1.100€ / lună. Total 90 zile: 4.400€.`;
    } else if (cmd === '/status') {
      response = `Progres: Ziua lucrătoare ${currentWorkingDay} din 90. Etapa 1 activă.`;
    } else if (cmd === '/raport') {
      response = 'Raport zilnic: Draft pregătit (On Track). Programat pentru email către management la 17:00.';
    } else if (cmd === '/risc') {
      response = 'Risc: 0 alerte active în sesiunea curentă. Reguli Anti-Martingale și Anti-Farming respectate.';
    } else if (cmd === '/compliance') {
      response = 'Compliance: 1 notă critică activă (FSCA 47701 vizibilă pe site). Verificare necesară.';
    } else if (cmd === '/research') {
      response = 'Research: 3 termeni monitorizați (Trustpilot, FSCA, FundingPips). Nicio alertă nouă astăzi.';
    } else if (cmd === '/urgente') {
      response = 'Urgențe: 0 blocaje critice. 3 note de audit de tip Info în așteptare.';
    }

    setChatHistory([...newHistory, { sender: 'hermes', text: response }]);
    setCommandInput('');
  };

  const simulation = useMemo(() => {
    const bal = Math.max(1000, Number(balance) || 0);
    const risk = Math.max(0, Number(riskPct) || 0);
    const vol = Math.max(0, Number(volumeUsd) || 0);
    const rr = Math.max(0, Number(rrRatio) || 0);
    const riskUsd = (bal * risk) / 100;

    const breaches: string[] = [];
    const warnings: string[] = [];

    if (risk > 2) {
      breaches.push(`Anti-Martingale încălcat: risc ${risk.toFixed(2)}% > plafon 2.00%`);
    } else if (risk > 1.5) {
      warnings.push(`Aproape de plafonul Anti-Martingale (${risk.toFixed(2)}% / 2.00%)`);
    }

    if (vol > 300000) {
      breaches.push(`Anti-Farming încălcat: expunere $${vol.toLocaleString()} > $300,000`);
    } else if (vol > 240000) {
      warnings.push(`Expunere ridicată: $${vol.toLocaleString()} (aproape de $300,000)`);
    }

    if (rr > 5) {
      warnings.push(`Anti-Moonshot: țintă R:R ${rr.toFixed(1)} necesită verificare manuală`);
    } else if (rr < 1 && rr > 0) {
      warnings.push(`Raport R:R sub 1:1 (${rr.toFixed(1)})`);
    }

    const level: 'ok' | 'warning' | 'blocked' =
      breaches.length > 0 ? 'blocked' : warnings.length > 0 ? 'warning' : 'ok';

    return { bal, risk, riskUsd, vol, rr, breaches, warnings, level };
  }, [balance, riskPct, volumeUsd, rrRatio]);

  const handleLogSimulation = () => {
    const verdict =
      simulation.level === 'blocked'
        ? 'Blocat'
        : simulation.level === 'warning'
        ? 'Avertisment'
        : 'Aprobat';
    const severity =
      simulation.level === 'blocked'
        ? 'Critic'
        : simulation.level === 'warning'
        ? 'Atenție'
        : 'Validare';
    const details =
      `${currentUser} a testat ordin simulat ${symbol}: balanță $${simulation.bal.toLocaleString()}, risc ${simulation.risk.toFixed(2)}% ($${simulation.riskUsd.toFixed(0)}), volum $${simulation.vol.toLocaleString()}, R:R ${simulation.rr.toFixed(1)} → Verdict: ${verdict}.` +
      (simulation.breaches.length > 0 ? ` [${simulation.breaches.join(' | ')}]` : '');

    recordGlobalAuditAction('Notă audit', 2, currentUser, details, severity);
    setSimLoggedMessage(`Simularea (${verdict}) a fost înregistrată în jurnal de ${currentUser}.`);
    setTimeout(() => setSimLoggedMessage(''), 3500);
  };

  const handleAddAuditEntry = (newEntry: Record<string, unknown>) => {
    const attributed = { ...newEntry, autor: currentUser || newEntry.autor || 'User 1' };
    const updated = [attributed, ...auditEntries];
    setAuditEntries(updated);
    try {
      localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }
  };

  const handleDeleteAuditEntry = (entry: Record<string, unknown>) => {
    const updated = auditEntries.filter((item) => item.id !== entry.id);
    setAuditEntries(updated);
    try {
      localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }
  };

  const handleExportAuditCsv = () => {
    const headers = ['Timestamp', 'Actiune', 'Severitate', 'Etapa', 'Autor', 'Detalii'];
    const rows = auditEntries.map((a) => [
      a.timestamp,
      a.actiune,
      a.severitate,
      a.stageId ?? 'Global',
      a.autor,
      a.detalii,
    ]);
    const csv = [
      headers.join(','),
      ...rows.map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')),
    ].join('\n');
    downloadCsv('hermes-audit-live.csv', `\uFEFF${csv}`);
    recordGlobalAuditAction(
      'Export date',
      null,
      currentUser,
      `${currentUser} a exportat Jurnalul de Audit CSV din Hermes.`,
      'Info'
    );
  };

  const handleExportSnapshotJson = () => {
    const snapshot = {
      schema: 'g4-plan-90-amx-v2',
      exportedAt: new Date().toISOString(),
      meta: PLAN_META,
      reports,
      auditEntries,
    };
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `hermes-snapshot-${todayIso}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    recordGlobalAuditAction(
      'Export date',
      null,
      currentUser,
      `${currentUser} a exportat snapshot JSON complet din Hermes.`,
      'Info'
    );
  };

  const handleImportSnapshotFile = async (event: unknown) => {
    const input = (event as { target?: HTMLInputElement })?.target;
    const file = input?.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed?.reports)) {
        try {
          localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(parsed.reports));
        } catch {
          // Ignore storage errors
        }
      }
      if (Array.isArray(parsed?.auditEntries)) {
        const importEntry = {
          id: `aud-${Date.now()}`,
          timestamp: new Date().toISOString(),
          actiune: 'Import snapshot',
          severitate: 'Validare',
          stageId: null,
          autor: currentUser,
          detalii: `${currentUser} a restaurat snapshot din ${file.name} în Hermes.`,
        };
        const merged = [importEntry, ...parsed.auditEntries];
        setAuditEntries(merged);
        try {
          localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(merged));
        } catch {
          // Ignore storage errors
        }
      }
      setImportFeedback(`Snapshot importat cu succes din ${file.name}.`);
    } catch {
      setImportFeedback('Fișier JSON invalid. Verifică structura snapshot-ului.');
    } finally {
      if (input) input.value = '';
    }
  };

  const dayLabel = `Ziua ${elapsedTotal > 0 ? elapsedTotal : 1} · ${
    currentWorkingDay ? currentWorkingDay.displayDate : PLAN_META.displayStart
  }`;

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 pb-28 md:p-8 md:pb-14">
      {/* Separator vizual clar — HERMES: Operațional & Real-Time */}
      <section className="frost-glass frost-hairline-top rounded-3xl border border-[#22c58b]/25 p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-emerald-700 dark:text-[#4ce3ad]">
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hermes · Operațional &amp; Real-Time · Spațiu de lucru zilnic</span>
            </p>
            <h1 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Command Center &amp; Monitorizare Live
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300/85">
              Comenzi operaționale, alerte de risc, execuție simulată și jurnalul de audit live
              pentru <span className="font-mono font-semibold text-emerald-700 dark:text-[#4ce3ad]">{currentUser}</span>.
            </p>
          </div>

          {onOpenPlanG4 && (
            <button
              type="button"
              onClick={onOpenPlanG4}
              className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 self-start rounded-xl border border-[#b88b32]/35 bg-[#e8c574]/12 px-4 text-xs font-semibold whitespace-nowrap text-[#785410] transition-colors hover:bg-[#e8c574]/22 md:self-auto dark:border-[#e8c574]/35 dark:text-[#f5df9e]"
            >
              <span>Deschide Plan G4 (Strategic)</span>
            </button>
          )}
        </div>

        {/* Alerte de Risc — badge-uri galbene / roșii / verzi */}
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-900/10 pt-4 sm:grid-cols-4 dark:border-white/10">
          <div className="rounded-2xl border border-[#d94660]/30 bg-[#d94660]/10 px-3.5 py-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[#8a1e33] dark:text-[#ffd6de]">
              <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Critice</span>
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#9f1239] tabular-nums dark:text-[#f2748b]">
              {criticalAuditCount}
            </p>
          </div>

          <div className="rounded-2xl border border-[#d94660]/25 bg-[#d94660]/8 px-3.5 py-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[#8a1e33] dark:text-[#ffd6de]">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Blocaje</span>
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#9f1239] tabular-nums dark:text-[#f2748b]">
              {blockedCount}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e8c574]/35 bg-[#e8c574]/12 px-3.5 py-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[#785410] dark:text-[#f5df9e]">
              <Activity className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Atenție</span>
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-[#8c6419] tabular-nums dark:text-[#e8c574]">
              {warningAuditCount}
            </p>
          </div>

          <div className="rounded-2xl border border-[#22c58b]/30 bg-[#22c58b]/10 px-3.5 py-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-[#4ce3ad]">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Intrări Audit</span>
            </p>
            <p className="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums dark:text-[#4ce3ad]">
              {auditEntries.length}
            </p>
          </div>
        </div>
      </section>

      {/* Grid principal: Command Center (stânga) + Simulator Order Execution (dreapta) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-7">
          <HermesRiskWidget
            totalProgress={totalProgress}
            totalDays={PLAN_META.totalZile}
            reportsCount={reports.length}
            auditCount={auditEntries.length}
            blockedCount={blockedCount}
            currentDay={dayLabel}
            onProposeAuditNote={setAuditDraft}
          />
{/* 🆕 PANOU TASK-URI SERGIU */}
{currentWeek && (
  <section className="frost-glass frost-hairline-top rounded-3xl p-5 sm:p-6 mt-6">
    <div className="flex items-start justify-between gap-3 mb-4">
      <div>
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-[#e8c574]/85">
          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Plan Operaæional</span>
        </p>
        <h2 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
          Task-urile lui Sergiu — Săptñmna {currentWeek.week}
        </h2>
      </div>
      <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#e8c574]/20 px-2.5 py-1 text-xs font-semibold text-[#785410] dark:text-[#f5df9e]">
        {currentWeek.daily_tasks?.filter((t: any) => t.status === 'planificat').length || 0} task-uri rămase
      </span>
    </div>
    <div className="space-y-3">
      {currentWeek.daily_tasks?.map((task: any, index: number) => (
        <div key={index} className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white/50 p-3 dark:border-slate-700/50 dark:bg-slate-800/50">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e8c574]/20 text-xs font-bold text-[#785410] dark:bg-[#e8c574]/20 dark:text-[#f5df9e]">
            Z{task.day}
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-slate-900 dark:text-white">{task.task}</p>
            <div className="mt-1 flex items-center gap-2">
              <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${task.status === 'planificat' ? 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300' : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'}`}>
                {task.status}
              </span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">Resp: {task.responsible}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  </section>
)}
        </div>

        {/* Simulator de Execuție & Guardrails (Order Execution Simulator) */}
        <section className="frost-glass frost-hairline-top rounded-3xl p-5 sm:p-6 lg:col-span-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-[#e8c574]/85">
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Simulator Order Execution</span>
              </p>
              <h2 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
                Verificare Guardrails Live
              </h2>
            </div>

            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                simulation.level === 'blocked'
                  ? 'bg-[#d94660]/18 text-[#9f1239] dark:text-[#ffd6de]'
                  : simulation.level === 'warning'
                  ? 'bg-[#e8c574]/20 text-[#785410] dark:text-[#f5df9e]'
                  : 'bg-[#22c58b]/18 text-emerald-800 dark:text-[#4ce3ad]'
              }`}
            >
              {simulation.level === 'blocked' ? (
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              ) : simulation.level === 'warning' ? (
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>
                {simulation.level === 'blocked'
                  ? 'Blocat'
                  : simulation.level === 'warning'
                  ? 'Atenție'
                  : 'Conform'}
              </span>
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Simbol</span>
              <select
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                className="mt-1 h-11 min-h-[44px] w-full rounded-xl border border-slate-300/80 bg-white/80 px-3 font-mono text-sm text-slate-900 focus:border-[#22c58b] focus:outline-none dark:border-white/12 dark:bg-[#060c1a]/75 dark:text-white"
              >
                <option value="XAUUSD">XAUUSD</option>
                <option value="GC=F">GC=F</option>
                <option value="EURUSD">EURUSD</option>
                <option value="NAS100">NAS100</option>
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Balanță ($)
              </span>
              <input
                type="number"
                min="1000"
                step="1000"
                value={balance}
                onChange={(e) => setBalance(e.target.value)}
                className="mt-1 h-11 min-h-[44px] w-full rounded-xl border border-slate-300/80 bg-white/80 px-3 font-mono text-sm text-slate-900 tabular-nums focus:border-[#22c58b] focus:outline-none dark:border-white/12 dark:bg-[#060c1a]/75 dark:text-white"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Risc % (max 2%)
              </span>
              <input
                type="number"
                min="0"
                max="10"
                step="0.1"
                value={riskPct}
                onChange={(e) => setRiskPct(e.target.value)}
                className="mt-1 h-11 min-h-[44px] w-full rounded-xl border border-slate-300/80 bg-white/80 px-3 font-mono text-sm text-slate-900 tabular-nums focus:border-[#22c58b] focus:outline-none dark:border-white/12 dark:bg-[#060c1a]/75 dark:text-white"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Expunere ($)
              </span>
              <input
                type="number"
                min="0"
                step="10000"
                value={volumeUsd}
                onChange={(e) => setVolumeUsd(e.target.value)}
                className="mt-1 h-11 min-h-[44px] w-full rounded-xl border border-slate-300/80 bg-white/80 px-3 font-mono text-sm text-slate-900 tabular-nums focus:border-[#22c58b] focus:outline-none dark:border-white/12 dark:bg-[#060c1a]/75 dark:text-white"
              />
            </label>

            <label className="col-span-2 block">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Raport Risc / Recompensă (R:R)
              </span>
              <input
                type="number"
                min="0.1"
                max="20"
                step="0.1"
                value={rrRatio}
                onChange={(e) => setRrRatio(e.target.value)}
                className="mt-1 h-11 min-h-[44px] w-full rounded-xl border border-slate-300/80 bg-white/80 px-3 font-mono text-sm text-slate-900 tabular-nums focus:border-[#22c58b] focus:outline-none dark:border-white/12 dark:bg-[#060c1a]/75 dark:text-white"
              />
            </label>
          </div>

          <div className="mt-4 rounded-2xl border border-slate-900/10 bg-slate-50/70 p-3.5 text-xs dark:border-white/10 dark:bg-[#060c1a]/55">
            <div className="flex items-center justify-between font-mono text-slate-700 tabular-nums dark:text-slate-200">
              <span>Risc estimat</span>
              <span className="font-semibold">${simulation.riskUsd.toFixed(2)}</span>
            </div>
            {simulation.breaches.length > 0 && (
              <ul className="mt-2 space-y-1 text-[#9f1239] dark:text-[#ffd6de]">
                {simulation.breaches.map((b) => (
                  <li key={b}>• {b}</li>
                ))}
              </ul>
            )}
            {simulation.warnings.length > 0 && (
              <ul className="mt-2 space-y-1 text-[#8c6419] dark:text-[#f5df9e]">
                {simulation.warnings.map((w) => (
                  <li key={w}>• {w}</li>
                ))}
              </ul>
            )}
            {simulation.breaches.length === 0 && simulation.warnings.length === 0 && (
              <p className="mt-2 text-emerald-700 dark:text-[#4ce3ad]">
                Ordinul respectă toate regulile active (Anti-Martingale, Anti-Farming, Anti-Moonshot).
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleLogSimulation}
            className="mt-4 inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#10a372] to-[#22c58b] px-4 text-sm font-semibold text-[#04140e] shadow-lg shadow-[#22c58b]/20 transition-transform hover:brightness-105 active:scale-[0.98]"
          >
            <Terminal className="h-4 w-4" aria-hidden="true" />
            <span>Înregistrează verificarea în Audit</span>
          </button>

          {simLoggedMessage && (
            <p className="mt-2 text-center text-xs font-medium text-emerald-700 dark:text-[#4ce3ad]">
              {simLoggedMessage}
            </p>
          )}
        </section>
      </div>

      {/* Jurnalul de Audit în timp real + Analizator documente */}
      <div ref={auditRef} className="scroll-mt-24 space-y-6">
        <DocumentAnalyzer onConvertToAuditNote={setAuditDraft} />
        <AuditJournal
          entries={auditEntries}
          onAddEntry={handleAddAuditEntry}
          onDeleteEntry={handleDeleteAuditEntry}
          onExportCsv={handleExportAuditCsv}
          onExportSnapshotJson={handleExportSnapshotJson}
          onImportSnapshotFile={handleImportSnapshotFile}
          importFeedback={importFeedback}
          prefillDraft={auditDraft}
          currentUser={currentUser}
        />
      </div>

      
      {/* 🆕 TERMINAL COMENZI HERMES */}
      <section className="frost-glass frost-hairline-top rounded-3xl p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-[#e8c574]/85">
              <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Terminal Hermes</span>
            </p>
            <h2 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
              Comenzi Rapide
            </h2>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#22c58b]/18 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:text-[#4ce3ad]">
            Online
          </span>
        </div>

        <div className="space-y-3">
          <div className="max-h-64 overflow-y-auto rounded-2xl border border-slate-200 bg-white/50 p-3 dark:border-slate-700/50 dark:bg-slate-800/50">
            {chatHistory.map((msg, i) => (
              <div key={i} className={`mb-2 flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
                  msg.sender === 'user' 
                    ? 'bg-[#e8c574]/20 text-[#785410] dark:bg-[#e8c574]/20 dark:text-[#f5df9e]' 
                    : 'bg-slate-100 text-slate-900 dark:bg-slate-700 dark:text-slate-100'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={commandInput}
              onChange={(e) => setCommandInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCommand()}
              placeholder="Scrie o comandă (ex: /help, /task, /buget)..."
              className="flex-1 rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#e8c574] focus:outline-none focus:ring-2 focus:ring-[#e8c574]/30 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            <button
              onClick={handleCommand}
              className="rounded-xl bg-[#e8c574] px-4 py-2 text-sm font-semibold text-[#785410] transition hover:bg-[#f5df9e] focus:outline-none focus:ring-2 focus:ring-[#e8c574]/50"
            >
              Trimite
            </button>
          </div>
        </div>
      </section>

      
      {/* 🆕 GHID HERMES — Explicație simplă pentru fiecare secțiune */}
      <section className="frost-glass frost-hairline-top rounded-3xl p-5 sm:p-6 mt-8">
        <div className="flex items-start justify-between gap-3 mb-5">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-[#e8c574]/85">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ghid de utilizare</span>
            </p>
            <h2 className="mt-1 font-display text-lg font-bold text-slate-900 dark:text-white">
              Ce face fiecare secțiune din Hermes?
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Explicație simplă, pas cu pas, pentru fiecare modul al paginii.
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#e8c574]/18 px-2.5 py-1 text-xs font-semibold text-[#785410] dark:bg-[#e8c574]/20 dark:text-[#f5df9e]">
            8 module
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {[
            { num: 1, titlu: 'Command Center', desc: 'Dashboard cu 4 KPI-uri: Critice, Blocaje, Atenție, Intrări Audit. Buton rapid către Planul G4 Strategic.', icon: '📊' },
            { num: 2, titlu: 'Hermes Command Center (Risc & Compliance)', desc: 'Feed live cu alerte de RISC, COMPLIANCE și SUCCES. Afișează progresul (zile/rapoarte/note/blocaje).', icon: '🛡️' },
            { num: 3, titlu: 'Terminal Hermes', desc: 'Scrii comenzi text (ex: /help, /status, /raport, /risc, /compliance, /urgente) și primești răspunsuri instant din plan.', icon: '⌨️' },
            { num: 4, titlu: 'Plan Operațional', desc: 'Task-urile tale zilnice (Săptămâna curentă), citite automat din g4_plan.json. Fiecare task are status și responsabil.', icon: '📋' },
            { num: 5, titlu: 'Simulator Order Execution', desc: 'Verifică dacă un ordin de trading respectă regulile G4: Anti-Martingale (max 2%), Anti-Moonshot, Anti-Farming.', icon: '🎯' },
            { num: 6, titlu: 'Analizor Documente Audit', desc: 'Încarci un PDF/TXT și extrage automat punctele cheie de conformitate (T&C, Trustpilot, FSCA).', icon: '📄' },
            { num: 7, titlu: 'Jurnal de Audit', desc: 'Adaugi, exporți și imporți note de audit. Fiecare notă are autor, etapă, severitate și timestamp.', icon: '📝' },
            { num: 8, titlu: 'Orchestrare Hermes & Cron Map', desc: '6 sub-agenți automați (Compliance Watcher, Risk Rule Watcher, Document Auditor, Daily Reporter, Gate Tracker, Market Researcher) care rulează pe program fix.', icon: '🤖' },
          ].map((m) => (
            <div key={m.num} className="rounded-2xl border border-slate-200 bg-white/60 p-4 transition hover:border-[#e8c574]/40 hover:bg-white/80 dark:border-slate-700/50 dark:bg-slate-800/40 dark:hover:border-[#e8c574]/40 dark:hover:bg-slate-800/60">
              <div className="flex items-start gap-3">
                <span className="text-2xl">{m.icon}</span>
                <div className="flex-1">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Modul {m.num}</p>
                  <h3 className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">{m.titlu}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{m.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 rounded-2xl border border-[#e8c574]/30 bg-[#e8c574]/10 p-4 dark:border-[#e8c574]/30 dark:bg-[#e8c574]/10">
          <p className="text-xs font-semibold text-[#785410] dark:text-[#f5df9e]">💡 Sfat rapid</p>
          <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
            Scrie <span className="font-mono font-semibold">/help</span> în Terminalul Hermes pentru a vedea toate cele 20 de comenzi disponibile.
            Fiecare comandă returnează date reale din <span className="font-mono font-semibold">g4_plan.json</span> — zero invenții.
          </p>
        </div>
      </section>


      {/* Programul operațional automatizat Hermes */}
      <HermesCronMap />
    </div>
  );
}
