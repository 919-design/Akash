import React, { useState } from 'react';
import {
  Bot,
  Zap,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowUpRight,
  Play,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  Cpu,
  Layers,
  Search,
} from 'lucide-react';
import { AgentConfig, ExecutionRecord } from '../types/agent';

interface DashboardOverviewProps {
  agents: AgentConfig[];
  executions: ExecutionRecord[];
  onSelectAgent: (agent: AgentConfig) => void;
  onExecuteQuickTask: (agentId: string, task: string) => void;
  onCreateAgent: () => void;
  onViewAllExecutions: () => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  agents,
  executions,
  onSelectAgent,
  onExecuteQuickTask,
  onCreateAgent,
  onViewAllExecutions,
}) => {
  const [selectedAgentId, setSelectedAgentId] = useState<string>(agents[0]?.id || '');
  const [quickTaskText, setQuickTaskText] = useState<string>('');
  const [isQuickExecuting, setIsQuickExecuting] = useState<boolean>(false);

  // Compute key metrics
  const totalAgents = agents.length;
  const totalExecutions = executions.length;
  const completedExecutions = executions.filter((e) => e.status === 'completed').length;
  const failedExecutions = executions.filter((e) => e.status === 'failed').length;
  const successRate = totalExecutions > 0 ? Math.round((completedExecutions / totalExecutions) * 100) : 100;
  const avgDurationMs = totalExecutions > 0
    ? Math.round(executions.reduce((acc, e) => acc + (e.durationMs || 0), 0) / totalExecutions)
    : 1240;

  const handleQuickRun = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTaskText.trim() || !selectedAgentId) return;
    setIsQuickExecuting(true);
    await onExecuteQuickTask(selectedAgentId, quickTaskText.trim());
    setIsQuickExecuting(false);
    setQuickTaskText('');
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Top Banner & Quick Trigger */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">AgentForge Control Center</h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time telemetry, autonomous agents, and tool execution orchestration.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onCreateAgent}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-sm transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            <span>Create Agent</span>
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-[#0c1222] border border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Configured Agents</span>
            <Bot className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white tabular-nums">{totalAgents}</span>
            <span className="text-xs text-emerald-400 font-mono">100% Ready</span>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-[#0c1222] border border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Completed Runs</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white tabular-nums">{completedExecutions}</span>
            <span className="text-xs text-slate-400 font-mono">of {totalExecutions} total</span>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-[#0c1222] border border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Success Rate</span>
            <TrendingUp className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white tabular-nums">{successRate}%</span>
            <span className="text-xs text-slate-400 font-mono">{failedExecutions} failed</span>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-[#0c1222] border border-slate-800 shadow-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Avg Execution Latency</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white tabular-nums">{(avgDurationMs / 1000).toFixed(2)}s</span>
            <span className="text-xs text-slate-400 font-mono">tool loop</span>
          </div>
        </div>
      </div>

      {/* Quick Launch Console */}
      <div className="p-6 rounded-xl bg-[#0d1428] border border-indigo-900/40 relative overflow-hidden shadow-lg shadow-indigo-950/20">
        <div className="flex items-center gap-2 mb-3">
          <Zap className="w-4 h-4 text-indigo-400" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-indigo-200 font-mono">
            Autonomous Task Dispatcher
          </h2>
        </div>
        <form onSubmit={handleQuickRun} className="flex flex-col md:flex-row gap-3">
          <select
            value={selectedAgentId}
            onChange={(e) => setSelectedAgentId(e.target.value)}
            className="px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-200 focus:outline-none focus:border-indigo-500 shrink-0 min-w-[200px]"
          >
            {agents.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({a.category})
              </option>
            ))}
          </select>

          <div className="flex-1 relative">
            <input
              type="text"
              value={quickTaskText}
              onChange={(e) => setQuickTaskText(e.target.value)}
              placeholder="E.g., Research latest 2026 solid-state battery densities and calculate energy-to-weight ratio..."
              className="w-full px-4 py-2.5 bg-slate-900/90 border border-slate-700 rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <button
            type="submit"
            disabled={isQuickExecuting || !quickTaskText.trim()}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors shrink-0 shadow-sm"
          >
            {isQuickExecuting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Executing...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>Run Task</span>
              </>
            )}
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 mt-3 text-xs text-slate-400">
          <span className="font-mono text-slate-400">Quick Prompts:</span>
          <button
            type="button"
            onClick={() => setQuickTaskText('What is the current UTC time and calculate sqrt(4096) * 1.5?')}
            className="hover:text-indigo-300 transition-colors underline decoration-slate-600 underline-offset-2"
          >
            Time & Math Calculation
          </button>
          <span>·</span>
          <button
            type="button"
            onClick={() => setQuickTaskText('Search the live web for recent quantum computing discoveries in 2026.')}
            className="hover:text-indigo-300 transition-colors underline decoration-slate-600 underline-offset-2"
          >
            Live Web Intelligence
          </button>
          <span>·</span>
          <button
            type="button"
            onClick={() => setQuickTaskText('Write an algorithm in TypeScript for an LRU Cache and test it in the safe sandbox.')}
            className="hover:text-indigo-300 transition-colors underline decoration-slate-600 underline-offset-2"
          >
            Code & Sandbox Execution
          </button>
        </div>
      </div>

      {/* Main 2-Column Split: Agents Status & Recent Executions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: My Agents Grid */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">Active Autonomous Agents</h2>
            <span className="text-xs text-slate-400 font-mono">{agents.length} Deployed</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {agents.slice(0, 4).map((agent) => (
              <div
                key={agent.id}
                onClick={() => onSelectAgent(agent)}
                className="p-5 rounded-xl bg-[#0c1222] border border-slate-800 hover:border-slate-700 transition-all cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-white group-hover:text-indigo-300 transition-colors">
                        {agent.name}
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">{agent.description}</p>
                    </div>
                    <span className="text-[11px] font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-800/40 px-2 py-0.5 rounded shrink-0">
                      {agent.model.replace('gemini-', '')}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {agent.toolIds.slice(0, 3).map((tid) => (
                      <span
                        key={tid}
                        className="text-[11px] px-2 py-0.5 bg-slate-900 border border-slate-800 text-slate-400 rounded font-mono"
                      >
                        {tid}
                      </span>
                    ))}
                    {agent.toolIds.length > 3 && (
                      <span className="text-[11px] px-2 py-0.5 bg-slate-900 text-slate-400 rounded font-mono">
                        +{agent.toolIds.length - 3} more
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                  <span className="font-mono">Max: {agent.maxSteps} steps</span>
                  <div className="flex items-center gap-1 text-indigo-400 group-hover:translate-x-0.5 transition-transform">
                    <span>Open Workspace</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Col: Recent Activity Stream */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">Execution Feed</h2>
            <button
              onClick={onViewAllExecutions}
              className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              View All ({executions.length})
            </button>
          </div>

          <div className="p-4 rounded-xl bg-[#0c1222] border border-slate-800 space-y-3">
            {executions.length === 0 ? (
              <div className="text-center py-8">
                <Cpu className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-xs text-slate-400">No task executions logged yet.</p>
                <p className="text-[11px] text-slate-400 mt-1">Run a task above to see live server tool calls.</p>
              </div>
            ) : (
              executions.slice(0, 5).map((exec) => (
                <div
                  key={exec.id}
                  className="p-3 rounded-lg bg-slate-900/70 border border-slate-800/80 hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-200 truncate max-w-[160px]">
                      {exec.agentName}
                    </span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded capitalize ${
                        exec.status === 'completed'
                          ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/50'
                          : exec.status === 'failed'
                          ? 'bg-rose-950/60 text-rose-400 border border-rose-800/50'
                          : 'bg-indigo-950/60 text-indigo-400 border border-indigo-800/50'
                      }`}
                    >
                      {exec.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 mt-1 line-clamp-1">{exec.taskPrompt}</p>

                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                    <span>{exec.toolCalls?.length || 0} tool calls</span>
                    <span>{(exec.durationMs / 1000).toFixed(2)}s</span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* System Security Guardrail Card */}
          <div className="p-4 rounded-xl bg-[#090f1e] border border-slate-800/90 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Platform Safety Guardrails</span>
            </div>
            <ul className="text-xs text-slate-400 space-y-1">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Isolated VM execution sandbox with 2s CPU cap</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Strict SSRF protection for outbound HTTP APIs</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Firestore role-based access & private data scoping</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
