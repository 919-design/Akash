import React, { useState } from 'react';
import {
  Bot,
  Sparkles,
  Plus,
  Play,
  Copy,
  Trash2,
  Edit3,
  Search,
  Filter,
  Layers,
  ArrowRight,
  Shield,
  Sliders,
  Check,
} from 'lucide-react';
import { AgentConfig } from '../types/agent';
import { PRESET_AGENT_TEMPLATES } from '../lib/toolsRegistry';

interface AgentListProps {
  agents: AgentConfig[];
  onSelectAgent: (agent: AgentConfig) => void;
  onEditAgent: (agent: AgentConfig) => void;
  onDuplicateAgent: (agent: AgentConfig) => void;
  onDeleteAgent: (agentId: string) => void;
  onCreateAgent: () => void;
  onUseTemplate: (template: Partial<AgentConfig>) => void;
}

export const AgentList: React.FC<AgentListProps> = ({
  agents,
  onSelectAgent,
  onEditAgent,
  onDuplicateAgent,
  onDeleteAgent,
  onCreateAgent,
  onUseTemplate,
}) => {
  const [activeTab, setActiveTab] = useState<'my_agents' | 'templates'>('my_agents');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categories = ['all', 'Research', 'Engineering', 'Data & Analytics', 'DevOps & Cloud'];

  const filteredAgents = agents.filter((agent) => {
    const matchesSearch =
      agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      agent.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      agent.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || agent.category.toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  const filteredTemplates = PRESET_AGENT_TEMPLATES.filter((tmpl) => {
    const matchesSearch =
      (tmpl.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (tmpl.description || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (tmpl.category || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || (tmpl.category || '').toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  const handleDuplicate = (agent: AgentConfig) => {
    setCopiedId(agent.id);
    onDuplicateAgent(agent);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Autonomous Agents</h1>
          <p className="text-sm text-slate-400 mt-1">
            Build, configure, and deploy agents equipped with server-side tools and private memory.
          </p>
        </div>

        <button
          onClick={onCreateAgent}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-sm transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Agent</span>
        </button>
      </div>

      {/* Tabs & Search Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-1 p-1 bg-[#0b101e] border border-slate-800 rounded-lg shrink-0">
          <button
            onClick={() => setActiveTab('my_agents')}
            className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors ${
              activeTab === 'my_agents'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            My Agents ({agents.length})
          </button>
          <button
            onClick={() => setActiveTab('templates')}
            className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors ${
              activeTab === 'templates'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Agent Templates ({PRESET_AGENT_TEMPLATES.length})
          </button>
        </div>

        <div className="flex items-center gap-3 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by agent name, skill, or keyword..."
              className="w-full pl-9 pr-3 py-1.5 bg-[#0c1222] border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-1.5 bg-[#0c1222] border border-slate-800 rounded-lg text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === 'all' ? 'All Categories' : c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid Content */}
      {activeTab === 'my_agents' ? (
        filteredAgents.length === 0 ? (
          <div className="p-12 text-center rounded-xl bg-[#0c1222] border border-slate-800 space-y-3">
            <Bot className="w-10 h-10 text-slate-600 mx-auto" />
            <h3 className="text-sm font-semibold text-white">No agents found</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              No custom agents match your search criteria. Create a new agent from scratch or deploy one of the pre-built templates.
            </p>
            <button
              onClick={onCreateAgent}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create First Agent</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredAgents.map((agent) => (
              <div
                key={agent.id}
                className="p-5 rounded-xl bg-[#0c1222] border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between group shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-indigo-950/60 border border-indigo-800/40 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-900/60 transition-colors">
                        <Bot className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-white group-hover:text-indigo-300 transition-colors">
                          {agent.name}
                        </h3>
                        <span className="text-[11px] text-slate-400 font-mono">{agent.category}</span>
                      </div>
                    </div>

                    <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-800/40 px-2 py-0.5 rounded shrink-0">
                      {agent.model.replace('gemini-', '')}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 mt-3 line-clamp-2 leading-relaxed">
                    {agent.description}
                  </p>

                  <div className="mt-4 space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                      <span>Reasoning: {agent.reasoningLevel}</span>
                      <span>Max: {agent.maxSteps} steps ({agent.maxExecutionTime}s)</span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {agent.toolIds.map((tid) => (
                        <span
                          key={tid}
                          className="text-[10px] px-2 py-0.5 bg-slate-900 border border-slate-800 text-slate-300 rounded font-mono"
                        >
                          {tid}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onEditAgent(agent)}
                      title="Edit Agent Config"
                      className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDuplicate(agent)}
                      title="Duplicate Agent"
                      className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors"
                    >
                      {copiedId === agent.id ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Are you sure you want to delete "${agent.name}"?`)) {
                          onDeleteAgent(agent.id);
                        }
                      }}
                      title="Delete Agent"
                      className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    onClick={() => onSelectAgent(agent)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 rounded-lg text-xs font-medium transition-colors"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>Run Workspace</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        /* Agent Templates Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-5">
          {filteredTemplates.map((template, idx) => (
            <div
              key={idx}
              className="p-6 rounded-xl bg-[#0c1222] border border-slate-800 hover:border-indigo-500/50 transition-all flex flex-col justify-between group shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[11px] font-mono text-indigo-400 uppercase tracking-wider block mb-1">
                      {template.category}
                    </span>
                    <h3 className="text-base font-semibold text-white group-hover:text-indigo-300 transition-colors">
                      {template.name}
                    </h3>
                  </div>
                  <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-800/40 px-2 py-0.5 rounded">
                    {template.model?.replace('gemini-', '')}
                  </span>
                </div>

                <p className="text-xs text-slate-400 mt-2 leading-relaxed">{template.description}</p>

                <div className="mt-4 p-3 rounded-lg bg-slate-900/80 border border-slate-800 space-y-1.5">
                  <span className="text-[11px] font-semibold text-slate-300 block">Primary Objective</span>
                  <p className="text-xs text-slate-400">{template.objective}</p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {(template.toolIds || []).map((tid: string) => (
                    <span
                      key={tid}
                      className="text-[10px] px-2 py-0.5 bg-slate-900 border border-slate-800 text-slate-300 rounded font-mono"
                    >
                      {tid}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between">
                <span className="text-xs text-slate-400 font-mono">
                  {template.reasoningLevel} Reasoning · {template.maxSteps} Max Steps
                </span>
                <button
                  onClick={() => onUseTemplate(template)}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium shadow-sm transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Use Template</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
