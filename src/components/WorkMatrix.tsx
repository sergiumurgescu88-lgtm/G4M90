import { useState } from 'react';
import { Terminal } from 'lucide-react';

export function WorkMatrix() {
  const [command, setCommand] = useState('');
  const [logs, setLogs] = useState([
    { type: 'RISC', time: '09:12:04', text: '🚨 ALERTĂ RISC: Cont ID #4492 a depășit expunerea de 2% (Anti-Martingale).' },
    { type: 'COMPLIANCE', time: '09:18:42', text: '⚠️ COMPLIANCE: Licența FSCA 47701 este încă vizibilă pe g4trade.com.' },
    { type: 'SUCCES', time: '09:25:10', text: '✅ HERMES: Raportul zilnic a fost generat și pregătit pentru email.' },
  ]);

  const handleCommand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!command.trim()) return;
    
    const newLog = { type: 'COMANDĂ', time: new Date().toLocaleTimeString('ro-RO', { hour12: false }), text: `> ${command}` };
    setLogs(prev => [newLog, ...prev]);
    setCommand('');

    // TODO: Conectare reală la /api/hermes/command
    setTimeout(() => {
      setLogs(prev => [{ type: 'INFO', time: new Date().toLocaleTimeString('ro-RO', { hour12: false }), text: `🤖 HERMES: Comanda "${command}" a fost procesată.` }, ...prev]);
    }, 500);
  };

  const getLogColor = (type: string) => {
    switch (type) {
      case 'RISC': return 'text-red-400 border-red-500/30 bg-red-500/10';
      case 'COMPLIANCE': return 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10';
      case 'SUCCES': return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
      case 'COMANDĂ': return 'text-blue-400 border-blue-500/30 bg-blue-500/10';
      default: return 'text-slate-400 border-slate-500/30 bg-slate-500/10';
    }
  };

  return (
    <section className="frost-glass mt-6 flex flex-col gap-4 rounded-3xl border border-[#22c58b]/25 p-6">
      <div className="flex items-center justify-between border-b border-[#22c58b]/20 pb-4">
        <div className="flex items-center gap-3">
          <Terminal className="h-6 w-6 text-[#22c58b]" />
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Hermes Command Center</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Risc & Compliance G4 · Simulare pentru Observator</p>
          </div>
        </div>
        <div className="flex gap-2">
          <div className="rounded-lg bg-red-500/10 px-3 py-1 text-center">
            <p className="text-xs font-bold text-red-400">1</p>
            <p className="text-[10px] text-red-300">Critice</p>
          </div>
          <div className="rounded-lg bg-yellow-500/10 px-3 py-1 text-center">
            <p className="text-xs font-bold text-yellow-400">1</p>
            <p className="text-[10px] text-yellow-300">Blocaje</p>
          </div>
          <div className="rounded-lg bg-emerald-500/10 px-3 py-1 text-center">
            <p className="text-xs font-bold text-emerald-400">7</p>
            <p className="text-[10px] text-emerald-300">Audit</p>
          </div>
        </div>
      </div>

      <div className="flex h-64 flex-col gap-2 overflow-y-auto rounded-xl border border-slate-700/30 bg-slate-900/50 p-3 font-mono text-xs">
        {logs.map((log, idx) => (
          <div key={idx} className={`flex gap-3 rounded-lg border p-2 ${getLogColor(log.type)}`}>
            <span className="shrink-0 opacity-70">{log.time}</span>
            <span className="break-all">{log.text}</span>
          </div>
        ))}
      </div>

      <form onSubmit={handleCommand} className="flex gap-2">
        <input
          type="text"
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          placeholder="Scrie o comandă (/status, /raport, /risc, /compliance)..."
          className="flex-1 rounded-xl border border-slate-600 bg-slate-800/50 px-4 py-2 text-sm text-white placeholder-slate-500 focus:border-[#22c58b] focus:outline-none focus:ring-1 focus:ring-[#22c58b]"
        />
        <button
          type="submit"
          className="rounded-xl bg-[#22c58b] px-4 py-2 text-sm font-semibold text-slate-900 transition-colors hover:bg-[#16a34a]"
        >
          Enter
        </button>
      </form>
    </section>
  );
}
