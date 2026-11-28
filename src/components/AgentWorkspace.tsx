import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Play,
  Square,
  RefreshCw,
  Download,
  Copy,
  Check,
  Bot,
  User as UserIcon,
  Wrench,
  Clock,
  Sparkles,
  Paperclip,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Code,
  FileText,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import { AgentConfig, ExecutionRecord, AgentStatus, ToolCallRecord, ExecutionStep } from '../types/agent';

interface AgentWorkspaceProps {
  agent: AgentConfig;
  userId: string;
  onSaveExecution: (record: ExecutionRecord) => void;
  onBack: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  execution?: ExecutionRecord;
  timestamp: string;
}

export const AgentWorkspace: React.FC<AgentWorkspaceProps> = ({
  agent,
  userId,
  onSaveExecution,
  onBack,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-welcome',
      sender: 'agent',
      text: `Hello! I am ${agent.name}. My objective is: "${agent.objective}". I have access to ${agent.toolIds.length} tools: [${agent.toolIds.join(', ')}]. How can I assist you?`,
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);

  const [inputTask, setInputTask] = useState('');
  const [currentStatus, setCurrentStatus] = useState<AgentStatus>('idle');
  const [activeStepText, setActiveStepText] = useState<string>('');
  const [activeToolName, setActiveToolName] = useState<string>('');
  const [latestExecution, setLatestExecution] = useState<ExecutionRecord | null>(null);
  const [copiedText, setCopiedText] = useState(false);
  const [showTimelineDrawer, setShowTimelineDrawer] = useState(true);
  const [expandedStepIndex, setExpandedStepIndex] = useState<number | null>(null);

  // File attachment simulation
  const [attachedFile, setAttachedFile] = useState<{ name: string; content: string } | null>(null);

  // Human approval modal state
  const [pendingApprovalCall, setPendingApprovalCall] = useState<ToolCallRecord | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, currentStatus, activeStepText]);

  const runTask = async (taskText: string) => {
    if (!taskText.trim() || currentStatus === 'running' || currentStatus === 'using_tool') return;

    const userMsgId = `msg-u-${Date.now()}`;
    const newMsg: ChatMessage = {
      id: userMsgId,
      sender: 'user',
      text: attachedFile
        ? `${taskText.trim()}\n[Attached File: ${attachedFile.name}]`
        : taskText.trim(),
      timestamp: new Date().toLocaleTimeString(),
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputTask('');
    setCurrentStatus('planning');
    setActiveStepText('Formulating execution plan and inspecting permitted tools...');

    abortControllerRef.current = new AbortController();

    const startTime = Date.now();

    try {
      setCurrentStatus('running');
      setActiveStepText(`Executing with ${agent.model}...`);

      const res = await fetch('/api/agents/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: abortControllerRef.current.signal,
        body: JSON.stringify({
          agent,
          taskPrompt: taskText,
          contextData: attachedFile ? { attachedFile: attachedFile } : undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Server-side execution encountered an error.');
      }

      const execRecord: ExecutionRecord = {
        id: `exec-${Date.now()}`,
        userId,
        agentId: agent.id,
        agentName: agent.name,
        taskPrompt: taskText,
        status: data.status === 'completed' ? 'completed' : 'failed',
        steps: data.steps || [],
        toolCalls: data.toolCalls || [],
        finalOutput: data.finalOutput || 'Task completed.',
        durationMs: data.durationMs || Date.now() - startTime,
        tokenUsage: data.tokenUsage,
        createdAt: new Date().toISOString(),
      };

      setLatestExecution(execRecord);
      onSaveExecution(execRecord);
      setCurrentStatus('completed');
      setActiveStepText('');

      const agentResponseMsg: ChatMessage = {
        id: `msg-a-${Date.now()}`,
        sender: 'agent',
        text: data.finalOutput,
        execution: execRecord,
        timestamp: new Date().toLocaleTimeString(),
      };

      setMessages((prev) => [...prev, agentResponseMsg]);
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') {
        setCurrentStatus('cancelled');
        setActiveStepText('Execution stopped by user.');
        setMessages((prev) => [
          ...prev,
          {
            id: `msg-a-${Date.now()}`,
            sender: 'agent',
            text: 'Execution was cancelled by the user.',
            timestamp: new Date().toLocaleTimeString(),
          },
        ]);
      } else {
        const errorMsg = err instanceof Error ? err.message : String(err);
        setCurrentStatus('failed');
        setActiveStepText(`Error: ${errorMsg}`);
        setMessages((prev) => [
          ...prev,
          {
            id: `msg-a-${Date.now()}`,
            sender: 'agent',
            text: `Agent execution failed: ${errorMsg}`,
            timestamp: new Date().toLocaleTimeString(),
          },
        ]);
      }
    } finally {
      abortControllerRef.current = null;
    }
  };

  const stopExecution = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setCurrentStatus('cancelled');
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const handleExport = (format: 'markdown' | 'json') => {
    if (!latestExecution) return;
    let dataStr = '';
    let filename = `${agent.name.toLowerCase().replace(/\s+/g, '_')}_execution.${format === 'json' ? 'json' : 'md'}`;

    if (format === 'json') {
      dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(latestExecution, null, 2));
    } else {
      const mdContent = `# AgentForge Execution Report: ${agent.name}
- **Date**: ${new Date(latestExecution.createdAt).toLocaleString()}
- **Model**: ${agent.model}
- **Status**: ${latestExecution.status}
- **Duration**: ${(latestExecution.durationMs / 1000).toFixed(2)}s
- **Total Tool Calls**: ${latestExecution.toolCalls.length}

## Task Prompt
${latestExecution.taskPrompt}

## Final Output
${latestExecution.finalOutput}

## Tool Timeline
${latestExecution.toolCalls
  .map(
    (tc, i) => `### ${i + 1}. Tool: ${tc.toolName} (${tc.durationMs}ms)
- **Args**: \`${JSON.stringify(tc.args)}\`
- **Result**:
\`\`\`json
${JSON.stringify(tc.result, null, 2)}
\`\`\`
`
  )
  .join('\n')}
`;
      dataStr = 'data:text/markdown;charset=utf-8,' + encodeURIComponent(mdContent);
    }

    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', filename);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setAttachedFile({
          name: file.name,
          content: String(reader.result || ''),
        });
      };
      reader.readAsText(file);
    }
  };

  const getStatusBadge = (status: AgentStatus) => {
    switch (status) {
      case 'running':
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-medium rounded-full bg-indigo-950/80 text-indigo-400 border border-indigo-700/50">
            <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
            <span>Running</span>
          </span>
        );
      case 'planning':
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-medium rounded-full bg-amber-950/80 text-amber-400 border border-amber-700/50">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span>Planning</span>
          </span>
        );
      case 'using_tool':
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-medium rounded-full bg-cyan-950/80 text-cyan-400 border border-cyan-700/50">
            <Wrench className="w-3 h-3 text-cyan-400 animate-spin" />
            <span>Tool: {activeToolName}</span>
          </span>
        );
      case 'completed':
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-medium rounded-full bg-emerald-950/80 text-emerald-400 border border-emerald-700/50">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Completed</span>
          </span>
        );
      case 'failed':
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-medium rounded-full bg-rose-950/80 text-rose-400 border border-rose-700/50">
            <XCircle className="w-3.5 h-3.5" />
            <span>Failed</span>
          </span>
        );
      case 'cancelled':
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-medium rounded-full bg-slate-800 text-slate-400">
            <span>Cancelled</span>
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-medium rounded-full bg-slate-800/80 text-slate-400">
            <span>Ready</span>
          </span>
        );
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#070b14]">
      {/* Main Chat & Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0 border-r border-slate-800">
        {/* Workspace Top Bar */}
        <div className="h-16 px-6 border-b border-slate-800 flex items-center justify-between shrink-0 bg-[#090f1d]">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="text-xs text-slate-400 hover:text-white px-2.5 py-1 rounded bg-slate-800/60 border border-slate-700 transition-colors"
            >
              ← Back
            </button>
            <div className="w-8 h-8 rounded-lg bg-indigo-950 border border-indigo-800 flex items-center justify-center text-indigo-400">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-white tracking-tight">{agent.name}</h2>
                <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/60 border border-cyan-800/40 px-1.5 py-0.2 rounded">
                  {agent.model}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono truncate max-w-sm">
                Objective: {agent.objective}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {getStatusBadge(currentStatus)}

            {currentStatus === 'running' || currentStatus === 'planning' || currentStatus === 'using_tool' ? (
              <button
                onClick={stopExecution}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-medium transition-colors"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Stop</span>
              </button>
            ) : null}

            <button
              onClick={() => setShowTimelineDrawer(!showTimelineDrawer)}
              className={`p-2 rounded-lg border text-xs font-medium transition-colors ${
                showTimelineDrawer
                  ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                  : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-white'
              }`}
              title="Toggle Tool Timeline"
            >
              <Wrench className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Execution Status Notice */}
        {activeStepText && (
          <div className="px-6 py-2 bg-indigo-950/40 border-b border-indigo-900/50 flex items-center justify-between text-xs text-indigo-200 font-mono animate-pulse">
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-indigo-400 animate-spin" />
              <span>{activeStepText}</span>
            </div>
          </div>
        )}

        {/* Messages Stream */}
        <div className="flex-1 p-6 overflow-y-auto space-y-5">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3.5 max-w-3xl ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
            >
              <div
                className={`w-7 h-7 rounded-lg shrink-0 flex items-center justify-center text-xs ${
                  msg.sender === 'user'
                    ? 'bg-slate-700 text-slate-200'
                    : 'bg-indigo-600 text-white shadow-sm'
                }`}
              >
                {msg.sender === 'user' ? <UserIcon className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
              </div>

              <div
                className={`p-4 rounded-xl text-xs leading-relaxed space-y-2 max-w-2xl ${
                  msg.sender === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-[#0f172a] border border-slate-800 text-slate-200'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] opacity-75 pb-1 border-b border-white/10 font-mono">
                  <span>{msg.sender === 'user' ? 'Operator' : agent.name}</span>
                  <span>{msg.timestamp}</span>
                </div>

                <div className="whitespace-pre-wrap">{msg.text}</div>

                {msg.execution && msg.execution.toolCalls?.length > 0 && (
                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                    <span className="text-[11px] text-indigo-300 font-mono">
                      Executed {msg.execution.toolCalls.length} tool calls in {(msg.execution.durationMs / 1000).toFixed(2)}s
                    </span>
                    <button
                      onClick={() => setLatestExecution(msg.execution!)}
                      className="text-[11px] text-cyan-400 hover:underline font-mono"
                    >
                      Inspect Timeline →
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={chatBottomRef} />
        </div>

        {/* Attached file chip */}
        {attachedFile && (
          <div className="px-6 py-2 bg-slate-900 border-t border-slate-800 flex items-center justify-between text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-400" />
              <span>Attached: {attachedFile.name}</span>
            </div>
            <button
              onClick={() => setAttachedFile(null)}
              className="text-xs text-slate-500 hover:text-rose-400"
            >
              Remove
            </button>
          </div>
        )}

        {/* Input Bar */}
        <div className="p-4 border-t border-slate-800 bg-[#090f1d]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runTask(inputTask);
            }}
            className="flex items-end gap-2 bg-[#0c1222] border border-slate-700/80 rounded-xl p-2 focus-within:border-indigo-500 transition-colors"
          >
            <label className="p-2 text-slate-400 hover:text-slate-200 cursor-pointer rounded-lg hover:bg-slate-800 transition-colors shrink-0">
              <Paperclip className="w-4 h-4" />
              <input type="file" className="hidden" onChange={handleFileAttach} />
            </label>

            <textarea
              rows={2}
              value={inputTask}
              onChange={(e) => setInputTask(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  runTask(inputTask);
                }
              }}
              placeholder={`Instruct ${agent.name} (e.g., "Research latest 2026 data and calculate growth percentage")...`}
              className="flex-1 bg-transparent border-0 text-xs text-white placeholder-slate-500 focus:outline-none resize-none px-2 py-1"
            />

            <button
              type="submit"
              disabled={!inputTask.trim() || currentStatus === 'running' || currentStatus === 'using_tool'}
              className="p-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg transition-colors shrink-0 shadow-sm"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 font-mono">
            <span>Press Enter to dispatch. Shift+Enter for newline.</span>
            <span>Permitted Tools: {agent.toolIds.join(', ')}</span>
          </div>
        </div>
      </div>

      {/* Right Tool Timeline & Trace Drawer */}
      {showTimelineDrawer && (
        <div className="w-96 bg-[#080d19] border-l border-slate-800 flex flex-col shrink-0">
          <div className="h-16 px-5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wrench className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-semibold text-white">Execution Trace</h3>
            </div>

            {latestExecution && (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleExport('markdown')}
                  title="Export Markdown"
                  className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded text-xs transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleCopy(latestExecution.finalOutput || '')}
                  title="Copy Output"
                  className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded text-xs transition-colors"
                >
                  {copiedText ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {!latestExecution ? (
              <div className="text-center py-12">
                <Clock className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-xs text-slate-400">No active execution trace yet.</p>
                <p className="text-[11px] text-slate-400 mt-1">Send a task in the workspace to inspect server tool calls.</p>
              </div>
            ) : (
              <>
                {/* Metrics pill summary */}
                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Status</span>
                    <span className="font-mono text-emerald-400 capitalize">{latestExecution.status}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Duration</span>
                    <span className="font-mono text-white">{(latestExecution.durationMs / 1000).toFixed(2)}s</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Total Tool Calls</span>
                    <span className="font-mono text-cyan-400">{latestExecution.toolCalls?.length || 0}</span>
                  </div>
                  {latestExecution.tokenUsage && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Tokens</span>
                      <span className="font-mono text-indigo-300">
                        {latestExecution.tokenUsage.totalTokens} tokens
                      </span>
                    </div>
                  )}
                </div>

                {/* Steps Timeline */}
                <div className="space-y-2">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider font-mono block">
                    Execution Steps ({latestExecution.steps?.length || 0})
                  </span>

                  {latestExecution.steps?.map((step, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-lg bg-[#0c1222] border border-slate-800 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-mono text-indigo-400">Step {step.stepIndex} · {step.type}</span>
                        <span className="text-slate-400 font-mono text-[10px]">
                          {new Date(step.timestamp).toLocaleTimeString()}
                        </span>
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed font-sans">{step.content}</p>

                      {step.toolCall && (
                        <div className="mt-2 pt-2 border-t border-slate-800/80">
                          <button
                            onClick={() =>
                              setExpandedStepIndex(expandedStepIndex === idx ? null : idx)
                            }
                            className="flex items-center justify-between w-full text-[11px] text-cyan-400 font-mono hover:underline"
                          >
                            <span>Payload: {step.toolCall.toolName} ({step.toolCall.durationMs}ms)</span>
                            {expandedStepIndex === idx ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                          </button>

                          {expandedStepIndex === idx && (
                            <div className="mt-2 space-y-2">
                              <div>
                                <span className="text-[10px] text-slate-400 font-mono block">Inputs:</span>
                                <pre className="p-2 rounded bg-black/60 border border-slate-800 text-[10px] text-slate-300 overflow-x-auto font-mono">
                                  {JSON.stringify(step.toolCall.args, null, 2)}
                                </pre>
                              </div>
                              <div>
                                <span className="text-[10px] text-slate-400 font-mono block">Output:</span>
                                <pre className="p-2 rounded bg-black/60 border border-slate-800 text-[10px] text-emerald-300 overflow-x-auto font-mono">
                                  {JSON.stringify(step.toolCall.result, null, 2)}
                                </pre>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Retry action */}
                <button
                  onClick={() => runTask(latestExecution.taskPrompt)}
                  className="w-full flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-700"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retry Execution</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
