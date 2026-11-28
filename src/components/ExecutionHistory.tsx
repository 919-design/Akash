import React, { useState } from 'react';
import {
  History,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  Download,
  Copy,
  Check,
  ChevronRight,
  Eye,
  Filter,
  Wrench,
  Bot,
} from 'lucide-react';
import { ExecutionRecord } from '../types/agent';

interface ExecutionHistoryProps {
  executions: ExecutionRecord[];
  onClearHistory?: () => void;
}

export const ExecutionHistory: React.FC<ExecutionHistoryProps> = ({ executions }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'failed'>('all');
  const [selectedExecution, setSelectedExecution] = useState<ExecutionRecord | null>(null);
  const [copiedText, setCopiedText] = useState(false);

  const filtered = executions.filter((exec) => {
    const matchesSearch =
      exec.agentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exec.taskPrompt.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || exec.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const handleExport = (exec: ExecutionRecord) => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exec, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `execution_${exec.id}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-3">
            <History className="w-6 h-6 text-indigo-400" />
            <span>Execution History & Audit Logs</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Complete telemetry logs of all agent runs, tool loops, token consumption, and latency.
          </p>
        </div>

        <span className="text-xs font-mono text-slate-400 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
          {executions.length} Total Executions Recorded
        </span>
      </div>

      {/* Filter / Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-[#0b101e] border border-slate-800 rounded-lg shrink-0">
          {(['all', 'completed', 'failed'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors capitalize ${
                statusFilter === status
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search executions by task query or agent name..."
            className="w-full pl-9 pr-3 py-1.5 bg-[#0c1222] border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Executions Table */}
      <div className="rounded-xl border border-slate-800 bg-[#0c1222] overflow-hidden shadow-sm">
        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <Clock className="w-8 h-8 text-slate-600 mx-auto mb-2" />
            <p className="text-xs text-slate-400">No execution logs match your filter criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/80 border-b border-slate-800 text-slate-400 font-mono uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Agent</th>
                  <th className="py-3 px-4">Task Prompt</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Tool Calls</th>
                  <th className="py-3 px-4">Duration</th>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filtered.map((exec) => (
                  <tr
                    key={exec.id}
                    className="hover:bg-slate-800/40 transition-colors group cursor-pointer"
                    onClick={() => setSelectedExecution(exec)}
                  >
                    <td className="py-3.5 px-4 font-semibold text-white whitespace-nowrap">
                      {exec.agentName}
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 max-w-xs truncate">
                      {exec.taskPrompt}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono capitalize ${
                          exec.status === 'completed'
                            ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/40'
                            : 'bg-rose-950/60 text-rose-400 border border-rose-800/40'
                        }`}
                      >
                        {exec.status === 'completed' ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <XCircle className="w-3 h-3" />
                        )}
                        <span>{exec.status}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-cyan-400">
                      {exec.toolCalls?.length || 0} calls
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-300">
                      {(exec.durationMs / 1000).toFixed(2)}s
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-400 whitespace-nowrap">
                      {new Date(exec.createdAt).toLocaleTimeString()}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedExecution(exec);
                        }}
                        className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
                      >
                        Inspect →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Execution Detail Modal */}
      {selectedExecution && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0c1222] border border-slate-800 rounded-xl p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto space-y-4 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-white">{selectedExecution.agentName}</h3>
                <span className="text-xs text-slate-400 font-mono">
                  {new Date(selectedExecution.createdAt).toLocaleString()} · {(selectedExecution.durationMs / 1000).toFixed(2)}s
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleExport(selectedExecution)}
                  className="p-1.5 text-slate-400 hover:text-white rounded bg-slate-800"
                  title="Export JSON"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleCopy(selectedExecution.finalOutput || '')}
                  className="p-1.5 text-slate-400 hover:text-white rounded bg-slate-800"
                  title="Copy Output"
                >
                  {copiedText ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => setSelectedExecution(null)}
                  className="text-slate-400 hover:text-white text-xs px-2 py-1"
                >
                  Close
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-semibold text-slate-400 uppercase font-mono block">
                Prompt Dispatched
              </span>
              <p className="text-xs text-slate-200 bg-slate-900 p-3 rounded-lg border border-slate-800 leading-relaxed">
                {selectedExecution.taskPrompt}
              </p>
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-semibold text-emerald-400 uppercase font-mono block">
                Final Output
              </span>
              <div className="text-xs text-slate-200 bg-slate-900 p-3 rounded-lg border border-slate-800 whitespace-pre-wrap leading-relaxed max-h-56 overflow-y-auto">
                {selectedExecution.finalOutput}
              </div>
            </div>

            {selectedExecution.toolCalls && selectedExecution.toolCalls.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <span className="text-[11px] font-semibold text-cyan-400 uppercase font-mono block">
                  Tool Calls Log ({selectedExecution.toolCalls.length})
                </span>
                <div className="space-y-2">
                  {selectedExecution.toolCalls.map((tc, idx) => (
                    <div key={idx} className="p-3 rounded-lg bg-black/60 border border-slate-800 space-y-1">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-indigo-400 font-semibold">{tc.toolName}</span>
                        <span className="text-slate-400">{tc.durationMs}ms</span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">Args: {JSON.stringify(tc.args)}</div>
                      <pre className="text-[10px] text-emerald-300 font-mono mt-1 overflow-x-auto">
                        Result: {JSON.stringify(tc.result, null, 2)}
                      </pre>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
