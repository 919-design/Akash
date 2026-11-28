export type ModelId = 'gemini-3.8-flash' | 'gemini-3.1-flash-lite' | 'gemini-4-argon';

export type ReasoningLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export type AgentStatus = 'idle' | 'planning' | 'running' | 'using_tool' | 'waiting_approval' | 'completed' | 'failed' | 'cancelled';

export interface ToolDefinition {
  id: string;
  name: string;
  description: string;
  category: 'core' | 'data' | 'system' | 'web';
  parameters: {
    type: string;
    properties: Record<string, {
      type: string;
      description: string;
      enum?: string[];
      required?: boolean;
    }>;
    required: string[];
  };
  requiresApproval?: boolean;
  requiresApiKey?: boolean;
  apiKeyName?: string;
}

export interface AgentConfig {
  id: string;
  userId: string;
  name: string;
  description: string;
  avatar: string;
  category: string;
  model: ModelId;
  systemPrompt: string;
  objective: string;
  personality: string;
  reasoningLevel: ReasoningLevel;
  maxSteps: number;
  maxExecutionTime: number; // in seconds
  toolIds: string[];
  knowledgeSources: string[];
  memoryEnabled: boolean;
  requiresApprovalForTools?: string[];
  isTemplate?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ToolCallRecord {
  id: string;
  toolId: string;
  toolName: string;
  args: Record<string, unknown>;
  result?: unknown;
  error?: string;
  durationMs: number;
  status: 'pending' | 'success' | 'failed' | 'waiting_approval' | 'rejected';
  timestamp: string;
}

export interface ExecutionStep {
  stepIndex: number;
  type: 'thought' | 'tool_call' | 'tool_result' | 'output' | 'error';
  content: string;
  toolCall?: ToolCallRecord;
  timestamp: string;
}

export interface ExecutionRecord {
  id: string;
  userId: string;
  agentId: string;
  agentName: string;
  workflowId?: string;
  taskPrompt: string;
  status: AgentStatus;
  steps: ExecutionStep[];
  toolCalls: ToolCallRecord[];
  finalOutput?: string;
  error?: string;
  durationMs: number;
  tokenUsage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  createdAt: string;
}

export interface WorkflowNode {
  id: string;
  type: 'start' | 'agent' | 'tool' | 'condition' | 'data_input' | 'data_output' | 'end';
  label: string;
  x: number;
  y: number;
  data: {
    agentId?: string;
    toolId?: string;
    conditionType?: 'contains' | 'equals' | 'greater_than' | 'regex';
    conditionValue?: string;
    promptTemplate?: string;
    inputPayload?: string;
    outputKey?: string;
  };
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: 'output' | 'true' | 'false';
  targetHandle?: 'input';
  label?: string;
}

export interface WorkflowConfig {
  id: string;
  userId: string;
  name: string;
  description: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  createdAt: string;
  updatedAt: string;
}

export interface MultiAgentTeamMember {
  agentId: string;
  role: string;
  objective: string;
  assignedOrder: number;
}

export interface MultiAgentTask {
  teamId: string;
  taskPrompt: string;
  members: MultiAgentTeamMember[];
  maxRounds: number;
}

export interface KnowledgeDocument {
  id: string;
  userId: string;
  agentId?: string;
  title: string;
  fileName: string;
  fileType: string;
  size: number;
  content: string;
  wordCount: number;
  createdAt: string;
}

export interface UserSettings {
  userId: string;
  defaultModel: ModelId;
  maxExecutionTime: number;
  requireApprovalForHttp: boolean;
  theme: 'dark' | 'light';
  notificationsEnabled: boolean;
  updatedAt: string;
}
