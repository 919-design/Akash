import React, { useState } from 'react';
import {
  Sparkles,
  Bot,
  BrainCircuit,
  Wrench,
  BookOpen,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Sliders,
  ShieldAlert,
  Info,
  Clock,
  Zap,
} from 'lucide-react';
import { AgentConfig, ModelId, ReasoningLevel } from '../types/agent';
import { AVAILABLE_TOOLS } from '../lib/toolsRegistry';

interface AgentWizardProps {
  initialAgent?: Partial<AgentConfig>;
  userId: string;
  onSave: (agent: AgentConfig) => void;
  onCancel: () => void;
}

export const AgentWizard: React.FC<AgentWizardProps> = ({
  initialAgent,
  userId,
  onSave,
  onCancel,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Form State
  const [name, setName] = useState(initialAgent?.name || '');
  const [description, setDescription] = useState(initialAgent?.description || '');
  const [avatar, setAvatar] = useState(initialAgent?.avatar || 'Bot');
  const [category, setCategory] = useState(initialAgent?.category || 'Research');
  const [model, setModel] = useState<ModelId>(initialAgent?.model || 'gemini-3.8-flash');
  const [systemPrompt, setSystemPrompt] = useState(
    initialAgent?.systemPrompt ||
      'You are a highly capable autonomous agent. Reason through user requests step-by-step, invoke appropriate tools to gather real-time data or verify results, and formulate clear, comprehensive deliverables.'
  );
  const [objective, setObjective] = useState(initialAgent?.objective || 'Execute assigned goals with factual accuracy.');
  const [personality, setPersonality] = useState(initialAgent?.personality || 'Analytical, objective, concise, and structured.');
  const [reasoningLevel, setReasoningLevel] = useState<ReasoningLevel>(initialAgent?.reasoningLevel || 'MEDIUM');
  const [maxSteps, setMaxSteps] = useState<number>(initialAgent?.maxSteps || 8);
  const [maxExecutionTime, setMaxExecutionTime] = useState<number>(initialAgent?.maxExecutionTime || 60);
  const [toolIds, setToolIds] = useState<string[]>(
    initialAgent?.toolIds || ['calculator', 'current_time', 'web_search']
  );
  const [knowledgeSources, setKnowledgeSources] = useState<string[]>(initialAgent?.knowledgeSources || []);
  const [memoryEnabled, setMemoryEnabled] = useState<boolean>(initialAgent?.memoryEnabled ?? true);

  const [validationError, setValidationError] = useState<string | null>(null);

  const toggleTool = (toolId: string) => {
    setToolIds((prev) =>
      prev.includes(toolId) ? prev.filter((id) => id !== toolId) : [...prev, toolId]
    );
  };

  const handleNext = () => {
    setValidationError(null);
    if (currentStep === 1) {
      if (!name.trim()) {
        setValidationError('Agent name is required.');
        return;
      }
      if (!description.trim()) {
        setValidationError('Brief description is required.');
        return;
      }
    }
    if (currentStep < 5) {
      setCurrentStep((prev) => prev + 1);
    } else {
      handleFinalSave();
    }
  };

  const handleFinalSave = () => {
    const finalAgent: AgentConfig = {
      id: initialAgent?.id || `agent-${Date.now()}`,
      userId,
      name: name.trim(),
      description: description.trim(),
      avatar,
      category,
      model,
      systemPrompt: systemPrompt.trim(),
      objective: objective.trim(),
      personality: personality.trim(),
      reasoningLevel,
      maxSteps: Number(maxSteps),
      maxExecutionTime: Number(maxExecutionTime),
      toolIds,
      knowledgeSources,
      memoryEnabled,
      createdAt: initialAgent?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onSave(finalAgent);
  };

  const stepsList = [
    { num: 1, label: 'Identity & Persona' },
    { num: 2, label: 'Model & Reasoning' },
    { num: 3, label: 'Tool Permissions' },
    { num: 4, label: 'Execution & Limits' },
    { num: 5, label: 'Review & Deploy' },
  ];

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            {initialAgent?.id ? 'Edit Autonomous Agent' : 'Create Autonomous Agent'}
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Step-by-step configuration wizard for Gemini-powered autonomous workflows.
          </p>
        </div>
        <button
          onClick={onCancel}
          className="px-3.5 py-1.5 text-xs text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
        >
          Cancel
        </button>
      </div>

      {/* Stepper Progress */}
      <div className="flex items-center justify-between relative px-2">
        <div className="absolute left-8 right-8 top-1/2 -translate-y-1/2 h-[2px] bg-slate-800 -z-0" />
        {stepsList.map((step) => {
          const isDone = currentStep > step.num;
          const isCurrent = currentStep === step.num;
          return (
            <div key={step.num} className="relative z-10 flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold font-mono transition-colors ${
                  isDone
                    ? 'bg-emerald-600 text-white'
                    : isCurrent
                    ? 'bg-indigo-600 text-white ring-4 ring-indigo-500/20'
                    : 'bg-slate-900 text-slate-500 border border-slate-700'
                }`}
              >
                {isDone ? <CheckCircle className="w-4 h-4" /> : step.num}
              </div>
              <span
                className={`text-[11px] font-medium mt-1.5 whitespace-nowrap ${
                  isCurrent ? 'text-indigo-400' : isDone ? 'text-slate-300' : 'text-slate-500'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>

      {validationError && (
        <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-800/60 text-xs text-rose-300 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Step 1: Identity & Persona */}
      {currentStep === 1 && (
        <div className="p-6 rounded-xl bg-[#0c1222] border border-slate-800 space-y-5">
          <h2 className="text-base font-semibold text-white">Agent Identity & Role</h2>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Agent Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Deep Web Intelligence Analyst"
              className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Description *</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief summary of what this agent does and when to employ it..."
              className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="Research">Research & Intelligence</option>
                <option value="Engineering">Software Engineering</option>
                <option value="Data & Analytics">Data & Analytics</option>
                <option value="DevOps & Cloud">DevOps & Cloud</option>
                <option value="Operations">Operations & Automation</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Avatar Persona</label>
              <div className="flex gap-2">
                {['Bot', 'Search', 'Database', 'Code2', 'Webhook', 'Sparkles'].map((iconName) => (
                  <button
                    key={iconName}
                    type="button"
                    onClick={() => setAvatar(iconName)}
                    className={`px-3 py-1.5 text-xs font-mono rounded-lg border transition-colors ${
                      avatar === iconName
                        ? 'bg-indigo-600/30 border-indigo-500 text-indigo-300'
                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                    }`}
                  >
                    {iconName}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Model & Reasoning */}
      {currentStep === 2 && (
        <div className="p-6 rounded-xl bg-[#0c1222] border border-slate-800 space-y-5">
          <h2 className="text-base font-semibold text-white">AI Model & Reasoning Engine</h2>

          <div className="space-y-3">
            <label className="block text-xs font-medium text-slate-300">Select Gemini Model</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                {
                  id: 'gemini-3.8-flash',
                  name: 'Gemini 3.8 Flash',
                  tag: 'Recommended',
                  desc: 'Fast, high-throughput model with built-in reasoning and low latency.',
                },
                {
                  id: 'gemini-3.1-flash-lite',
                  name: 'Gemini 3.1 Flash Lite',
                  tag: 'High Velocity',
                  desc: 'Ultra lightweight model for simple parsing and rapid classification.',
                },
                {
                  id: 'gemini-4-argon',
                  name: 'Gemini 4 Argon',
                  tag: 'Advanced STEM',
                  desc: 'Maximum reasoning capacity for high-complexity coding and math.',
                },
              ].map((m) => (
                <div
                  key={m.id}
                  onClick={() => setModel(m.id as ModelId)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    model === m.id
                      ? 'bg-indigo-950/40 border-indigo-500 text-white'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{m.name}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-indigo-400">
                      {m.tag}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">{m.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Reasoning Depth (`thinkingLevel`)
            </label>
            <div className="grid grid-cols-3 gap-3">
              {(['LOW', 'MEDIUM', 'HIGH'] as ReasoningLevel[]).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setReasoningLevel(level)}
                  className={`py-2 text-xs font-medium font-mono rounded-lg border transition-colors ${
                    reasoningLevel === level
                      ? 'bg-indigo-600 text-white border-indigo-500'
                      : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  {level} Reasoning
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 mt-1">
              Balances thinking token deliberation vs latency. HIGH maximizes multi-step tool verification.
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">System Prompt</label>
            <textarea
              rows={4}
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white font-mono leading-relaxed focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Primary Objective</label>
              <input
                type="text"
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Personality & Tone</label>
              <input
                type="text"
                value={personality}
                onChange={(e) => setPersonality(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Tool Permissions */}
      {currentStep === 3 && (
        <div className="p-6 rounded-xl bg-[#0c1222] border border-slate-800 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-white">Available Functional Tools</h2>
            <span className="text-xs text-indigo-400 font-mono">{toolIds.length} Tools Enabled</span>
          </div>
          <p className="text-xs text-slate-400">
            Select the real server-side tools this agent is permitted to execute. Calls are validated and executed by the backend runner.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {AVAILABLE_TOOLS.map((tool) => {
              const isEnabled = toolIds.includes(tool.id);
              return (
                <div
                  key={tool.id}
                  onClick={() => toggleTool(tool.id)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all flex items-start gap-3 ${
                    isEnabled
                      ? 'bg-indigo-950/30 border-indigo-500/80 text-white'
                      : 'bg-slate-900/40 border-slate-800/80 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isEnabled}
                    onChange={() => {}} // handled by parent onClick
                    className="mt-0.5 rounded border-slate-700 text-indigo-600 focus:ring-0 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-white">{tool.name}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-400">
                        {tool.category}
                      </span>
                      {tool.requiresApproval && (
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-950/60 text-amber-400 border border-amber-800/40">
                          Requires Approval
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      {tool.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Step 4: Execution & Limits */}
      {currentStep === 4 && (
        <div className="p-6 rounded-xl bg-[#0c1222] border border-slate-800 space-y-5">
          <h2 className="text-base font-semibold text-white">Execution Boundaries & Memory</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Maximum Tool Calls (Steps Cap)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={2}
                  max={15}
                  value={maxSteps}
                  onChange={(e) => setMaxSteps(Number(e.target.value))}
                  className="flex-1 accent-indigo-500"
                />
                <span className="text-sm font-bold font-mono text-white w-8 tabular-nums">{maxSteps}</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Prevents runaway infinite loops (range: 2–15 steps).</p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Execution Timeout (Seconds)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={15}
                  max={180}
                  step={5}
                  value={maxExecutionTime}
                  onChange={(e) => setMaxExecutionTime(Number(e.target.value))}
                  className="flex-1 accent-indigo-500"
                />
                <span className="text-sm font-bold font-mono text-white w-12 tabular-nums">{maxExecutionTime}s</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Hard kill limit for background task completion.</p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-900/60 border border-slate-800">
              <div>
                <span className="text-xs font-semibold text-white block">Multi-Turn Session Memory</span>
                <span className="text-[11px] text-slate-400">
                  Preserve conversation context and past tool outcomes across multiple interaction turns.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMemoryEnabled(!memoryEnabled)}
                className={`w-11 h-6 rounded-full transition-colors relative ${
                  memoryEnabled ? 'bg-indigo-600' : 'bg-slate-700'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${
                    memoryEnabled ? 'left-6' : 'left-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 5: Review & Deploy */}
      {currentStep === 5 && (
        <div className="p-6 rounded-xl bg-[#0c1222] border border-slate-800 space-y-5">
          <h2 className="text-base font-semibold text-white">Review Configuration</h2>

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">{name}</h3>
                <span className="text-xs text-slate-400">{category}</span>
              </div>
              <span className="text-xs font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-800/40 px-2 py-0.5 rounded">
                {model}
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">{description}</p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 pt-2 text-[11px] text-slate-400 font-mono">
              <div>Reasoning: <span className="text-white">{reasoningLevel}</span></div>
              <div>Max Steps: <span className="text-white">{maxSteps}</span></div>
              <div>Timeout: <span className="text-white">{maxExecutionTime}s</span></div>
              <div>Memory: <span className="text-white">{memoryEnabled ? 'Enabled' : 'Disabled'}</span></div>
            </div>

            <div className="pt-2">
              <span className="text-[11px] font-semibold text-slate-400 block mb-1">Permitted Tools ({toolIds.length}):</span>
              <div className="flex flex-wrap gap-1.5">
                {toolIds.map((tid) => (
                  <span key={tid} className="text-[10px] px-2 py-0.5 bg-slate-800 border border-slate-700 text-slate-300 rounded font-mono">
                    {tid}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Wizard Footer Controls */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-800">
        <button
          onClick={() => setCurrentStep((prev) => Math.max(1, prev - 1))}
          disabled={currentStep === 1}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Previous</span>
        </button>

        <button
          onClick={handleNext}
          className="flex items-center gap-1.5 px-5 py-2 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-sm transition-colors"
        >
          <span>{currentStep === 5 ? 'Deploy & Save Agent' : 'Continue'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
