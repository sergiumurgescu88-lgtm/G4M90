import { useEffect, useMemo, useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Clock,
  RefreshCw,
  ShieldAlert,
  Target,
  TrendingUp,
  Wallet,
  XCircle,
  Copy,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ComplianceMatrix90 } from './ComplianceMatrix90';
import { getTodayIso, type UnifiedDailyReport } from '../data/planG4';

type UrgencyStatus = 'critical' | 'high' | 'medium';
type DecisionStatus = 'pending' | 'approved' | 'rejected';

interface PlanMeta {
  title: string;
  source?: string;
  periodLabel?: string;
  startDate: string;
  endDate: string;
  workingDays: number;
  excludedHolidaysCount?: number;
  holidays: string[];
  holidayLabels?: string[];
}

interface PlanOverview {
  startingPoint: {
    trustpilot: {
      deletedReviews: string;
      cause: string;
    };
    wikifx: {
      g4Markets: {
        score: number;
        maxScore: number;
      };
      g4Trade: {
        score: number;
        maxScore: number;
        regulationScore: string;
      };
    };
  };
  technicalFoundation: {
    dashboard: string;
    tabsCount: number;
    highlightedTabs: string[];
    dataSources: string[];
  };
  budget: {
    monthly: {
      label: string;
      minUsd: number;
      maxUsd: number;
      items: Array<{ name: string; estimate: string }>;
    };
    oneTime: {
      name: string;
      label: string;
      minUsd: number;
      maxUsd: number;
      requiresSeparateApproval: boolean;
      note: string;
    };
  };
}

interface UrgencyPhase {
  phase: number;
  name: string;
  days: string;
  description: string;
  actions: string[];
}

interface UrgencySolution {
  name: string;
  description: string;
  math?: string;
  impact?: string;
}

interface TcGapItem {
  id: number;
  ruleKey: string;
  gap: string;
  risk: string;
  solution: string;
  enforcement: string;
  hermesCheck: string;
}

interface AdditionalClauseItem {
  id: string;
  ruleKey: string;
  name: string;
  rule: string;
  hermesParameter?: Record<string, string | number | boolean>;
}

interface ImplementationPhaseItem {
  phase: number;
  window: string;
  title: string;
  cost: string;
}

interface UrgencyItem {
  id: number;
  title: string;
  status: UrgencyStatus;
  description?: string;
  actions?: string[];
  deadline?: string;
  responsible?: string;
  tcGaps?: TcGapItem[];
  additionalClauses?: AdditionalClauseItem[];
  implementationPhases?: ImplementationPhaseItem[];
  phases?: UrgencyPhase[];
  targets?: Record<string, string>;
  solutions?: UrgencySolution[];
}

interface WikiFxSolution {
  name: string;
  category: string;
  currentScore?: number;
  targetScore?: number;
  actions: string[];
}

interface WikiFxData {
  currentScore: number;
  targetScore: number;
  solutions: WikiFxSolution[];
}

interface TimelineItem {
  week: string;
  actions: string[];
  responsible: string;
}

interface BudgetData {
  monthly: {
    trustpilot: number;
    email: number;
    ai: number;
    total: number;
  };
  oneTime: {
    riskFlags: string;
    legal: string;
  };
}


interface MarketingBrandArch { role: string; domain: string; seo_focus: string[]; schema_type: string; responsibilities: string[]; }
interface MarketingEntityPlan {
  brand_architecture: { decision_date: string; approved_by: string; structure: { G4Markets: MarketingBrandArch; G4Trade: MarketingBrandArch }; rationale: string; };
  entity_repair_30_days: { phase: string; duration: string; budget_usd: number; goal: string; weeks: Array<{ week: number; focus: string; days: Array<{day: number; action: string; responsible: string; status: string}> }>; kpis_exit: string[]; };
  content_calendar_90_days: { tool: string; principle: string; frequency: string; months: Array<{ month: number; theme: string; weeks: Array<{week: string; topic: string; clips: any[]}> }> };
  channel_strategy: { channels: Array<{name: string; handle: string; role: string; format: string; frequency: string; posting_time: string}>; blotato_workflow: Record<string, string>; };
  kpis: { monthly: Array<{month: number; metric: string; target: string | number}> };
}


interface TCVulnerability {
  id: number;
  name: string;
  status_g4: string;
  industry_standard: string;
  impact: string;
  proposed_clause: string;
}
interface TCFlag {
  id: number;
  name: string;
  description: string;
  correlation: string;
}
interface TCPhase {
  duration: string;
  cost: string;
  impact: string;
  action: string;
}
interface TCMemorandum {
  metadata: { author: string; role: string; date: string; classification: string; };
  executive_summary: string;
  vulnerabilities: TCVulnerability[];
  technical_flags: TCFlag[];
  strategic_alignment: { smb_capital: string; jeff_holden: string; industry_data: string; };
  implementation_roadmap: { phase_1: TCPhase; phase_2: TCPhase; phase_3: TCPhase; };
}


interface AuditLag {
  id: number; name: string; priority: string; impact: string; solution: string; status: string; alert?: boolean;
}
interface AuditDepartment {
  name: string; icon: string; color: string; critical: number; major: number; minor: number; lags: AuditLag[];
}
interface DeepResearchAudit {
  metadata: { date: string; method: string; sources: string[]; };
  summary: { total_lags: number; critical: number; major: number; minor: number; top_priority: string; };
  departments: AuditDepartment[];
}


interface CompetitorCriterion {
  name: string;
  FTMO: string;
  FundingPips: string;
  The5ers: string;
  G4: string;
}
interface CompetitorGap {
  id: number;
  name: string;
  impact: string;
  solution: string;
  priority: string;
}
interface TrendingHook {
  id: number;
  hook: string;
  engagement: string;
  trend: string;
  example: string;
}
interface ClipIdea {
  id: number;
  hook: string;
  type: string;
}
interface SEOKeyword {
  keyword: string;
  volume: string;
  competition: string;
  opportunity: string;
}
interface QuickWin {
  id: number;
  action: string;
  effort: string;
  impact: string;
  cost: string;
  problem_solved: string;
  daily_actions: string[];
}
interface CompetitorSocialResearch {
  metadata: { date: string; method: string; sources: string[]; };
  competitor_comparison: { title: string; criteria: CompetitorCriterion[]; };
  top_10_gaps: { title: string; gaps: CompetitorGap[]; };
  social_media_insights: {
    title: string;
    trending_hooks: TrendingHook[];
    top_30_clip_ideas: {
      categoria_1_pierderi_virale: ClipIdea[];
      categoria_2_cum_am_trecut: ClipIdea[];
      categoria_3_de_ce_g4_e_diferit: ClipIdea[];
      categoria_4_dezbateri: ClipIdea[];
      categoria_5_educatie_rapida: ClipIdea[];
      categoria_6_payout_proof: ClipIdea[];
    };
  };
  seo_keywords: { title: string; keywords: SEOKeyword[]; };
  quick_wins: { title: string; wins: QuickWin[]; };
  strategic_conclusion: {
    title: string;
    cannot_compete_on: string[];
    can_compete_on: Array<{area: string; detail: string}>;
  };
}

interface DecisionItem {
  id: number;
  decision: string;
  who: string;
  deadline: string;
  status: DecisionStatus;
}

interface TrustpilotStrategy {
  benchmarks: Array<{ brand: string; rating: number; reviews: string }>;
  targets: Array<{ horizon: string; reviews: string; rating: string }>;
  invitationRules: {
    allowedTriggers: Array<{ key: string; description: string }>;
    neutralText: string;
    incentivesAllowed: boolean;
    incentivesPolicy: string;
    requireNeutralTone: boolean;
  };
}

interface WikiFxStrategy {
  currentBreakdown: {
    reglementare: number;
    controlRisc: number;
    software: number;
    business: string;
    reputatie: number;
  };
  targetScore: string;
  actionPlan: Array<{
    step: number;
    action: string;
    softwareHighlights?: string[];
    incentivesAllowed?: boolean;
    maxResponseHours?: number;
  }>;
}

interface RiskMitigationItem {
  id: number;
  risk: string;
  probability: 'Mare' | 'Medie' | 'Mică' | string;
  mitigation: string;
}

interface PostMeetingActions {
  source: string;
  status: string;
  sergiu: string[];
  ionut_echipa_g4: string[];
}

interface G4PlanData {
  meta: PlanMeta;
  overview?: PlanOverview;
  urgencies: UrgencyItem[];
  wikifx: WikiFxData;
  trustpilot_strategy?: TrustpilotStrategy;
  wikifx_strategy?: WikiFxStrategy;
  timeline: TimelineItem[];
  timeline_90_days?: TimelineItem[];
  risk_mitigation?: RiskMitigationItem[];
  action_items_post_meeting?: PostMeetingActions;
  budget: BudgetData;
  decisions: DecisionItem[];
  tc_audit_memorandum?: TCMemorandum;
  deep_research_audit?: DeepResearchAudit;
  competitor_social_research?: CompetitorSocialResearch;
  marketing_entity_plan?: MarketingEntityPlan;
}

interface G4PlanDashboardProps {
  externalIsDark?: boolean;
  currentUser?: string;
  onOpenAdmin?: () => void;
  onOpenHermes?: () => void;
}

const FADE_TRANSITION = {
  duration: 0.3,
  ease: [0.16, 1, 0.3, 1] as const,
};

function formatDateRo(iso: string): string {
  if (!iso || !iso.includes('-')) return iso;
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}`;
}

function parseWeekRange(weekLabel: string): { start: number; end: number } {
  const parts = weekLabel.split('-').map((p) => Number(p.trim()));
  if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
    return { start: parts[0], end: parts[1] };
  }
  const single = Number(weekLabel.trim());
  return { start: Number.isNaN(single) ? 1 : single, end: Number.isNaN(single) ? 1 : single };
}

function computeCalendarWeekProgress(startDateIso: string, weekLabel: string): number {
  const start = new Date(`${startDateIso}T00:00:00Z`).getTime();
  if (Number.isNaN(start)) return 0;
  const now = Date.now();
  const elapsedWeeks = (now - start) / (7 * 24 * 60 * 60 * 1000);
  const { start: wStart, end: wEnd } = parseWeekRange(weekLabel);
  const rangeStart = wStart - 1;
  const rangeEnd = wEnd;
  if (elapsedWeeks <= rangeStart) return 0;
  if (elapsedWeeks >= rangeEnd) return 100;
  return Math.round(((elapsedWeeks - rangeStart) / (rangeEnd - rangeStart)) * 100);
}

function getUrgencyStyles(status: UrgencyStatus) {
  switch (status) {
    case 'critical':
      return {
        card: 'bg-red-100 border-red-500 text-red-950 dark:bg-red-950/45 dark:border-red-500/80 dark:text-red-100',
        divider: 'border-red-300/80 dark:border-red-500/30',
        panel: 'bg-white/75 border-red-200 dark:bg-slate-950/60 dark:border-red-500/30',
        labelText: 'text-red-800 dark:text-red-300',
        subText: 'text-red-900/80 dark:text-red-200/85',
        icon: AlertTriangle,
        label: 'Critic',
      };
    case 'high':
      return {
        card: 'bg-yellow-100 border-yellow-500 text-yellow-950 dark:bg-amber-950/40 dark:border-amber-500/80 dark:text-amber-100',
        divider: 'border-yellow-300/80 dark:border-amber-500/30',
        panel: 'bg-white/75 border-yellow-200 dark:bg-slate-950/60 dark:border-amber-500/30',
        labelText: 'text-yellow-900 dark:text-amber-300',
        subText: 'text-yellow-950/80 dark:text-amber-200/85',
        icon: ShieldAlert,
        label: 'Prioritate ridicată',
      };
    default:
      return {
        card: 'bg-blue-100 border-blue-500 text-blue-950 dark:bg-blue-950/45 dark:border-blue-500/80 dark:text-blue-100',
        divider: 'border-blue-300/80 dark:border-blue-500/30',
        panel: 'bg-white/75 border-blue-200 dark:bg-slate-950/60 dark:border-blue-500/30',
        labelText: 'text-blue-900 dark:text-blue-300',
        subText: 'text-blue-950/80 dark:text-blue-200/85',
        icon: Clock,
        label: 'Mediu',
      };
  }
}

function getDecisionStatusMeta(status: DecisionStatus) {
  switch (status) {
    case 'approved':
      return {
        label: 'Aprobat',
        className:
          'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
        Icon: CheckCircle,
      };
    case 'rejected':
      return {
        label: 'Respins',
        className: 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300',
        Icon: XCircle,
      };
    default:
      return {
        label: 'În așteptare',
        className: 'bg-yellow-100 text-yellow-800 dark:bg-amber-500/20 dark:text-amber-300',
        Icon: Clock,
      };
  }
}

const TARGET_KEY_LABELS: Record<string, string> = {
  '30days': '30 zile',
  '90days': '90 zile',
  '6months': '6 luni',
};

export default function G4PlanDashboard({
  externalIsDark,
  currentUser = 'User 1',
  onOpenAdmin,
  onOpenHermes,
}: G4PlanDashboardProps) {
  const [plan, setPlan] = useState<G4PlanData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedUrgencies, setExpandedUrgencies] = useState<Record<number, boolean>>({
    1: true,
  });

  const [expandedVuln, setExpandedVuln] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [expandedDept, setExpandedDept] = useState<number | null>(null);

  const [expandedGap, setExpandedGap] = useState<number | null>(null);
  const [expandedClipCategory, setExpandedClipCategory] = useState<string | null>(null);
  const [expandedQuickWin, setExpandedQuickWin] = useState<number | null>(null);

  const copyClause = (id: number, text: string) => {
    navigator.clipboard.writeText(text).then(() => { setCopiedId(id); setTimeout(() => setCopiedId(null), 2000); });
  };

  const [strategicReports] = useState<UnifiedDailyReport[]>(() => {
    try {
      const raw = localStorage.getItem('g4_amx_reports_v2');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const todayIso = useMemo(() => getTodayIso(), []);

  const isDark =
    typeof externalIsDark === 'boolean'
      ? externalIsDark
      : typeof document !== 'undefined' && document.documentElement.classList.contains('dark');

  const fetchPlan = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/g4-plan', { cache: 'no-cache' });
      if (!response.ok) {
        let detail = `HTTP ${response.status}`;
        try {
          const errJson = await response.json();
          if (errJson?.error) detail = String(errJson.error);
        } catch {
          // Keep HTTP status fallback
        }
        throw new Error(detail);
      }
      const data: G4PlanData = await response.json();
      setPlan(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Eroare necunoscută la încărcarea planului.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlan();
  }, []);

  const toggleUrgency = (id: number) => {
    setExpandedUrgencies((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const effectiveDecisions = useMemo(() => {
    if (!plan) return [];
    return plan.decisions;
  }, [plan]);

  const decisionCounts = useMemo(() => {
    return effectiveDecisions.reduce(
      (acc, d) => {
        acc[d.status] += 1;
        return acc;
      },
      { pending: 0, approved: 0, rejected: 0 }
    );
  }, [effectiveDecisions]);

  const wikiFxOverallData = useMemo(() => {
    if (!plan) return [];
    return [
      { name: 'Scor curent', scor: plan.wikifx.currentScore, fill: isDark ? '#d94660' : '#be123c' },
      { name: 'Scor țintă', scor: plan.wikifx.targetScore, fill: isDark ? '#22c58b' : '#10a372' },
    ];
  }, [plan, isDark]);

  const wikiFxCategoriesData = useMemo(() => {
    if (!plan) return [];
    return plan.wikifx.solutions
      .filter((s) => typeof s.currentScore === 'number' && typeof s.targetScore === 'number')
      .map((s) => ({
        categorie: s.category,
        Curent: s.currentScore ?? 0,
        Țintă: s.targetScore ?? 0,
      }));
  }, [plan]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl p-4 md:p-8" aria-busy="true">
        <div className="animate-pulse space-y-6">
          <div className="h-9 w-72 rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="h-24 rounded-2xl bg-slate-200/80 dark:bg-slate-800/70" />
            ))}
          </div>
          <div className="h-64 rounded-2xl bg-slate-200/80 dark:bg-slate-800/70" />
          <div className="h-56 rounded-2xl bg-slate-200/80 dark:bg-slate-800/70" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl p-4 md:p-8">
        <div
          role="alert"
          className="rounded-2xl border border-red-300 bg-red-50 p-6 text-red-900 dark:border-red-500/40 dark:bg-red-950/40 dark:text-red-100"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
            <div className="space-y-3">
              <div>
                <h2 className="font-display text-lg font-bold">Eroare la încărcarea planului G4</h2>
                <p className="mt-1 text-sm text-red-800 dark:text-red-200">{error}</p>
              </div>
              <button
                type="button"
                onClick={fetchPlan}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl bg-red-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-800 dark:bg-red-600 dark:hover:bg-red-500"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Reîncearcă</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="mx-auto max-w-3xl p-4 md:p-8">
        <p className="text-sm text-slate-600 dark:text-slate-400">Planul nu a fost găsit.</p>
      </div>
    );
  }

  const wikiFxGap = (plan.wikifx.targetScore - plan.wikifx.currentScore).toFixed(2);
  const wikiFxProgressPct = Math.min(
    100,
    Math.round((plan.wikifx.currentScore / plan.wikifx.targetScore) * 100)
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto max-w-7xl space-y-10 p-4 pb-28 md:p-8 md:pb-14">
        {/* a) OVERVIEW (Meta + Buget + Timeline vizual) */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={FADE_TRANSITION}
          className="space-y-6"
        >
          <div className="frost-glass-gold frost-hairline-top rounded-3xl p-5 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold tracking-wide text-[#8c6419] dark:text-[#e8c574]">
                  Plan G4 · Strategic &amp; Administrativ · Mod Read-Only (Observator)
                </p>
                <h1 className="text-champagne-gradient mt-1.5 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                  {plan.meta.title}
                </h1>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300/80">
                  Timeline 90 zile, matrice de conformitate, buget, strategie Trustpilot/WikiFX,
                  decizii și riscuri. Conectat ca{' '}
                  <span className="font-mono font-semibold">{currentUser}</span> — modificările se
                  fac exclusiv prin Admin Panel (JWT).
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {onOpenAdmin && (
                  <button
                    type="button"
                    onClick={onOpenAdmin}
                    className="inline-flex h-11 min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#d4a94e] via-[#e8c574] to-[#c9a14a] px-4 text-xs font-bold text-[#0a1120] shadow-md shadow-[#e8c574]/25 transition-transform active:scale-95"
                  >
                    <span>Admin Panel (JWT)</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={fetchPlan}
                  className="frost-glass inline-flex h-11 min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold text-slate-800 transition-all hover:border-[#b88b32]/45 active:scale-95 dark:text-[#f5df9e] dark:hover:border-[#e8c574]/50"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reîmprospătează</span>
                </button>
              </div>
            </div>
          </div>

          {/* KPI Summary Row — Anti-Gravitational Floating Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="frost-glass frost-hairline-top animate-float-slow gpu-layer rounded-3xl p-5">
              <div className="flex items-center justify-between text-slate-500 dark:text-[#e8c574]/75">
                <p className="text-xs font-medium">Perioadă</p>
                <Calendar className="h-4 w-4" aria-hidden="true" />
              </div>
              <p className="mt-2 font-mono text-base font-semibold tracking-tight text-slate-900 tabular-nums dark:text-[#f8ecc7]">
                {formatDateRo(plan.meta.startDate)} – {formatDateRo(plan.meta.endDate)}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {plan.meta.holidays.length} sărbători legale excluse
              </p>
            </div>

            <div className="frost-glass frost-hairline-top animate-float-delayed gpu-layer rounded-3xl p-5">
              <div className="flex items-center justify-between text-slate-500 dark:text-[#4ce3ad]/80">
                <p className="text-xs font-medium">Zile lucrătoare</p>
                <Clock className="h-4 w-4" aria-hidden="true" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-emerald-700 tabular-nums dark:text-[#4ce3ad]">
                {plan.meta.workingDays}
              </p>
              <p className="mt-1 font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                {plan.meta.holidays.map((h) => formatDateRo(h).slice(0, 5)).join(', ')}
              </p>
            </div>

            <div className="frost-glass-gold frost-hairline-top animate-float-slow gpu-layer rounded-3xl p-5">
              <div className="flex items-center justify-between text-slate-500 dark:text-[#e8c574]/85">
                <p className="text-xs font-medium">Buget lunar</p>
                <Wallet className="h-4 w-4" aria-hidden="true" />
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tracking-tight text-[#8c6419] tabular-nums dark:text-[#f8ecc7]">
                {plan.overview?.budget.monthly.label ?? `$${plan.budget.monthly.total}`}
              </p>
              <p className="mt-1 font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-300/80">
                {plan.overview
                  ? plan.overview.budget.monthly.items.map((i) => `${i.name} ${i.estimate}`).join(' · ')
                  : `TP $${plan.budget.monthly.trustpilot} · Email $${plan.budget.monthly.email} · AI $${plan.budget.monthly.ai}`}
              </p>
            </div>

            <div className="frost-glass frost-hairline-top animate-float-delayed gpu-layer rounded-3xl p-5">
              <div className="flex items-center justify-between text-slate-500 dark:text-[#9fd6ff]/80">
                <p className="text-xs font-medium">Costuri unice</p>
                <Target className="h-4 w-4" aria-hidden="true" />
              </div>
              <p className="mt-2 font-mono text-lg font-semibold tracking-tight text-slate-900 tabular-nums dark:text-[#cfeaff]">
                {plan.overview?.budget.oneTime.label ?? `$${plan.budget.oneTime.riskFlags}`}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {plan.overview
                  ? `${plan.overview.budget.oneTime.name} · ${plan.overview.budget.oneTime.note}`
                  : `Risk flags · Legal: ${plan.budget.oneTime.legal}`}
              </p>
            </div>
          </div>

          {/* Starting Point + Technical Foundation (from G4 Markets presentation) */}
          {plan.overview && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="frost-glass frost-hairline-top rounded-3xl p-6">
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-[#f8ecc7]">
                  Situația de start
                </h2>
                <div className="mt-4 space-y-4">
                  <div className="rounded-2xl border border-[#d94660]/30 bg-[#d94660]/10 p-4 dark:border-[#d94660]/35 dark:bg-[#d94660]/12">
                    <p className="text-xs font-semibold text-[#8a1e33] dark:text-[#ffd6de]">
                      Trustpilot · {plan.overview.startingPoint.trustpilot.deletedReviews} review-uri șterse
                    </p>
                    <p className="mt-0.5 text-xs text-red-800/90 dark:text-red-200/80">
                      Cauză: {plan.overview.startingPoint.trustpilot.cause}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          WikiFX G4 Markets
                        </span>
                        <span className="font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                          {plan.overview.startingPoint.wikifx.g4Markets.score} /{' '}
                          {plan.overview.startingPoint.wikifx.g4Markets.maxScore}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className="h-full origin-left rounded-full bg-red-500"
                          style={{
                            transform: `scaleX(${
                              plan.overview.startingPoint.wikifx.g4Markets.score /
                              plan.overview.startingPoint.wikifx.g4Markets.maxScore
                            })`,
                          }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          WikiFX G4Trade (Reglementare:{' '}
                          {plan.overview.startingPoint.wikifx.g4Trade.regulationScore})
                        </span>
                        <span className="font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                          {plan.overview.startingPoint.wikifx.g4Trade.score} /{' '}
                          {plan.overview.startingPoint.wikifx.g4Trade.maxScore}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className="h-full origin-left rounded-full bg-rose-600"
                          style={{
                            transform: `scaleX(${
                              plan.overview.startingPoint.wikifx.g4Trade.score /
                              plan.overview.startingPoint.wikifx.g4Trade.maxScore
                            })`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="frost-glass frost-hairline-top rounded-3xl p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-[#f8ecc7]">
                    Bază tehnică existentă
                  </h2>
                  <span className="font-mono text-xs font-medium text-[#8c6419] dark:text-[#e8c574]">
                    {plan.overview.technicalFoundation.dashboard}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  Dashboard cu{' '}
                  <span className="font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                    {plan.overview.technicalFoundation.tabsCount} tab-uri
                  </span>{' '}
                  active deja în producție.
                </p>

                <div className="mt-3 text-xs text-slate-700 dark:text-slate-300">
                  <p className="mb-1.5 font-semibold text-slate-500 dark:text-slate-400">
                    Tab-uri cheie
                  </p>
                  <p className="leading-relaxed">
                    {plan.overview.technicalFoundation.highlightedTabs.join(' · ')}
                  </p>
                </div>

                <div className="mt-4 border-t border-slate-200/80 pt-3 text-xs dark:border-slate-800">
                  <p className="mb-1 font-semibold text-slate-500 dark:text-slate-400">
                    Surse de date integrate
                  </p>
                  <p className="font-mono text-slate-800 dark:text-slate-200">
                    {plan.overview.technicalFoundation.dataSources.join(' · ')}
                  </p>
                </div>
              </div>
            </div>
          )}

          
          {/* 🆕 ECHIPA OPERAȚIONALĂ */}
          {plan.overview?.team && (
            <div className="frost-glass rounded-3xl p-6">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-[#f8ecc7]">
                👥 Echipa Operațională
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">Operațional</p>
                  <p className="mt-1 text-sm text-slate-900 dark:text-white">{plan.overview.team.operational}</p>
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mt-3">Owner</p>
                  <p className="mt-1 text-sm text-slate-900 dark:text-white">{plan.overview.team.owner}</p>
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 mt-3">Responsabilități</p>
                  <ul className="mt-1 space-y-1">
                    {plan.overview.team.responsibilities.map((r, i) => (
                      <li key={i} className="text-xs text-slate-700 dark:text-slate-300">• {r}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">PropAccount furnizează</p>
                  <ul className="mt-1 space-y-1">
                    {plan.overview.team.propaccount_provides.map((p, i) => (
                      <li key={i} className="text-xs text-slate-700 dark:text-slate-300">• {p}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* 🆕 PROPACCOUNT INTEGRATION */}
          {plan.overview?.propaccount_integration && (
            <div className="frost-glass rounded-3xl p-6">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-[#f8ecc7]">
                🤝 PropAccount Integration (Franciză White-Label)
              </h2>
              <div className="mt-3 flex flex-wrap gap-3 text-xs">
                <span className="rounded-lg bg-slate-100 px-3 py-1.5 dark:bg-slate-800">
                  <span className="font-semibold text-slate-600 dark:text-slate-400">Model:</span>{' '}
                  <span className="text-slate-900 dark:text-white">{plan.overview.propaccount_integration.model}</span>
                </span>
                <span className="rounded-lg bg-slate-100 px-3 py-1.5 dark:bg-slate-800">
                  <span className="font-semibold text-slate-600 dark:text-slate-400">Provider:</span>{' '}
                  <span className="text-slate-900 dark:text-white">{plan.overview.propaccount_integration.provider}</span>
                </span>
                <span className="rounded-lg bg-slate-100 px-3 py-1.5 dark:bg-slate-800">
                  <span className="font-semibold text-slate-600 dark:text-slate-400">Setup:</span>{' '}
                  <span className="text-slate-900 dark:text-white">{plan.overview.propaccount_integration.setup_fee}</span>
                </span>
                <span className="rounded-lg bg-slate-100 px-3 py-1.5 dark:bg-slate-800">
                  <span className="font-semibold text-slate-600 dark:text-slate-400">Revenue share:</span>{' '}
                  <span className="text-slate-900 dark:text-white">{plan.overview.propaccount_integration.revenue_share}</span>
                </span>
              </div>
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Ce furnizează PropAccount</p>
                  <ul className="mt-1 space-y-1">
                    {plan.overview.propaccount_integration.what_they_provide.map((p, i) => (
                      <li key={i} className="text-xs text-slate-700 dark:text-slate-300">• {p}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">Ce facem noi (Sergiu & Adi)</p>
                  <ul className="mt-1 space-y-1">
                    {plan.overview.propaccount_integration.what_we_do.map((w, i) => (
                      <li key={i} className="text-xs text-slate-700 dark:text-slate-300">• {w}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Visual Timeline with Progress Bars per Week */}
          <div className="frost-glass frost-hairline-top rounded-3xl p-5 md:p-6">
            <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                Timeline vizual (13 săptămâni)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Glisează orizontal pe mobil · Progres calculat calendaristic (Read-Only pentru Observator).
              </p>
            </div>

            <div className="-mx-2 flex snap-x snap-mandatory gap-3 overflow-x-auto px-2 pb-2 md:mx-0 md:flex-col md:gap-4 md:overflow-visible md:px-0 md:pb-0">
              {plan.timeline.map((item) => {
                const calendarPct = computeCalendarWeekProgress(plan.meta.startDate, item.week);
                const isCalendarDone = calendarPct >= 100;
                const progressPct = calendarPct;

                return (
                  <div
                    key={item.week}
                    className="w-[82vw] max-w-[330px] shrink-0 snap-start rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 transition-colors md:w-full md:max-w-none md:shrink dark:border-slate-800 dark:bg-slate-950/50"
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3">
                        <span
                          aria-label={
                            isCalendarDone
                              ? `Săptămâna ${item.week} încheiată calendaristic`
                              : calendarPct > 0
                              ? `Săptămâna ${item.week} în desfășurare`
                              : `Săptămâna ${item.week} programată`
                          }
                          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                            isCalendarDone
                              ? 'border-emerald-600/40 bg-emerald-500/15 text-emerald-700 dark:border-emerald-500/40 dark:text-emerald-400'
                              : calendarPct > 0
                              ? 'border-[#b88b32]/40 bg-[#e8c574]/15 text-[#8c6419] dark:border-[#e8c574]/40 dark:text-[#e8c574]'
                              : 'border-slate-300/70 bg-white/60 text-slate-400 dark:border-slate-700 dark:bg-slate-900/60'
                          }`}
                        >
                          {isCalendarDone ? (
                            <Check className="h-4.5 w-4.5" aria-hidden="true" />
                          ) : (
                            <Clock className="h-4 w-4" aria-hidden="true" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            Săptămâna {item.week}
                          </p>
                          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                            Responsabil: {item.responsible}
                          </p>
                        </div>
                      </div>

                      <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums dark:text-slate-300">
                        {progressPct}%
                      </span>
                    </div>

                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className={`h-full origin-left rounded-full transition-transform duration-300 ease-out ${
                          isCalendarDone
                            ? 'bg-emerald-600 dark:bg-emerald-500'
                            : 'bg-blue-600 dark:bg-blue-500'
                        }`}
                        style={{ transform: `scaleX(${progressPct / 100})` }}
                      />
                    </div>

                    <ul className="mt-3 grid grid-cols-1 gap-1.5 text-sm text-slate-700 sm:grid-cols-3 md:text-xs dark:text-slate-300">
                      {item.actions.map((action, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400 dark:bg-slate-500"
                            aria-hidden="true"
                          />
                          <span>{action}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.section>

        {/* b) URGENȚE (Expandable Cards) */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...FADE_TRANSITION, delay: 0.05 }}
          className="space-y-4"
        >
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Urgențe strategice
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Apasă pe orice card pentru a vedea acțiunile, fazele și țintele.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {plan.urgencies.map((urgency) => {
              const styles = getUrgencyStyles(urgency.status);
              const StatusIcon = styles.icon;
              const isExpanded = Boolean(expandedUrgencies[urgency.id]);

              return (
                <article
                  key={urgency.id}
                  className={`rounded-2xl border-2 transition-shadow duration-200 lg:col-span-2 ${styles.card}`}
                >
                  <button
                    type="button"
                    onClick={() => toggleUrgency(urgency.id)}
                    aria-expanded={isExpanded}
                    className="flex w-full cursor-pointer items-start justify-between gap-4 p-5 text-left"
                  >
                    <div className="flex items-start gap-3">
                      <StatusIcon
                        className={`mt-0.5 h-5 w-5 shrink-0 ${styles.labelText}`}
                        aria-hidden="true"
                      />
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                          <span className={styles.labelText}>{styles.label}</span>
                          {urgency.deadline && (
                            <>
                              <span aria-hidden="true" className={styles.subText}>
                                ·
                              </span>
                              <span className={`font-mono tabular-nums ${styles.subText}`}>
                                Termen: {formatDateRo(urgency.deadline)}
                              </span>
                            </>
                          )}
                          {urgency.responsible && (
                            <>
                              <span aria-hidden="true" className={styles.subText}>
                                ·
                              </span>
                              <span className={styles.subText}>{urgency.responsible}</span>
                            </>
                          )}
                        </div>
                        <h3 className="font-display text-lg font-bold tracking-tight sm:text-xl">
                          {urgency.title}
                        </h3>
                        {urgency.description && (
                          <p className={`text-sm ${styles.subText}`}>{urgency.description}</p>
                        )}
                      </div>
                    </div>

                    <span className={`mt-1 shrink-0 ${styles.labelText}`}>
                      {isExpanded ? (
                        <ChevronUp className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-5 w-5" aria-hidden="true" />
                      )}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className={`border-t px-5 pt-4 pb-5 ${styles.divider}`}>
                      {urgency.actions && urgency.actions.length > 0 && (
                        <div>
                          <p className={`mb-2 text-xs font-semibold ${styles.labelText}`}>
                            Acțiuni necesare
                          </p>
                          <ul className="space-y-2 text-sm">
                            {urgency.actions.map((action, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <CheckCircle
                                  className={`mt-0.5 h-4 w-4 shrink-0 ${styles.labelText}`}
                                  aria-hidden="true"
                                />
                                <span>{action}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {urgency.tcGaps && urgency.tcGaps.length > 0 && (
                        <div className="mb-5">
                          <p className={`mb-2.5 text-xs font-semibold ${styles.labelText}`}>
                            Cele 6 goluri actuale în T&amp;C și soluția lor
                          </p>
                          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                            {urgency.tcGaps.map((item) => (
                              <div
                                key={item.id}
                                className={`rounded-xl border p-3.5 ${styles.panel}`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <h4 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                                    {item.id}. {item.gap}
                                  </h4>
                                </div>
                                <p className="mt-1.5 text-xs text-red-700 dark:text-red-300">
                                  <span className="font-semibold">Risc:</span> {item.risk}
                                </p>
                                <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                                  <span className="font-semibold">Soluție:</span> {item.solution}
                                </p>
                                <p className="mt-2 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                                  ruleKey: {item.ruleKey}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {urgency.additionalClauses && urgency.additionalClauses.length > 0 && (
                        <div className="mb-5">
                          <p className={`mb-2.5 text-xs font-semibold ${styles.labelText}`}>
                            Cele 3 clauze noi (nucleul de risc Hermes)
                          </p>
                          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                            {urgency.additionalClauses.map((clause) => (
                              <div
                                key={clause.id}
                                className={`rounded-xl border p-3.5 ${styles.panel}`}
                              >
                                <h4 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                                  {clause.name}
                                </h4>
                                <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                                  {clause.rule}
                                </p>
                                <p className="mt-2 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                                  {clause.ruleKey}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {urgency.implementationPhases && urgency.implementationPhases.length > 0 && (
                        <div className="mb-5">
                          <p className={`mb-2.5 text-xs font-semibold ${styles.labelText}`}>
                            Fazele de implementare T&amp;C &amp; Risk Flags
                          </p>
                          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                            {urgency.implementationPhases.map((imp) => (
                              <div
                                key={imp.phase}
                                className={`rounded-xl border p-3.5 ${styles.panel}`}
                              >
                                <div className="flex items-baseline justify-between gap-2">
                                  <span className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-300">
                                    Faza {imp.phase} · {imp.window}
                                  </span>
                                  <span className="font-mono text-[11px] font-medium text-slate-500 tabular-nums dark:text-slate-400">
                                    {imp.cost}
                                  </span>
                                </div>
                                <p className="mt-1 text-xs font-semibold text-slate-900 dark:text-slate-100">
                                  {imp.title}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {urgency.phases && urgency.phases.length > 0 && (
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                          {urgency.phases.map((phase) => (
                            <div
                              key={phase.phase}
                              className={`rounded-xl border p-4 ${styles.panel}`}
                            >
                              <div className="flex items-baseline justify-between gap-2">
                                <h4 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                                  Faza {phase.phase}: {phase.name}
                                </h4>
                                <span className="shrink-0 font-mono text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
                                  Zilele {phase.days}
                                </span>
                              </div>
                              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                                {phase.description}
                              </p>
                              <ul className="mt-3 space-y-1.5 text-xs text-slate-800 dark:text-slate-200">
                                {phase.actions.map((act, idx) => (
                                  <li key={idx} className="flex items-start gap-2">
                                    <span
                                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500"
                                      aria-hidden="true"
                                    />
                                    <span>{act}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      )}

                      {urgency.targets && (
                        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                          {Object.entries(urgency.targets).map(([period, targetText]) => (
                            <div key={period} className={`rounded-xl border p-3 ${styles.panel}`}>
                              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                Țintă {TARGET_KEY_LABELS[period] ?? period}
                              </p>
                              <p className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                                {targetText}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {urgency.solutions && urgency.solutions.length > 0 && (
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                          {urgency.solutions.map((sol, idx) => (
                            <div key={idx} className={`rounded-xl border p-4 ${styles.panel}`}>
                              <h4 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                                {sol.name}
                              </h4>
                              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                                {sol.description}
                              </p>
                              {sol.math && (
                                <p className="mt-2 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                                  Calcul: {sol.math}
                                </p>
                              )}
                              {sol.impact && (
                                <p className="mt-2 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                                  Impact: {sol.impact}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </motion.section>

        {/* c) WIKIFX (Scor curent vs target + soluții) */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...FADE_TRANSITION, delay: 0.08 }}
          className="space-y-5"
        >
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              WikiFX: Scor curent vs. țintă
            </h2>
            <p className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
              Diferență de recuperat: +{wikiFxGap} puncte
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Score Charts */}
            <div className="space-y-5 frost-glass frost-hairline-top rounded-3xl p-5 lg:col-span-5">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Scor actual WikiFX
                  </p>
                  <p className="mt-1 font-mono text-3xl font-bold text-red-600 tabular-nums dark:text-red-400">
                    {plan.wikifx.currentScore.toFixed(2)}
                  </p>
                </div>
                <TrendingUp className="mb-2 h-5 w-5 text-slate-400" aria-hidden="true" />
                <div className="text-right">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Obiectiv 90 zile
                  </p>
                  <p className="mt-1 font-mono text-3xl font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
                    {plan.wikifx.targetScore.toFixed(2)}
                  </p>
                </div>
              </div>

              <div>
                <div className="mb-1 flex justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  <span>Progres către țintă</span>
                  <span className="font-mono tabular-nums">{wikiFxProgressPct}%</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full origin-left rounded-full bg-amber-500 transition-transform duration-300"
                    style={{ transform: `scaleX(${wikiFxProgressPct / 100})` }}
                  />
                </div>
              </div>

              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={wikiFxOverallData}
                    margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke={isDark ? 'rgba(148,163,184,0.16)' : 'rgba(15,23,42,0.08)'}
                    />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: isDark ? '#cbd5e1' : '#475569', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 5]}
                      ticks={[0, 1, 2, 3, 4, 5]}
                      tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: isDark ? 'rgba(7,13,28,0.96)' : 'rgba(255,255,255,0.98)',
                        borderColor: isDark ? 'rgba(232,197,116,0.35)' : 'rgba(184,139,50,0.35)',
                        borderRadius: 12,
                        fontSize: 12,
                        color: isDark ? '#f1f5f9' : '#0f172a',
                      }}
                      formatter={(value) => [`${Number(value).toFixed(2)} / 5`, 'Scor']}
                    />
                    <Bar dataKey="scor" radius={[8, 8, 0, 0]} maxBarSize={64}>
                      {wikiFxOverallData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {wikiFxCategoriesData.length > 0 && (
                <div className="border-t border-slate-200/80 pt-4 dark:border-slate-800">
                  <p className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Comparativ pe categorii (scară 1–10)
                  </p>
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={wikiFxCategoriesData}
                        margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke={isDark ? 'rgba(148,163,184,0.16)' : 'rgba(15,23,42,0.08)'}
                        />
                        <XAxis
                          dataKey="categorie"
                          tick={{ fill: isDark ? '#cbd5e1' : '#475569', fontSize: 12 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          domain={[0, 10]}
                          tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: isDark ? 'rgba(7,13,28,0.96)' : 'rgba(255,255,255,0.98)',
                            borderColor: isDark ? 'rgba(232,197,116,0.35)' : 'rgba(184,139,50,0.35)',
                            borderRadius: 12,
                            fontSize: 12,
                            color: isDark ? '#f1f5f9' : '#0f172a',
                          }}
                        />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Bar
                          dataKey="Curent"
                          fill={isDark ? '#d94660' : '#be123c'}
                          radius={[6, 6, 0, 0]}
                          maxBarSize={36}
                        />
                        <Bar
                          dataKey="Țintă"
                          fill={isDark ? '#e8c574' : '#c9a14a'}
                          radius={[6, 6, 0, 0]}
                          maxBarSize={36}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>

            {/* WikiFX Solutions */}
            <div className="grid grid-cols-1 gap-4 lg:col-span-7">
              {plan.wikifx.solutions.map((sol, idx) => (
                <div
                  key={idx}
                  className="frost-glass frost-hairline-top rounded-3xl p-5"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <p className="text-xs font-medium text-blue-700 dark:text-blue-400">
                        {sol.category}
                      </p>
                      <h3 className="mt-0.5 font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                        {sol.name}
                      </h3>
                    </div>
                    {typeof sol.currentScore === 'number' && typeof sol.targetScore === 'number' && (
                      <p className="font-mono text-xs font-semibold text-slate-700 tabular-nums dark:text-slate-300">
                        {sol.currentScore} → {sol.targetScore}
                      </p>
                    )}
                  </div>

                  <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                    {sol.actions.map((act, aIdx) => (
                      <li key={aIdx} className="flex items-start gap-2">
                        <CheckCircle
                          className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
                          aria-hidden="true"
                        />
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {(plan.trustpilot_strategy || plan.wikifx_strategy) && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {plan.trustpilot_strategy && (
                <div className="frost-glass frost-hairline-top rounded-3xl p-5">
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                    Strategia Trustpilot (Benchmark &amp; Reguli stricte)
                  </h3>

                  <div className="mt-4 grid grid-cols-3 gap-2.5">
                    {plan.trustpilot_strategy.benchmarks.map((b) => (
                      <div
                        key={b.brand}
                        className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/50"
                      >
                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {b.brand}
                        </p>
                        <p className="mt-1 font-mono text-base font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
                          {b.rating}
                        </p>
                        <p className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                          {b.reviews}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2.5">
                    {plan.trustpilot_strategy.targets.map((t) => (
                      <div
                        key={t.horizon}
                        className="rounded-xl border border-blue-200/70 bg-blue-50/60 p-3 dark:border-blue-500/25 dark:bg-blue-950/30"
                      >
                        <p className="text-[11px] font-medium text-blue-700 dark:text-blue-300">
                          Țintă {t.horizon}
                        </p>
                        <p className="mt-1 text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {t.reviews}
                        </p>
                        <p className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
                          Rating: {t.rating}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 border-t border-slate-200/80 pt-4 dark:border-slate-800">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Reguli stricte de invitare ({plan.trustpilot_strategy.invitationRules.incentivesPolicy})
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                      {plan.trustpilot_strategy.invitationRules.allowedTriggers.map((tr) => (
                        <li key={tr.key} className="flex items-start gap-2">
                          <CheckCircle
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                            aria-hidden="true"
                          />
                          <span>{tr.description}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
                      Text neutru: „{plan.trustpilot_strategy.invitationRules.neutralText}”
                    </p>
                  </div>
                </div>
              )}

              {plan.wikifx_strategy && (
                <div className="frost-glass frost-hairline-top rounded-3xl p-5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                      Strategia WikiFX (Detaliu scor &amp; Plan 4 pași)
                    </h3>
                    <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      Țintă: {plan.wikifx_strategy.targetScore}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                    {[
                      { label: 'Reglementare', val: plan.wikifx_strategy.currentBreakdown.reglementare },
                      { label: 'Control risc', val: plan.wikifx_strategy.currentBreakdown.controlRisc },
                      { label: 'Software', val: plan.wikifx_strategy.currentBreakdown.software },
                      { label: 'Business', val: plan.wikifx_strategy.currentBreakdown.business },
                      { label: 'Reputație', val: plan.wikifx_strategy.currentBreakdown.reputatie },
                    ].map((cat) => (
                      <div
                        key={cat.label}
                        className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 text-center dark:border-slate-800 dark:bg-slate-950/50"
                      >
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">{cat.label}</p>
                        <p className="mt-1 font-mono text-sm font-bold text-slate-900 tabular-nums dark:text-slate-100">
                          {cat.val}
                        </p>
                      </div>
                    ))}
                  </div>

                  <ol className="mt-4 space-y-2.5 border-t border-slate-200/80 pt-4 text-xs text-slate-700 dark:border-slate-800 dark:text-slate-300">
                    {plan.wikifx_strategy.actionPlan.map((step) => (
                      <li key={step.step} className="flex items-start gap-2.5">
                        <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-blue-500/10 font-mono text-[11px] font-bold text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
                          {step.step}
                        </span>
                        <div>
                          <p className="leading-relaxed">{step.action}</p>
                          {step.softwareHighlights && step.softwareHighlights.length > 0 && (
                            <p className="mt-1 font-mono text-[11px] text-blue-700 dark:text-blue-300">
                              {step.softwareHighlights.join(' · ')}
                            </p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          )}
        </motion.section>

        {/* c.2) MATRICEA DE CONFORMITATE 90 DE ZILE (Read-Only strategic snapshot) */}
        <ComplianceMatrix90
          reports={strategicReports}
          todayIso={todayIso}
        />

        {/* d) DECIZII DE APROBAT (Read-Only pentru Observator — modificări exclusiv în Admin Panel JWT) */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...FADE_TRANSITION, delay: 0.12 }}
          className="space-y-4"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-[#f8ecc7]">
                Decizii de aprobat (Read-Only)
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Aprobate: {decisionCounts.approved} · În așteptare: {decisionCounts.pending} ·
                Respinse: {decisionCounts.rejected} · Modificările necesită autentificare JWT în
                Admin Panel.
              </p>
            </div>

            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="frost-glass inline-flex h-11 min-h-[44px] shrink-0 cursor-pointer items-center gap-2 self-start rounded-xl px-4 text-xs font-semibold text-[#785410] transition-colors hover:border-[#b88b32]/50 sm:self-auto dark:text-[#f5df9e]"
              >
                <span>Editează în Admin Panel</span>
              </button>
            )}
          </div>

          {/* Mobile stacked vertical cards (strictly Read-Only) */}
          <div className="space-y-3 md:hidden">
            {effectiveDecisions.map((decision) => {
              const meta = getDecisionStatusMeta(decision.status);
              const StatusIcon = meta.Icon;

              return (
                <article key={decision.id} className="frost-glass rounded-2xl p-4">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    <span className="mr-1.5 font-mono text-xs text-slate-400">
                      0{decision.id}
                    </span>
                    {decision.decision}
                  </p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {decision.who} · <span className="font-mono text-xs">{decision.deadline}</span>
                  </p>
                  <div className="mt-3 border-t border-slate-900/10 pt-3 dark:border-white/10">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${meta.className}`}
                    >
                      <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{meta.label}</span>
                    </span>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Desktop table (strictly Read-Only) */}
          <div className="hidden overflow-hidden frost-glass frost-hairline-top rounded-3xl md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left">
                <thead className="border-b border-slate-200/80 bg-slate-50/90 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                  <tr>
                    <th scope="col" className="px-4 py-3.5">
                      Decizie
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Cine
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Deadline
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 text-sm dark:divide-slate-800">
                  {effectiveDecisions.map((decision) => {
                    const meta = getDecisionStatusMeta(decision.status);
                    const StatusIcon = meta.Icon;

                    return (
                      <tr
                        key={decision.id}
                        className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/35"
                      >
                        <td className="px-4 py-3.5 font-medium text-slate-900 dark:text-slate-100">
                          <span className="mr-2 font-mono text-xs text-slate-400 tabular-nums">
                            0{decision.id}
                          </span>
                          {decision.decision}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-slate-600 dark:text-slate-300">
                          {decision.who}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs whitespace-nowrap text-slate-600 tabular-nums dark:text-slate-400">
                          {decision.deadline}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${meta.className}`}
                          >
                            <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{meta.label}</span>
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </motion.section>

        {/* e) RISCURI & REDUCERE + ACȚIUNI POST-ȘEDINȚĂ */}
        
        {/* f) MARKETING & ENTITY PLAN */}
        {plan.marketing_entity_plan && (
          <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...FADE_TRANSITION, delay: 0.16 }} className="space-y-6">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Marketing & Entity Repair (90 Zile)</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {Object.entries(plan.marketing_entity_plan.brand_architecture.structure).map(([brand, info]) => (
                <article key={brand} className="frost-glass rounded-2xl p-5 border border-amber-500/30 bg-amber-500/5 dark:bg-amber-950/20">
                  <h3 className="text-lg font-bold text-amber-900 dark:text-amber-300">{brand}</h3>
                  <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">{info.role}</p>
                  <p className="text-xs font-mono text-slate-500 mt-2">🌐 {info.domain}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {info.seo_focus.map((tag, i) => <span key={i} className="rounded-md bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">{tag}</span>)}
                  </div>
                </article>
              ))}
            </div>
            <div className="frost-glass rounded-2xl p-5">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4">🛠️ Entity Repair (30 Zile)</h3>
              <div className="space-y-4">
                {plan.marketing_entity_plan.entity_repair_30_days.weeks.map((week) => (
                  <div key={week.week} className="border-l-4 border-emerald-500 pl-4">
                    <h4 className="font-semibold text-emerald-800 dark:text-emerald-300">Săptămâna {week.week}: {week.focus}</h4>
                    <ul className="mt-2 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                      {week.days.map((day) => <li key={day.day} className="flex gap-2"><span className="font-mono text-xs text-slate-400 shrink-0">Ziua {day.day}</span><span>{day.action} <span className="text-xs text-slate-500">({day.responsible})</span></span></li>)}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="frost-glass rounded-2xl p-5">
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-3">📅 Conținut Blotato</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">{plan.marketing_entity_plan.content_calendar_90_days.principle}</p>
                <div className="space-y-2">
                  {plan.marketing_entity_plan.content_calendar_90_days.months.map((m) => <div key={m.month} className="rounded-lg bg-slate-100 p-2 dark:bg-slate-800/50"><p className="text-xs font-bold text-slate-700 dark:text-slate-300">Luna {m.month}: {m.theme}</p></div>)}
                </div>
              </div>
              <div className="frost-glass rounded-2xl p-5">
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-3">📡 Canale</h3>
                <div className="space-y-2">
                  {plan.marketing_entity_plan.channel_strategy.channels.map((c) => <div key={c.name} className="flex justify-between items-center text-sm border-b border-slate-200 pb-1 dark:border-slate-700"><span className="font-semibold text-slate-800 dark:text-slate-200">{c.name}</span><span className="text-xs text-slate-500">{c.frequency}</span></div>)}
                </div>
              </div>
            </div>
          </motion.section>
        )}

        {/* e) RISCURI & REDUCERE + ACȚIUNI POST-ȘEDINȚĂ */}
        
        {/* g) AUDIT T&C & VULNERABILITĂȚI CONTRACTUALE (Memorandum) */}
        {plan.tc_audit_memorandum && (
          <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...FADE_TRANSITION, delay: 0.18 }} className="space-y-6">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Audit T&C & Vulnerabilități Contractuale</h2>

            {/* Rezumat Executiv */}
            <article className="frost-glass rounded-2xl p-5 border border-red-500/30 bg-red-500/5 dark:bg-red-950/20">
              <div className="flex items-center gap-2 mb-2">
                <ShieldAlert className="h-5 w-5 text-red-500" />
                <h3 className="text-lg font-bold text-red-900 dark:text-red-300">📋 Rezumat Executiv</h3>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300">{plan.tc_audit_memorandum.executive_summary}</p>
              <p className="text-xs text-slate-500 mt-2">Autor: {plan.tc_audit_memorandum.metadata.author} · {plan.tc_audit_memorandum.metadata.date} · {plan.tc_audit_memorandum.metadata.classification}</p>
            </article>

            {/* 6 Vulnerabilități */}
            <div className="space-y-3">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">🔴 Vulnerabilități Identificate ({plan.tc_audit_memorandum.vulnerabilities.length})</h3>
              {plan.tc_audit_memorandum.vulnerabilities.map((v) => (
                <article key={v.id} className="frost-glass rounded-2xl p-4 border-l-4 border-red-500">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      <span className="mr-1.5 font-mono text-xs text-slate-400">0{v.id}</span>{v.name}
                    </p>
                    <span className="shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300">Critic</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400"><strong>G4 actual:</strong> {v.status_g4}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400"><strong>Industrie:</strong> {v.industry_standard}</p>
                  <p className="mt-1 text-xs text-slate-700 dark:text-slate-300"><strong>Impact:</strong> {v.impact}</p>
                </article>
              ))}
            </div>

            {/* Tabel Clauze Propuse */}
            <div className="frost-glass rounded-2xl p-5">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-3">⚖️ Clauze Juridice Propuse (Gata de Copy-Paste)</h3>
              <div className="space-y-3">
                {plan.tc_audit_memorandum.vulnerabilities.map((v) => (
                  <div key={v.id} className="rounded-lg bg-slate-100 p-3 dark:bg-slate-800/50">
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">#{v.id} {v.name}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 italic">{v.proposed_clause}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Flag-uri Tehnice + Aliniere Strategică */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="frost-glass rounded-2xl p-5">
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-3">🚩 Flag-uri Tehnice (Echipa Dev)</h3>
                <div className="space-y-2">
                  {plan.tc_audit_memorandum.technical_flags.map((f) => (
                    <div key={f.id} className="rounded-lg bg-amber-100 p-2 dark:bg-amber-900/30">
                      <p className="text-xs font-bold text-amber-900 dark:text-amber-300">#{f.id} {f.name}</p>
                      <p className="text-xs text-amber-800 dark:text-amber-200">{f.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="frost-glass rounded-2xl p-5">
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-3">🎯 Aliniere Strategică</h3>
                <div className="space-y-3 text-xs">
                  <div className="rounded-lg bg-emerald-100 p-2 dark:bg-emerald-900/30">
                    <p className="font-bold text-emerald-900 dark:text-emerald-300">🏢 SMB Capital</p>
                    <p className="text-emerald-800 dark:text-emerald-200">{plan.tc_audit_memorandum.strategic_alignment.smb_capital}</p>
                  </div>
                  <div className="rounded-lg bg-blue-100 p-2 dark:bg-blue-900/30">
                    <p className="font-bold text-blue-900 dark:text-blue-300">📈 Jeff Holden</p>
                    <p className="text-blue-800 dark:text-blue-200">{plan.tc_audit_memorandum.strategic_alignment.jeff_holden}</p>
                  </div>
                  <div className="rounded-lg bg-purple-100 p-2 dark:bg-purple-900/30">
                    <p className="font-bold text-purple-900 dark:text-purple-300">📊 Date Industrie</p>
                    <p className="text-purple-800 dark:text-purple-200">{plan.tc_audit_memorandum.strategic_alignment.industry_data}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Roadmap 3 Faze */}
            <div className="frost-glass rounded-2xl p-5">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4">🗺️ Roadmap Implementare</h3>
              <div className="space-y-4">
                <div className="border-l-4 border-red-500 pl-4">
                  <h4 className="font-semibold text-red-800 dark:text-red-300">FAZA 1 ({plan.tc_audit_memorandum.implementation_roadmap.phase_1.duration}, {plan.tc_audit_memorandum.implementation_roadmap.phase_1.cost}, {plan.tc_audit_memorandum.implementation_roadmap.phase_1.impact})</h4>
                  <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">{plan.tc_audit_memorandum.implementation_roadmap.phase_1.action}</p>
                </div>
                <div className="border-l-4 border-amber-500 pl-4">
                  <h4 className="font-semibold text-amber-800 dark:text-amber-300">FAZA 2 ({plan.tc_audit_memorandum.implementation_roadmap.phase_2.duration}, {plan.tc_audit_memorandum.implementation_roadmap.phase_2.cost}, {plan.tc_audit_memorandum.implementation_roadmap.phase_2.impact})</h4>
                  <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">{plan.tc_audit_memorandum.implementation_roadmap.phase_2.action}</p>
                </div>
                <div className="border-l-4 border-emerald-500 pl-4">
                  <h4 className="font-semibold text-emerald-800 dark:text-emerald-300">FAZA 3 ({plan.tc_audit_memorandum.implementation_roadmap.phase_3.duration}, {plan.tc_audit_memorandum.implementation_roadmap.phase_3.cost}, {plan.tc_audit_memorandum.implementation_roadmap.phase_3.impact})</h4>
                  <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">{plan.tc_audit_memorandum.implementation_roadmap.phase_3.action}</p>
                </div>
              </div>
            </div>
          </motion.section>
        )}

                {/* i) COMPETITOR & SOCIAL MEDIA RESEARCH */}
        {plan.competitor_social_research && (
          <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...FADE_TRANSITION, delay: 0.22 }} className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-500">
                <TrendingUp className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Competitor & Social Media Research</h2>
                <p className="text-xs text-slate-500">Analiză piață + trenduri social media · {plan.competitor_social_research.metadata.date}</p>
              </div>
            </div>

            {/* Sumar rapid */}
            <article className="frost-glass rounded-2xl border-l-4 border-indigo-500 bg-gradient-to-r from-indigo-500/5 to-transparent p-5">
              <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
                <div className="rounded-xl bg-slate-100 p-3 text-center dark:bg-slate-800/50">
                  <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{plan.competitor_social_research.competitor_comparison.criteria.length}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">Criterii</p>
                </div>
                <div className="rounded-xl bg-red-100 p-3 text-center dark:bg-red-900/30">
                  <p className="text-2xl font-bold text-red-700 dark:text-red-300">{plan.competitor_social_research.top_10_gaps.gaps.length}</p>
                  <p className="text-xs text-red-600 dark:text-red-400">Gap-uri</p>
                </div>
                <div className="rounded-xl bg-violet-100 p-3 text-center dark:bg-violet-900/30">
                  <p className="text-2xl font-bold text-violet-700 dark:text-violet-300">30</p>
                  <p className="text-xs text-violet-600 dark:text-violet-400">Idei clipuri</p>
                </div>
                <div className="rounded-xl bg-emerald-100 p-3 text-center dark:bg-emerald-900/30">
                  <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">{plan.competitor_social_research.seo_keywords.keywords.length}</p>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400">Keywords SEO</p>
                </div>
                <div className="rounded-xl bg-amber-100 p-3 text-center dark:bg-amber-900/30">
                  <p className="text-2xl font-bold text-amber-700 dark:text-amber-300">{plan.competitor_social_research.quick_wins.wins.length}</p>
                  <p className="text-xs text-amber-600 dark:text-amber-400">Quick Wins</p>
                </div>
              </div>
            </article>

            {/* Tabel competitori - scroll orizontal mobil */}
            <div className="space-y-3">
              <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
                <span>🏆</span> {plan.competitor_social_research.competitor_comparison.title}
              </h3>
              <div className="frost-glass overflow-x-auto rounded-2xl border border-slate-200/80 dark:border-slate-800">
                <table className="w-full min-w-[700px] border-collapse text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50">
                    <tr>
                      <th className="px-3 py-3 text-left text-xs font-semibold text-slate-600 dark:text-slate-400">Criteriu</th>
                      <th className="px-3 py-3 text-left text-xs font-semibold text-blue-700 dark:text-blue-400">FTMO</th>
                      <th className="px-3 py-3 text-left text-xs font-semibold text-emerald-700 dark:text-emerald-400">FundingPips</th>
                      <th className="px-3 py-3 text-left text-xs font-semibold text-purple-700 dark:text-purple-400">The5ers</th>
                      <th className="px-3 py-3 text-left text-xs font-semibold text-amber-700 dark:text-amber-400">G4</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {plan.competitor_social_research.competitor_comparison.criteria.map((c, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                        <td className="px-3 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-300">{c.name}</td>
                        <td className="px-3 py-2.5 text-xs text-slate-600 dark:text-slate-400">{c.FTMO}</td>
                        <td className="px-3 py-2.5 text-xs text-slate-600 dark:text-slate-400">{c.FundingPips}</td>
                        <td className="px-3 py-2.5 text-xs text-slate-600 dark:text-slate-400">{c.The5ers}</td>
                        <td className="px-3 py-2.5 text-xs font-medium text-amber-700 dark:text-amber-300">{c.G4}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Top 10 Gaps - expandabile */}
            <div className="space-y-3">
              <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
                <span>🔍</span> {plan.competitor_social_research.top_10_gaps.title}
              </h3>
              <div className="space-y-2">
                {plan.competitor_social_research.top_10_gaps.gaps.map((gap) => {
                  const priorityColors: Record<string, string> = {
                    critical: 'border-red-500 bg-red-50 dark:bg-red-950/30',
                    major: 'border-amber-500 bg-amber-50 dark:bg-amber-950/30'
                  };
                  const priorityLabels: Record<string, string> = {
                    critical: '🔴 CRITIC',
                    major: '🟡 MAJOR'
                  };
                  const color = priorityColors[gap.priority] || priorityColors.major;
                  const label = priorityLabels[gap.priority] || '🟡 MAJOR';
                  return (
                    <article key={gap.id} className={`frost-glass overflow-hidden rounded-xl border-l-4 ${color}`}>
                      <button onClick={() => setExpandedGap(expandedGap === gap.id ? null : gap.id)} className="flex w-full items-center justify-between gap-3 p-3 text-left">
                        <div className="flex items-center gap-2">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/60 font-mono text-xs font-bold text-slate-700 dark:bg-slate-800/60 dark:text-slate-300">{gap.id}</span>
                          <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">{gap.name}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold text-slate-700 dark:text-slate-300 bg-white/60 dark:bg-slate-800/60">{label}</span>
                          <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${expandedGap === gap.id ? 'rotate-180' : ''}`} />
                        </div>
                      </button>
                      {expandedGap === gap.id && (
                        <div className="border-t border-slate-200 bg-white/40 p-3 dark:border-slate-800 dark:bg-slate-900/30">
                          <p className="text-xs text-slate-600 dark:text-slate-400 mb-1"><strong>💥 Impact:</strong> {gap.impact}</p>
                          <p className="text-xs text-slate-700 dark:text-slate-300"><strong>✅ Soluție:</strong> {gap.solution}</p>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Social Media Insights */}
            <div className="space-y-3">
              <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
                <span>📱</span> {plan.competitor_social_research.social_media_insights.title}
              </h3>
              
              {/* Trending Hooks */}
              <div className="frost-glass rounded-2xl border border-violet-500/30 bg-violet-500/5 p-4">
                <p className="text-xs font-bold text-violet-900 dark:text-violet-300 mb-2">🔥 Top 5 Hook-uri Virale (2026)</p>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {plan.competitor_social_research.social_media_insights.trending_hooks.map((h) => (
                    <div key={h.id} className="rounded-lg bg-white/60 p-2 dark:bg-slate-800/60">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-bold text-violet-700 dark:text-violet-300">#{h.id} {h.hook}</span>
                        <span className={`text-[9px] rounded px-1 py-0.5 ${h.trend === 'Climbing' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400'}`}>{h.trend}</span>
                      </div>
                      <p className="text-[10px] text-slate-600 dark:text-slate-400 italic">"{h.example}"</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 30 Clip Ideas - categorii expandabile */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">🎬 30 Idei de Clipuri (6 categorii × 5)</p>
                {Object.entries(plan.competitor_social_research.social_media_insights.top_30_clip_ideas).map(([catKey, clips]) => {
                  const catLabels: Record<string, string> = {
                    categoria_1_pierderi_virale: '🔴 Pierderi Virale (500k+ views)',
                    categoria_2_cum_am_trecut: '🟢 Cum am trecut (social proof)',
                    categoria_3_de_ce_g4_e_diferit: '🔵 De ce G4 e diferit (brand)',
                    categoria_4_dezbateri: '🟡 Dezbateri (engagement)',
                    categoria_5_educatie_rapida: '📚 Educație rapidă (save & share)',
                    categoria_6_payout_proof: '💰 Payout Proof (trust)'
                  };
                  const label = catLabels[catKey] || catKey;
                  const isExpanded = expandedClipCategory === catKey;
                  return (
                    <article key={catKey} className="frost-glass overflow-hidden rounded-xl border border-slate-200/80 dark:border-slate-800">
                      <button onClick={() => setExpandedClipCategory(isExpanded ? null : catKey)} className="flex w-full items-center justify-between p-3 text-left">
                        <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">{label}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-slate-500">{(clips as ClipIdea[]).length} clipuri</span>
                          <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                        </div>
                      </button>
                      {isExpanded && (
                        <div className="border-t border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-900/30">
                          <div className="space-y-1.5">
                            {(clips as ClipIdea[]).map((clip) => (
                              <div key={clip.id} className="flex items-start gap-2 text-xs">
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-mono text-[10px] font-bold text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300">{clip.id}</span>
                                <div className="flex-1">
                                  <p className="text-slate-700 dark:text-slate-300">"{clip.hook}"</p>
                                  <p className="text-[10px] text-slate-500 italic">{clip.type}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>

            {/* SEO Keywords */}
            <div className="space-y-3">
              <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
                <span>🔎</span> {plan.competitor_social_research.seo_keywords.title}
              </h3>
              <div className="frost-glass overflow-x-auto rounded-2xl border border-slate-200/80 dark:border-slate-800">
                <table className="w-full min-w-[600px] border-collapse text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50">
                    <tr>
                      <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-600 dark:text-slate-400">Keyword</th>
                      <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-600 dark:text-slate-400">Volum</th>
                      <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-600 dark:text-slate-400">Competiție</th>
                      <th className="px-3 py-2.5 text-left text-xs font-semibold text-slate-600 dark:text-slate-400">Oportunitate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {plan.competitor_social_research.seo_keywords.keywords.map((kw, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                        <td className="px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 font-mono">{kw.keyword}</td>
                        <td className="px-3 py-2 text-xs text-slate-600 dark:text-slate-400">{kw.volume}</td>
                        <td className="px-3 py-2 text-xs text-slate-600 dark:text-slate-400">{kw.competition}</td>
                        <td className="px-3 py-2 text-xs">
                          {kw.opportunity.includes('UNICĂ') ? (
                            <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">⭐ {kw.opportunity}</span>
                          ) : (
                            <span className="text-slate-600 dark:text-slate-400">{kw.opportunity}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Quick Wins - Expandabile */}
            <div className="space-y-3">
              <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
                <span>⚡</span> {plan.competitor_social_research.quick_wins.title} <span className="text-xs font-normal text-slate-500">(Click pentru plan de acțiune)</span>
              </h3>
              <div className="grid gap-2 md:grid-cols-2">
                {plan.competitor_social_research.quick_wins.wins.map((w) => (
                  <article key={w.id} className="frost-glass overflow-hidden rounded-xl border border-slate-200/80 transition-all hover:border-amber-400 dark:border-slate-800 dark:hover:border-amber-500/50">
                    <button onClick={() => setExpandedQuickWin(expandedQuickWin === w.id ? null : w.id)} className="flex w-full items-start gap-2 p-3 text-left">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-100 font-mono text-xs font-bold text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">{w.id}</span>
                      <div className="flex-1">
                        <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">{w.action}</p>
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-400">⏱️ {w.effort}</span>
                          <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${w.impact === 'Mare' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'}`}>💥 {w.impact}</span>
                          <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">💰 {w.cost}</span>
                        </div>
                      </div>
                      <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${expandedQuickWin === w.id ? 'rotate-180' : ''}`} />
                    </button>
                    {expandedQuickWin === w.id && (
                      <div className="border-t border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-900/30">
                        <div className="mb-3 rounded-lg bg-red-50 p-2 dark:bg-red-950/30">
                          <p className="text-[11px] font-bold text-red-800 dark:text-red-300">💥 Problema rezolvată:</p>
                          <p className="text-[11px] text-red-700 dark:text-red-200">{w.problem_solved}</p>
                        </div>
                        <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1.5">📅 Plan de acțiune (7 zile):</p>
                        <ul className="space-y-1.5">
                          {w.daily_actions.map((action, idx) => (
                            <li key={idx} className="flex items-start gap-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                              <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500"></span>
                              <span>{action}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </div>

            {/* Concluzie Strategică */}
            <div className="space-y-3">
              <h3 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
                <span>🎯</span> {plan.competitor_social_research.strategic_conclusion.title}
              </h3>
              <div className="grid gap-3 md:grid-cols-2">
                <div className="frost-glass rounded-2xl border border-red-500/30 bg-red-500/5 p-4">
                  <p className="text-xs font-bold text-red-900 dark:text-red-300 mb-2">❌ NU concurăm pe:</p>
                  <ul className="space-y-1.5">
                    {plan.competitor_social_research.strategic_conclusion.cannot_compete_on.map((item, idx) => (
                      <li key={idx} className="text-xs text-red-800 dark:text-red-200 flex gap-1.5">
                        <span className="shrink-0">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="frost-glass rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4">
                  <p className="text-xs font-bold text-emerald-900 dark:text-emerald-300 mb-2">✅ Concurăm pe:</p>
                  <ul className="space-y-2">
                    {plan.competitor_social_research.strategic_conclusion.can_compete_on.map((item, idx) => (
                      <li key={idx} className="text-xs">
                        <p className="font-semibold text-emerald-800 dark:text-emerald-200">{item.area}</p>
                        <p className="text-emerald-700/80 dark:text-emerald-300/80">{item.detail}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </motion.section>
        )}


                {/* h) DEEP RESEARCH AUDIT — LAGURI PE DEPARTAMENTE */}
        {plan.deep_research_audit && (
          <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...FADE_TRANSITION, delay: 0.20 }} className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-500">
                <Target className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Deep Research Audit — Laguri pe Departamente</h2>
                <p className="text-xs text-slate-500">Analiză web + competitor research · {plan.deep_research_audit.metadata.date}</p>
              </div>
            </div>
            <article className="frost-glass rounded-2xl border-l-4 border-purple-500 bg-gradient-to-r from-purple-500/5 to-transparent p-5">
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <div className="rounded-xl bg-slate-100 p-3 text-center dark:bg-slate-800/50">
                  <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{plan.deep_research_audit.summary.total_lags}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">Total Laguri</p>
                </div>
                <div className="rounded-xl bg-red-100 p-3 text-center dark:bg-red-900/30">
                  <p className="text-2xl font-bold text-red-700 dark:text-red-300">{plan.deep_research_audit.summary.critical}</p>
                  <p className="text-xs text-red-600 dark:text-red-400">Critice 🔴</p>
                </div>
                <div className="rounded-xl bg-amber-100 p-3 text-center dark:bg-amber-900/30">
                  <p className="text-2xl font-bold text-amber-700 dark:text-amber-300">{plan.deep_research_audit.summary.major}</p>
                  <p className="text-xs text-amber-600 dark:text-amber-400">Majore 🟡</p>
                </div>
                <div className="rounded-xl bg-emerald-100 p-3 text-center dark:bg-emerald-900/30">
                  <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">{plan.deep_research_audit.summary.minor}</p>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400">Minore 🟢</p>
                </div>
              </div>
              <p className="mt-3 text-sm font-medium text-purple-700 dark:text-purple-300">🎯 Prioritate top: {plan.deep_research_audit.summary.top_priority}</p>
            </article>
            <div className="grid gap-4 md:grid-cols-2">
              {plan.deep_research_audit.departments.map((dept, idx) => (
                <article key={dept.name} className="frost-glass overflow-hidden rounded-2xl border border-slate-200/80 transition-all hover:border-purple-300 dark:border-slate-800 dark:hover:border-purple-500/50">
                  <button onClick={() => setExpandedDept(expandedDept === idx ? null : idx)} className="flex w-full items-center justify-between gap-3 p-4 text-left">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{dept.icon}</span>
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{dept.name}</p>
                        <div className="flex gap-1.5 text-xs">
                          <span className="rounded bg-red-100 px-1.5 py-0.5 font-medium text-red-700 dark:bg-red-900/30 dark:text-red-300">{dept.critical}C</span>
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 font-medium text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">{dept.major}M</span>
                          <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">{dept.minor}m</span>
                        </div>
                      </div>
                    </div>
                    <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${expandedDept === idx ? 'rotate-180' : ''}`} />
                  </button>
                  {expandedDept === idx && (
                    <div className="border-t border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-900/30">
                      <div className="space-y-2">
                        {dept.lags.map((lag) => {
                          const priorityColors: Record<string, string> = {
                            critical: 'border-red-500 bg-red-50 dark:bg-red-950/30',
                            major: 'border-amber-500 bg-amber-50 dark:bg-amber-950/30',
                            minor: 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30'
                          };
                          const priorityLabels: Record<string, string> = {
                            critical: '🔴 CRITIC',
                            major: '🟡 MAJOR',
                            minor: '🟢 MINOR'
                          };
                          const color = priorityColors[lag.priority] || priorityColors.minor;
                          const label = priorityLabels[lag.priority] || '🟢 MINOR';
                          return (
                            <div key={lag.id} className={`rounded-lg border-l-4 p-3 ${color}`}>
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                  {lag.alert && '🚨 '}{lag.name}
                                </p>
                                <span className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold text-slate-700 dark:text-slate-300 bg-white/60 dark:bg-slate-800/60">
                                  {label}
                                </span>
                              </div>
                              <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">💥 {lag.impact}</p>
                              <p className="mt-1 text-[11px] text-slate-700 dark:text-slate-300">✅ {lag.solution}</p>
                              <div className="mt-1.5 flex items-center gap-2">
                                <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${lag.status === 'in_progress' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' : lag.status === 'done' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-400'}`}>
                                  {lag.status === 'in_progress' ? '⏳ În lucru' : lag.status === 'done' ? '✅ Gata' : '⏸️ De făcut'}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </motion.section>
        )}

        {/* e) RISCURI & REDUCERE + ACȚIUNI POST-ȘEDINȚĂ */}
        {plan.risk_mitigation && plan.risk_mitigation.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...FADE_TRANSITION, delay: 0.14 }}
            className="space-y-4"
          >
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Riscuri și măsuri de reducere ({plan.risk_mitigation.length})
            </h2>

            {/* Mobile stacked vertical cards */}
            <div className="space-y-3 md:hidden">
              {plan.risk_mitigation.map((item) => {
                const probClass =
                  item.probability === 'Mare'
                    ? 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300'
                    : item.probability === 'Medie'
                    ? 'bg-yellow-100 text-yellow-800 dark:bg-amber-500/20 dark:text-amber-300'
                    : 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300';
                return (
                  <article
                    key={item.id}
                    className="frost-glass rounded-2xl p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        <span className="mr-1.5 font-mono text-xs text-slate-400">
                          0{item.id}
                        </span>
                        {item.risk}
                      </p>
                      <span className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold ${probClass}`}>
                        {item.probability}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                      {item.mitigation}
                    </p>
                  </article>
                );
              })}
            </div>

            {/* Desktop table */}
            <div className="hidden overflow-hidden frost-glass frost-hairline-top rounded-3xl md:block">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left">
                  <thead className="border-b border-slate-200/80 bg-slate-50/90 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                    <tr>
                      <th scope="col" className="px-4 py-3.5">
                        Risc identificat
                      </th>
                      <th scope="col" className="px-4 py-3.5">
                        Probabilitate
                      </th>
                      <th scope="col" className="px-4 py-3.5">
                        Măsură de reducere
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80 text-sm dark:divide-slate-800">
                    {plan.risk_mitigation.map((item) => {
                      const probClass =
                        item.probability === 'Mare'
                          ? 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300'
                          : item.probability === 'Medie'
                          ? 'bg-yellow-100 text-yellow-800 dark:bg-amber-500/20 dark:text-amber-300'
                          : 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300';

                      return (
                        <tr
                          key={item.id}
                          className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/35"
                        >
                          <td className="px-4 py-3.5 font-medium text-slate-900 dark:text-slate-100">
                            <span className="mr-2 font-mono text-xs text-slate-400 tabular-nums">
                              0{item.id}
                            </span>
                            {item.risk}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span className={`rounded-md px-2 py-1 text-xs font-semibold ${probClass}`}>
                              {item.probability}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">
                            {item.mitigation}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.section>
        )}

        {plan.action_items_post_meeting && (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...FADE_TRANSITION, delay: 0.16 }}
            className="space-y-4"
          >
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Acțiuni post-ședință
            </h2>

            {plan.action_items_post_meeting.sergiu.length === 0 &&
            plan.action_items_post_meeting.ionut_echipa_g4.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-5 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
                Structura pentru cele 5 acțiuni Sergiu și 5 acțiuni Ionuț / Echipa G4 este pregătită
                în JSON. Trimite textul din slide-ul 14 pentru completare exactă, fără date inventate.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/75">
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                    Sergiu (Observator)
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                    {plan.action_items_post_meeting.sergiu.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/75">
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100">
                    Ionuț / Echipa G4
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
                    {plan.action_items_post_meeting.ionut_echipa_g4.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </motion.section>
        )}

        {/* Separator vizual clar către spațiul operațional Hermes */}
        <section className="frost-glass flex flex-col gap-4 rounded-3xl border border-[#22c58b]/25 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-emerald-700 dark:text-[#4ce3ad]">
              Delimitat strict de zona strategică Plan G4
            </p>
            <h2 className="mt-1 font-display text-base font-bold text-slate-900 dark:text-white">
              Ai nevoie de execuție live, comenzi sau jurnal de audit?
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300/80">
              Toate alertele de risc în timp real, comenzile Hermes (/status, /raport, /risc, /compliance, /urgente),
              simulatorul de Order Execution și Jurnalul de Audit se află exclusiv în tab-ul Hermes.
            </p>
          </div>
          {onOpenHermes && (
            <button
              type="button"
              onClick={onOpenHermes}
              className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#22c58b]/35 bg-[#22c58b]/12 px-4 text-xs font-semibold whitespace-nowrap text-emerald-800 transition-colors hover:bg-[#22c58b]/22 dark:text-[#4ce3ad]"
            >
              Deschide Hermes (Real-Time)
            </button>
          )}
        </section>

      </div>
    </MotionConfig>
  );
}
