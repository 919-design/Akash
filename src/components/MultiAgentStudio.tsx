import React, { useState } from 'react';
import {
  Users2,
  Play,
  Sparkles,
  Bot,
  ArrowRight,
  CheckCircle2,
  Clock,
  Layers,
  Copy,
  Check,
  ShieldCheck,
  ChevronDown,
  RotateCcw,
} from 'lucide-react';
import { AgentConfig } from '../types/agent';

interface MultiAgentStudioProps {
  agents: AgentConfig[];
  userId: string;
}

interface TeamMemberSpec {
  id: string;
  name: string;
  role: string;
  objective: string;
  model: string;
}

export const MultiAgentStudio: React.FC<MultiAgentStudioProps> = ({ agents, userId }) => {
  const [taskPrompt, setTaskPrompt] = useState(
    'Perform comprehensive competitive analysis of next-generation solid-state battery technology in 2026: gather verified metrics, calculate gravimetric & volumetric densities, design an architecture specification, and synthesize an executive deliverable.'
  );

  const [teamMembers, setTeamMembers] = useState<TeamMemberSpec[]>([
    {
      id: 'agent-researcher',
      name: 'Researcher Agent',
      role: 'Lead Market & Web Intelligence Analyst',
      objective: 'Investigate 2026 data, cite verified sources, and formulate primary insights.',
      model: 'gemini-3.8-flash',
    },
    {
      id: 'agent-analyst',
      name: 'Data Analyst Agent',
      role: 'Quantitative & Metrics Specialist',
      objective: 'Calculate density formulas, cost projections, and verify numerical claims.',
      model: 'gemini-3.8-flash',
    },
    {
      id: 'agent-architect',
      name: 'Technical Architect',
      role: 'Systems & Implementation Designer',
      objective: 'Translate findings into structural architecture, API contracts, or technical blueprints.',
      model: 'gemini-3.8-flash',
    },
    {
      id: 'agent-reviewer',
      name: 'QA & Executive Reviewer',
      role: 'Deliverable Synthesizer & Auditor',
      objective: 'Audit claims, verify consistency, and formulate high-impact actionable conclusions.',
      model: 'gemini-3.8-flash',
    },
  ]);

  const [collaborationDepth, setCollaborationDepth] = useState<number>(4);
  const [isCollaborating, setIsCollaborating] = useState(false);
  const [collaborationResults, setCollaborationResults] = useState<{
    finalOutput: string;
    rounds: Array<{
      round: number;
      agentName: string;
      role: string;
      subtask: string;
      output: string;
      durationMs: number;
    }>;
    totalDurationMs: number;
  } | null>(null);

  const [copiedText, setCopiedText] = useState(false);

  const handleLaunchCollaboration = async () => {
    if (!taskPrompt.trim() || isCollaborating) return;
    setIsCollaborating(true);
    setCollaborationResults(null);

    try {
      const res = await fetch('/api/agents/collaborate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskPrompt: taskPrompt.trim(),
          team: teamMembers.slice(0, collaborationDepth),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Collaboration pipeline failed');
      }

      setCollaborationResults(data);
    } catch (err) {
      console.error('Collaboration failed:', err);
    } finally {
      setIsCollaborating(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-3">
            <Users2 className="w-6 h-6 text-indigo-400" />
            <span>Multi-Agent Collaboration Studio</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Orchestrate collaborative agent squads with task decomposition, structured handoffs, and final synthesis.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Loop Safety Limit: Max {collaborationDepth} Stages</span>
        </div>
      </div>

      {/* Squad Roster Configuration */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {teamMembers.map((member, index) => (
          <div
            key={member.id}
            className={`p-4 rounded-xl border relative transition-all ${
              index < collaborationDepth
                ? 'bg-[#0c1222] border-indigo-500/40 shadow-sm'
                : 'bg-slate-900/40 border-slate-800 opacity-50'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs font-bold font-mono">
                {index + 1}
              </span>
              <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-800/40 px-1.5 py-0.2 rounded">
                Stage {index + 1}
              </span>
            </div>

            <h3 className="text-sm font-bold text-white mt-3">{member.name}</h3>
            <span className="text-xs text-indigo-300 font-medium block mt-0.5">{member.role}</span>
            <p className="text-[11px] text-slate-400 mt-2 line-clamp-2 leading-relaxed">
              {member.objective}
            </p>
          </div>
        ))}
      </div>

      {/* Collaboration Task Form */}
      <div className="p-6 rounded-xl bg-[#0c1222] border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 font-mono">
            Overarching Squad Mission Prompt
          </label>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400 font-mono">Pipeline Depth:</span>
            <input
              type="range"
              min={2}
              max={4}
              value={collaborationDepth}
              onChange={(e) => setCollaborationDepth(Number(e.target.value))}
              className="accent-indigo-500 w-24"
            />
            <span className="text-xs font-mono font-bold text-indigo-400">{collaborationDepth} Agents</span>
          </div>
        </div>

        <textarea
          rows={3}
          value={taskPrompt}
          onChange={(e) => setTaskPrompt(e.target.value)}
          placeholder="Describe the overarching task for the multi-agent team to collaborate on..."
          className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
        />

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Workflow:</span>
            <span className="font-mono text-slate-300">
              Researcher → Analyst → Architect → Reviewer
            </span>
          </div>

          <button
            onClick={handleLaunchCollaboration}
            disabled={isCollaborating || !taskPrompt.trim()}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-xs font-medium shadow-sm transition-colors"
          >
            {isCollaborating ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Squad Collaborating...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Launch Squad Collaboration</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Live Collaboration Results */}
      {collaborationResults && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">Collaboration Deliverable</h2>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400 font-mono">
                Total Latency: {(collaborationResults.totalDurationMs / 1000).toFixed(2)}s
              </span>
              <button
                onClick={() => handleCopy(collaborationResults.finalOutput)}
                className="flex items-center gap-1 px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs transition-colors"
              >
                {copiedText ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Copy Report</span>
              </button>
            </div>
          </div>

          {/* Sequential Agent Handoff Stream */}
          <div className="space-y-4">
            {collaborationResults.rounds.map((round) => (
              <div
                key={round.round}
                className="p-5 rounded-xl bg-[#0c1222] border border-slate-800 space-y-3"
              >
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-indigo-600/30 text-indigo-400 flex items-center justify-center text-xs font-mono font-bold">
                      {round.round}
                    </span>
                    <span className="text-xs font-bold text-white">{round.agentName}</span>
                    <span className="text-[11px] text-slate-400 font-mono">({round.role})</span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">
                    {(round.durationMs / 1000).toFixed(2)}s
                  </span>
                </div>

                <div className="text-xs text-slate-300 whitespace-pre-wrap leading-relaxed">
                  {round.output}
                </div>
              </div>
            ))}
          </div>

          {/* Final Unified Synthesis */}
          <div className="p-6 rounded-xl bg-[#0e162d] border border-indigo-500/50 shadow-lg shadow-indigo-950/30 space-y-3">
            <div className="flex items-center gap-2 text-indigo-300 font-semibold text-sm">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>Unified Coordinator Synthesis</span>
            </div>
            <div className="text-xs text-slate-200 whitespace-pre-wrap leading-relaxed pt-2">
              {collaborationResults.finalOutput}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
