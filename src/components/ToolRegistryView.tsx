import React, { useState } from 'react';
import {
  Wrench,
  Play,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Code2,
  Globe,
  Database,
  Calculator,
  Terminal,
  Webhook,
  FileSearch,
  ExternalLink,
  Info,
} from 'lucide-react';
import { AVAILABLE_TOOLS } from '../lib/toolsRegistry';
import { ToolDefinition } from '../types/agent';

export const ToolRegistryView: React.FC = () => {
  const [selectedTool, setSelectedTool] = useState<ToolDefinition | null>(null);
  const [testArgs, setTestArgs] = useState<string>('{}');
  const [testOutput, setTestOutput] = useState<string | null>(null);
  const [isTesting, setIsTesting] = useState(false);

  const getToolIcon = (id: string) => {
    switch (id) {
      case 'calculator':
        return <Calculator className="w-5 h-5 text-indigo-400" />;
      case 'current_time':
        return <Clock className="w-5 h-5 text-cyan-400" />;
      case 'web_search':
        return <Globe className="w-5 h-5 text-emerald-400" />;
      case 'document_reader':
        return <FileSearch className="w-5 h-5 text-blue-400" />;
      case 'knowledge_search':
        return <Database className="w-5 h-5 text-amber-400" />;
      case 'structured_data_processor':
        return <Database className="w-5 h-5 text-purple-400" />;
      case 'code_generator':
        return <Code2 className="w-5 h-5 text-indigo-400" />;
      case 'safe_code_runner':
        return <Terminal className="w-5 h-5 text-emerald-400" />;
      case 'http_request':
        return <Webhook className="w-5 h-5 text-rose-400" />;
      default:
        return <Wrench className="w-5 h-5 text-slate-400" />;
    }
  };

  const openTestModal = (tool: ToolDefinition) => {
    setSelectedTool(tool);
    setTestOutput(null);

    // Provide pre-populated sample test args
    const sampleArgs: Record<string, unknown> = {};
    if (tool.id === 'calculator') {
      sampleArgs.expression = 'sqrt(256) * 12 + (500 / 2)';
    } else if (tool.id === 'current_time') {
      sampleArgs.timezone = 'America/New_York';
    } else if (tool.id === 'web_search') {
      sampleArgs.query = 'Next generation AI agent architectures 2026';
      sampleArgs.maxResults = 3;
    } else if (tool.id === 'safe_code_runner') {
      sampleArgs.code = 'const numbers = [12, 45, 68, 23, 91];\nconsole.log("Input numbers:", numbers);\nreturn {\n  count: numbers.length,\n  max: Math.max(...numbers),\n  average: numbers.reduce((a, b) => a + b, 0) / numbers.length\n};';
    } else if (tool.id === 'structured_data_processor') {
      sampleArgs.operation = 'filter';
      sampleArgs.data = JSON.stringify([{ id: 1, name: 'Agent Alpha', tier: 'High' }, { id: 2, name: 'Agent Beta', tier: 'Medium' }]);
      sampleArgs.criteria = 'Alpha';
    } else if (tool.id === 'http_request') {
      sampleArgs.url = 'https://httpbin.org/get';
      sampleArgs.method = 'GET';
    } else {
      sampleArgs.query = 'energy density';
    }

    setTestArgs(JSON.stringify(sampleArgs, null, 2));
  };

  const runTestCall = async () => {
    if (!selectedTool) return;
    setIsTesting(true);
    setTestOutput(null);

    try {
      let parsedArgs = {};
      try {
        parsedArgs = JSON.parse(testArgs);
      } catch {
        throw new Error('Test arguments must be valid JSON');
      }

      // Execute via backend agent execution runner
      const res = await fetch('/api/agents/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent: {
            id: 'tool-tester',
            name: 'Tool Testing Prober',
            model: 'gemini-3.8-flash',
            toolIds: [selectedTool.id],
          },
          taskPrompt: `Execute the ${selectedTool.id} tool with the following arguments: ${testArgs}`,
        }),
      });

      const data = await res.json();
      const toolCall = data.toolCalls?.find((tc: { toolId: string }) => tc.toolId === selectedTool.id);
      if (toolCall) {
        setTestOutput(JSON.stringify(toolCall.result || toolCall, null, 2));
      } else {
        setTestOutput(JSON.stringify(data.finalOutput || data, null, 2));
      }
    } catch (err: unknown) {
      setTestOutput(`Error: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-3">
            <Wrench className="w-6 h-6 text-indigo-400" />
            <span>Connected Tool Integrations</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Registry of verified server-side execution tools with sandboxed runtime and security boundaries.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-3 py-1.5 rounded-lg">
          <ShieldCheck className="w-4 h-4" />
          <span>9 Functional Tools Online</span>
        </div>
      </div>

      {/* Grid of Tools */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {AVAILABLE_TOOLS.map((tool) => (
          <div
            key={tool.id}
            className="p-5 rounded-xl bg-[#0c1222] border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between group shadow-sm"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
                    {getToolIcon(tool.id)}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white group-hover:text-indigo-300 transition-colors">
                      {tool.name}
                    </h3>
                    <span className="text-[11px] font-mono text-slate-400 block">{tool.id}</span>
                  </div>
                </div>

                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-2 py-0.5 rounded">
                  Active
                </span>
              </div>

              <p className="text-xs text-slate-400 mt-3 line-clamp-2 leading-relaxed">
                {tool.description}
              </p>

              <div className="mt-4 p-2.5 rounded-lg bg-slate-900/60 border border-slate-800/80 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-mono block">Required Parameters</span>
                <span className="text-xs text-slate-300 font-mono">
                  {tool.parameters.required.length > 0
                    ? tool.parameters.required.join(', ')
                    : 'None (Optional args)'}
                </span>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-mono capitalize">Category: {tool.category}</span>
              <button
                onClick={() => openTestModal(tool)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 rounded-lg text-xs font-medium transition-colors"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>Test Execution</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Security Policies Card */}
      <div className="p-6 rounded-xl bg-[#090f1e] border border-slate-800 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <span>Execution Security & Boundary Guarantees</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-400">
          <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
            <span className="font-semibold text-slate-200 block">Isolated Code Sandbox</span>
            <p>JavaScript code is evaluated in an isolated Node.js VM context with no filesystem, process, or network socket access and a 2000ms CPU timeout.</p>
          </div>

          <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
            <span className="font-semibold text-slate-200 block">Strict SSRF Prevention</span>
            <p>Outbound HTTP API calls are strictly verified to prohibit private loopbacks (127.0.0.1, 10.x, 192.168.x, 169.254.x) and metadata endpoints.</p>
          </div>

          <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-1">
            <span className="font-semibold text-slate-200 block">Human Operator Gate</span>
            <p>Tools with external side-effects (e.g., HTTP POST/PUT, external state changes) prompt the operator before dispatching.</p>
          </div>
        </div>
      </div>

      {/* Test Modal */}
      {selectedTool && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0c1222] border border-slate-800 rounded-xl p-6 max-w-xl w-full space-y-4 shadow-xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                {getToolIcon(selectedTool.id)}
                <h3 className="text-sm font-bold text-white">Test Tool: {selectedTool.name}</h3>
              </div>
              <button
                onClick={() => setSelectedTool(null)}
                className="text-slate-400 hover:text-white text-xs px-2 py-1"
              >
                Close
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">JSON Input Arguments</label>
              <textarea
                rows={5}
                value={testArgs}
                onChange={(e) => setTestArgs(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white font-mono leading-relaxed focus:outline-none focus:border-indigo-500"
              />
            </div>

            <button
              onClick={runTestCall}
              disabled={isTesting}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-xs font-medium transition-colors"
            >
              {isTesting ? 'Dispatching Tool Run...' : 'Execute Test Run'}
            </button>

            {testOutput && (
              <div className="space-y-1 pt-2">
                <span className="text-[11px] font-semibold text-emerald-400 font-mono">Execution Output</span>
                <pre className="p-3 rounded bg-black/70 border border-slate-800 text-[10px] text-slate-200 overflow-x-auto font-mono max-h-48 whitespace-pre-wrap">
                  {testOutput}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
