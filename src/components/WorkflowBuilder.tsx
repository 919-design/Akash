import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  Save,
  Plus,
  Trash2,
  Sliders,
  Sparkles,
  Bot,
  Wrench,
  HelpCircle,
  Database,
  ArrowRight,
  CheckCircle2,
  Clock,
  Layers,
  RotateCcw,
} from 'lucide-react';
import { WorkflowConfig, WorkflowNode, WorkflowEdge, AgentConfig } from '../types/agent';
import { AVAILABLE_TOOLS } from '../lib/toolsRegistry';

interface WorkflowBuilderProps {
  workflow: WorkflowConfig;
  agents: AgentConfig[];
  userId: string;
  onSaveWorkflow: (workflow: WorkflowConfig) => void;
}

export const WorkflowBuilder: React.FC<WorkflowBuilderProps> = ({
  workflow: initialWorkflow,
  agents,
  userId,
  onSaveWorkflow,
}) => {
  const [workflow, setWorkflow] = useState<WorkflowConfig>(initialWorkflow);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Edge creation state
  const [connectingSourceId, setConnectingSourceId] = useState<string | null>(null);

  // Execution state
  const [isExecuting, setIsExecuting] = useState(false);
  const [nodeExecutionStates, setNodeExecutionStates] = useState<
    Record<string, { status: 'pending' | 'running' | 'success' | 'failed'; output?: unknown; durationMs?: number }>
  >({});
  const [finalExecutionPayload, setFinalExecutionPayload] = useState<unknown>(null);
  const [executionLogs, setExecutionLogs] = useState<string[]>([]);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState(false);

  const canvasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setWorkflow(initialWorkflow);
  }, [initialWorkflow]);

  const selectedNode = workflow.nodes.find((n) => n.id === selectedNodeId);

  // Handle Dragging
  const handleMouseDownNode = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();
    setSelectedNodeId(nodeId);
    setDraggingNodeId(nodeId);
    const node = workflow.nodes.find((n) => n.id === nodeId);
    if (node && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      setDragOffset({
        x: e.clientX - rect.left - node.x,
        y: e.clientY - rect.top - node.y,
      });
    }
  };

  const handleMouseMoveCanvas = (e: React.MouseEvent) => {
    if (!draggingNodeId || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const newX = Math.max(20, Math.min(rect.width - 200, e.clientX - rect.left - dragOffset.x));
    const newY = Math.max(20, Math.min(rect.height - 100, e.clientY - rect.top - dragOffset.y));

    setWorkflow((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) => (n.id === draggingNodeId ? { ...n, x: newX, y: newY } : n)),
    }));
  };

  const handleMouseUpCanvas = () => {
    setDraggingNodeId(null);
  };

  // Node creation
  const addNode = (type: WorkflowNode['type']) => {
    const id = `node-${Date.now()}`;
    const defaultLabels: Record<WorkflowNode['type'], string> = {
      start: 'Trigger Input',
      agent: 'AI Specialist Agent',
      tool: 'Functional Tool',
      condition: 'Logical Gate',
      data_input: 'Data Payload',
      data_output: 'Processed Output',
      end: 'Final Delivery',
    };

    const newNode: WorkflowNode = {
      id,
      type,
      label: defaultLabels[type],
      x: 100 + (workflow.nodes.length % 4) * 60,
      y: 120 + (workflow.nodes.length % 3) * 60,
      data: {
        agentId: agents[0]?.id,
        toolId: AVAILABLE_TOOLS[0]?.id,
        conditionType: 'contains',
        conditionValue: '',
      },
    };

    setWorkflow((prev) => ({
      ...prev,
      nodes: [...prev.nodes, newNode],
    }));
    setSelectedNodeId(id);
  };

  const deleteNode = (nodeId: string) => {
    setWorkflow((prev) => ({
      ...prev,
      nodes: prev.nodes.filter((n) => n.id !== nodeId),
      edges: prev.edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
    }));
    if (selectedNodeId === nodeId) setSelectedNodeId(null);
  };

  // Connection creation
  const handlePortClick = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();
    if (!connectingSourceId) {
      setConnectingSourceId(nodeId);
    } else {
      if (connectingSourceId !== nodeId) {
        // Create edge
        const edgeId = `edge-${connectingSourceId}-${nodeId}`;
        const exists = workflow.edges.some((edge) => edge.source === connectingSourceId && edge.target === nodeId);
        if (!exists) {
          const newEdge: WorkflowEdge = {
            id: edgeId,
            source: connectingSourceId,
            target: nodeId,
          };
          setWorkflow((prev) => ({
            ...prev,
            edges: [...prev.edges, newEdge],
          }));
        }
      }
      setConnectingSourceId(null);
    }
  };

  const deleteEdge = (edgeId: string) => {
    setWorkflow((prev) => ({
      ...prev,
      edges: prev.edges.filter((e) => e.id !== edgeId),
    }));
  };

  // Node update
  const updateSelectedNodeData = (key: string, val: unknown) => {
    if (!selectedNodeId) return;
    setWorkflow((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) =>
        n.id === selectedNodeId ? { ...n, data: { ...n.data, [key]: val } } : n
      ),
    }));
  };

  const updateSelectedNodeLabel = (label: string) => {
    if (!selectedNodeId) return;
    setWorkflow((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) => (n.id === selectedNodeId ? { ...n, label } : n)),
    }));
  };

  // Execute Workflow
  const handleExecuteWorkflow = async () => {
    setIsExecuting(true);
    setExecutionLogs([]);
    setFinalExecutionPayload(null);

    // Initial state: set all nodes to pending
    const initialStates: Record<string, { status: 'pending' | 'running' | 'success' | 'failed' }> = {};
    workflow.nodes.forEach((n) => {
      initialStates[n.id] = { status: 'pending' };
    });
    setNodeExecutionStates(initialStates);

    try {
      const res = await fetch('/api/workflows/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workflow,
          initialPayload: workflow.nodes.find((n) => n.type === 'start')?.data.inputPayload || 'Execute automated research pipeline',
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Workflow execution failed');
      }

      setNodeExecutionStates(data.nodeExecutionStates || {});
      setFinalExecutionPayload(data.finalPayload);
      setExecutionLogs([
        `Workflow "${workflow.name}" completed in ${(data.durationMs / 1000).toFixed(2)}s.`,
        `Processed ${Object.keys(data.nodeExecutionStates || {}).length} nodes sequentially.`,
      ]);
    } catch (err: unknown) {
      const errStr = err instanceof Error ? err.message : String(err);
      setExecutionLogs((prev) => [...prev, `Execution error: ${errStr}`]);
    } finally {
      setIsExecuting(false);
    }
  };

  const handleSave = () => {
    onSaveWorkflow(workflow);
    setSaveSuccessMessage(true);
    setTimeout(() => setSaveSuccessMessage(false), 2000);
  };

  // Render SVG connection curve
  const renderEdge = (edge: WorkflowEdge) => {
    const sourceNode = workflow.nodes.find((n) => n.id === edge.source);
    const targetNode = workflow.nodes.find((n) => n.id === edge.target);
    if (!sourceNode || !targetNode) return null;

    const x1 = sourceNode.x + 180;
    const y1 = sourceNode.y + 40;
    const x2 = targetNode.x;
    const y2 = targetNode.y + 40;

    const dx = Math.abs(x2 - x1) * 0.5;
    const pathD = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;

    return (
      <g key={edge.id} className="cursor-pointer group" onClick={() => deleteEdge(edge.id)}>
        <path
          d={pathD}
          fill="none"
          stroke="#4f46e5"
          strokeWidth="2.5"
          className="transition-colors group-hover:stroke-rose-500"
        />
        <circle cx={(x1 + x2) / 2} cy={(y1 + y2) / 2} r="4" fill="#818cf8" />
      </g>
    );
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#070b14]">
      {/* Top Toolbar */}
      <div className="h-16 px-6 border-b border-slate-800 bg-[#090f1d] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <input
            type="text"
            value={workflow.name}
            onChange={(e) => setWorkflow({ ...workflow, name: e.target.value })}
            className="text-sm font-bold text-white bg-transparent border-b border-transparent hover:border-slate-700 focus:border-indigo-500 focus:outline-none px-1 py-0.5"
          />
          <span className="text-[11px] text-slate-400 font-mono">
            {workflow.nodes.length} Nodes · {workflow.edges.length} Connections
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-medium transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saveSuccessMessage ? 'Saved!' : 'Save Workflow'}</span>
          </button>

          <button
            onClick={handleExecuteWorkflow}
            disabled={isExecuting}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-xs font-medium shadow-sm transition-colors"
          >
            {isExecuting ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Executing...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Execute Workflow</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Canvas + Inspector */}
      <div className="flex-1 flex min-h-0 relative">
        {/* Node Palette Bar (Left overlay) */}
        <div className="w-52 p-4 bg-[#090f1d] border-r border-slate-800 flex flex-col gap-2 shrink-0 z-10 overflow-y-auto">
          <span className="text-[11px] font-semibold text-slate-400 font-mono uppercase tracking-wider mb-1">
            Add Nodes
          </span>

          {[
            { type: 'start', label: 'Start Trigger', icon: Play, desc: 'Initial task or payload' },
            { type: 'agent', label: 'AI Agent', icon: Bot, desc: 'Autonomous reasoning' },
            { type: 'tool', label: 'Tool Node', icon: Wrench, desc: 'Execute real backend tool' },
            { type: 'condition', label: 'Condition', icon: HelpCircle, desc: 'Branching logic' },
            { type: 'data_input', label: 'Data Input', icon: Database, desc: 'Context / tabular data' },
            { type: 'end', label: 'End / Publish', icon: CheckCircle2, desc: 'Final deliverable' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.type}
                onClick={() => addNode(item.type as WorkflowNode['type'])}
                className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-800/60 text-left transition-colors group"
              >
                <Icon className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
                <div>
                  <span className="text-xs font-medium text-slate-200 block group-hover:text-white">
                    {item.label}
                  </span>
                  <span className="text-[10px] text-slate-400 block line-clamp-1">{item.desc}</span>
                </div>
              </button>
            );
          })}

          <div className="mt-auto pt-4 border-t border-slate-800 text-[11px] text-slate-400 space-y-1">
            <p>• Click right port, then click next node's left port to connect.</p>
            <p>• Drag nodes to arrange graph layout.</p>
          </div>
        </div>

        {/* Canvas Area */}
        <div
          ref={canvasRef}
          onMouseMove={handleMouseMoveCanvas}
          onMouseUp={handleMouseUpCanvas}
          onClick={() => setSelectedNodeId(null)}
          className="flex-1 bg-[#060a13] relative overflow-hidden select-none cursor-crosshair"
          style={{
            backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)`,
            backgroundSize: '24px 24px',
          }}
        >
          {/* SVG Connection Layer */}
          <svg className="absolute inset-0 w-full h-full pointer-events-auto">
            {workflow.edges.map(renderEdge)}
          </svg>

          {/* Render Nodes */}
          {workflow.nodes.map((node) => {
            const isSelected = selectedNodeId === node.id;
            const executionState = nodeExecutionStates[node.id];
            const isConnectingSource = connectingSourceId === node.id;

            return (
              <div
                key={node.id}
                onMouseDown={(e) => handleMouseDownNode(e, node.id)}
                style={{
                  transform: `translate(${node.x}px, ${node.y}px)`,
                  width: '180px',
                }}
                className={`absolute rounded-xl border p-3 cursor-move shadow-md transition-all ${
                  isSelected
                    ? 'ring-2 ring-indigo-500 border-indigo-400 bg-[#0e162b]'
                    : executionState?.status === 'running'
                    ? 'border-amber-400 ring-2 ring-amber-400/30 bg-[#161d31] animate-pulse'
                    : executionState?.status === 'success'
                    ? 'border-emerald-500/80 bg-[#0a1728]'
                    : 'border-slate-800 bg-[#0c1222] hover:border-slate-700'
                }`}
              >
                {/* Left Input Port */}
                <div
                  onClick={(e) => handlePortClick(e, node.id)}
                  title="Connect to this node"
                  className={`absolute -left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-slate-900 cursor-pointer transition-colors ${
                    isConnectingSource
                      ? 'bg-amber-400 animate-ping'
                      : 'bg-indigo-500 hover:bg-cyan-400'
                  }`}
                />

                {/* Node Header */}
                <div className="flex items-center justify-between text-xs font-semibold text-white mb-1">
                  <span className="truncate">{node.label}</span>
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                    {node.type}
                  </span>
                </div>

                <div className="text-[11px] text-slate-400 truncate">
                  {node.type === 'agent' && (agents.find((a) => a.id === node.data.agentId)?.name || 'Agent')}
                  {node.type === 'tool' && (node.data.toolId || 'Tool')}
                  {node.type === 'condition' && `${node.data.conditionType || 'contains'}`}
                  {node.type === 'start' && 'Trigger'}
                  {node.type === 'end' && 'Output'}
                </div>

                {executionState && (
                  <div className="mt-2 pt-1 border-t border-slate-800 flex items-center justify-between text-[10px] font-mono">
                    <span
                      className={
                        executionState.status === 'success'
                          ? 'text-emerald-400'
                          : executionState.status === 'failed'
                          ? 'text-rose-400'
                          : 'text-amber-400'
                      }
                    >
                      {executionState.status}
                    </span>
                    {executionState.durationMs && <span>{executionState.durationMs}ms</span>}
                  </div>
                )}

                {/* Right Output Port */}
                <div
                  onClick={(e) => handlePortClick(e, node.id)}
                  title="Connect from this node"
                  className={`absolute -right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-slate-900 cursor-pointer transition-colors ${
                    isConnectingSource ? 'bg-amber-400' : 'bg-cyan-500 hover:bg-indigo-400'
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Right Inspector Panel */}
        <div className="w-80 bg-[#090f1d] border-l border-slate-800 p-5 flex flex-col shrink-0 overflow-y-auto">
          {selectedNode ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h3 className="text-sm font-semibold text-white">Node Inspector</h3>
                <button
                  onClick={() => deleteNode(selectedNode.id)}
                  className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded transition-colors"
                  title="Delete Node"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Node Title</label>
                <input
                  type="text"
                  value={selectedNode.label}
                  onChange={(e) => updateSelectedNodeLabel(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              {selectedNode.type === 'agent' && (
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Select Agent</label>
                  <select
                    value={selectedNode.data.agentId}
                    onChange={(e) => updateSelectedNodeData('agentId', e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  >
                    {agents.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.model})
                      </option>
                    ))}
                  </select>

                  <div className="mt-3">
                    <label className="block text-xs font-medium text-slate-300 mb-1">Prompt Template</label>
                    <textarea
                      rows={3}
                      value={selectedNode.data.promptTemplate || ''}
                      onChange={(e) => updateSelectedNodeData('promptTemplate', e.target.value)}
                      placeholder="e.g. Analyze input data and extract 3 key takeaways"
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              )}

              {selectedNode.type === 'tool' && (
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Target Tool</label>
                  <select
                    value={selectedNode.data.toolId}
                    onChange={(e) => updateSelectedNodeData('toolId', e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  >
                    {AVAILABLE_TOOLS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.category})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {selectedNode.type === 'start' && (
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Initial Trigger Input</label>
                  <textarea
                    rows={4}
                    value={selectedNode.data.inputPayload || ''}
                    onChange={(e) => updateSelectedNodeData('inputPayload', e.target.value)}
                    placeholder="Provide the task or context payload that starts the workflow..."
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              )}

              {selectedNode.type === 'condition' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Condition Rule</label>
                    <select
                      value={selectedNode.data.conditionType || 'contains'}
                      onChange={(e) => updateSelectedNodeData('conditionType', e.target.value)}
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200"
                    >
                      <option value="contains">Payload Contains Text</option>
                      <option value="equals">Exact String Match</option>
                      <option value="greater_than">Numeric Greater Than</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Comparison Value</label>
                    <input
                      type="text"
                      value={selectedNode.data.conditionValue || ''}
                      onChange={(e) => updateSelectedNodeData('conditionValue', e.target.value)}
                      placeholder="e.g. SUCCESS or 100"
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white"
                    />
                  </div>
                </div>
              )}

              {/* Execution output for selected node if present */}
              {Boolean(nodeExecutionStates[selectedNode.id]?.output) && (
                <div className="pt-3 border-t border-slate-800">
                  <span className="text-[11px] font-semibold text-emerald-400 block mb-1">
                    Node Step Output:
                  </span>
                  <pre className="p-2.5 rounded bg-black/60 border border-slate-800 text-[10px] text-slate-300 overflow-x-auto font-mono max-h-48">
                    {typeof nodeExecutionStates[selectedNode.id].output === 'object'
                      ? JSON.stringify(nodeExecutionStates[selectedNode.id].output, null, 2)
                      : String(nodeExecutionStates[selectedNode.id].output)}
                  </pre>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-white">Workflow Telemetry</h3>
              <p className="text-xs text-slate-400">
                Click any node on the canvas to configure parameters, or click Execute Workflow to run the pipeline.
              </p>

              {executionLogs.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <span className="text-[11px] font-semibold text-slate-300 font-mono">Run Logs</span>
                  <div className="p-2.5 rounded bg-black/50 border border-slate-800 text-[10px] text-slate-300 font-mono space-y-1">
                    {executionLogs.map((log, i) => (
                      <div key={i}>• {log}</div>
                    ))}
                  </div>
                </div>
              )}

              {Boolean(finalExecutionPayload) && (
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <span className="text-[11px] font-semibold text-emerald-400 font-mono">Final Pipeline Output</span>
                  <pre className="p-3 rounded bg-black/60 border border-slate-800 text-[10px] text-slate-200 overflow-x-auto font-mono max-h-64 whitespace-pre-wrap">
                    {typeof finalExecutionPayload === 'object'
                      ? JSON.stringify(finalExecutionPayload, null, 2)
                      : String(finalExecutionPayload)}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
