import { useEffect, useState } from 'react';
import { History, AlertTriangle, Info, ShieldCheck } from 'lucide-react';

interface ChangelogEntry {
  id: number;
  date: string;
  action: string;
  details: string;
  affected_items: string[];
  reason: string;
  author: string;
}

export function ProjectUpdates() {
  const [updates, setUpdates] = useState<ChangelogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/changelog')
      .then(res => res.json())
      .then(data => {
        setUpdates(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Eroare la încărcarea changelog:", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-slate-500 dark:text-slate-400">
        Se încarcă istoricul modificărilor...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex items-center gap-3">
        <div className="rounded-xl bg-emerald-100 p-3 dark:bg-emerald-900/30">
          <ShieldCheck className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Jurnal de Actualizări (Black Box)</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Istoric imuabil și transparent al tuturor modificărilor strategice și operaționale din proiectul G4.
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {updates.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
            <History className="mx-auto h-10 w-10 text-slate-400" />
            <p className="mt-2 text-slate-500 dark:text-slate-400">Nu există modificări înregistrate încă.</p>
          </div>
        ) : (
          updates.map((entry) => (
            <div 
              key={entry.id} 
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all dark:border-slate-700 dark:bg-slate-800/50"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400">
                    {entry.action}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{entry.date}</span>
                </div>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Autor: {entry.author}
                </span>
              </div>

              <p className="mb-4 text-base font-medium text-slate-900 dark:text-slate-100">
                {entry.details}
              </p>

              <div className="mb-4 rounded-lg bg-slate-50 p-4 dark:bg-slate-900/50">
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  Elemente afectate:
                </div>
                <div className="flex flex-wrap gap-2">
                  {entry.affected_items.map((item, idx) => (
                    <span key={idx} className="rounded bg-amber-100 px-2 py-1 text-xs font-medium text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                <Info className="mt-0.5 h-4 w-4 flex-shrink-0 text-blue-500" />
                <p><span className="font-semibold">Motivul:</span> {entry.reason}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default ProjectUpdates;
