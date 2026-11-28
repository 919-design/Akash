import {
  collection,
  doc,
  setDoc,
  getDocs,
  deleteDoc,
  query,
  orderBy,
  limit,
} from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from './firebase';
import {
  AgentConfig,
  WorkflowConfig,
  ExecutionRecord,
  KnowledgeDocument,
  UserSettings,
} from '../types/agent';
import { PRESET_AGENT_TEMPLATES } from './toolsRegistry';

const LOCAL_AGENTS_KEY = 'agentforge_agents';
const LOCAL_WORKFLOWS_KEY = 'agentforge_workflows';
const LOCAL_EXECUTIONS_KEY = 'agentforge_executions';
const LOCAL_KNOWLEDGE_KEY = 'agentforge_knowledge';
const LOCAL_SETTINGS_KEY = 'agentforge_settings';

// Seed initial default agents if storage is empty
export function getInitialSeedAgents(userId: string): AgentConfig[] {
  return PRESET_AGENT_TEMPLATES.map((tmpl, idx) => ({
    id: `agent-seed-${idx + 1}`,
    userId,
    name: tmpl.name || 'Agent',
    description: tmpl.description || '',
    avatar: tmpl.avatar || 'Bot',
    category: tmpl.category || 'General',
    model: tmpl.model || 'gemini-3.8-flash',
    systemPrompt: tmpl.systemPrompt || '',
    objective: tmpl.objective || '',
    personality: tmpl.personality || '',
    reasoningLevel: tmpl.reasoningLevel || 'MEDIUM',
    maxSteps: tmpl.maxSteps || 8,
    maxExecutionTime: tmpl.maxExecutionTime || 60,
    toolIds: tmpl.toolIds || ['calculator', 'current_time'],
    knowledgeSources: [],
    memoryEnabled: tmpl.memoryEnabled ?? true,
    isTemplate: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }));
}

export function getInitialSeedWorkflows(userId: string): WorkflowConfig[] {
  return [
    {
      id: 'wf-research-synthesis',
      userId,
      name: 'Automated Market Research & Synthesis',
      description: 'Gathers live search findings, processes key data metrics, and formats an executive brief.',
      nodes: [
        { id: 'node-1', type: 'start', label: 'Start Request', x: 80, y: 150, data: { inputPayload: 'Research latest battery technology breakthroughs in 2026' } },
        { id: 'node-2', type: 'agent', label: 'Deep Web Researcher', x: 340, y: 130, data: { agentId: 'agent-seed-1', promptTemplate: 'Investigate current 2026 breakthroughs and compile metrics.' } },
        { id: 'node-3', type: 'tool', label: 'Structured Data Processor', x: 620, y: 140, data: { toolId: 'structured_data_processor' } },
        { id: 'node-4', type: 'end', label: 'Publish Report', x: 890, y: 160, data: { outputKey: 'executive_summary' } },
      ],
      edges: [
        { id: 'edge-1-2', source: 'node-1', target: 'node-2' },
        { id: 'edge-2-3', source: 'node-2', target: 'node-3' },
        { id: 'edge-3-4', source: 'node-3', target: 'node-4' },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'wf-code-validator',
      userId,
      name: 'Algorithmic Code & Sandbox Validation',
      description: 'Generates TypeScript algorithms and runs test execution in the isolated JS sandbox.',
      nodes: [
        { id: 'node-1', type: 'start', label: 'Input Spec', x: 80, y: 160, data: { inputPayload: 'Write a LRU cache class with O(1) get and put' } },
        { id: 'node-2', type: 'agent', label: 'Code Architect', x: 340, y: 140, data: { agentId: 'agent-seed-3' } },
        { id: 'node-3', type: 'tool', label: 'Safe Code Sandbox', x: 610, y: 140, data: { toolId: 'safe_code_runner' } },
        { id: 'node-4', type: 'end', label: 'Verified Code Output', x: 880, y: 160, data: {} },
      ],
      edges: [
        { id: 'edge-1-2', source: 'node-1', target: 'node-2' },
        { id: 'edge-2-3', source: 'node-2', target: 'node-3' },
        { id: 'edge-3-4', source: 'node-3', target: 'node-4' },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  ];
}

// ==================== AGENTS ====================

export async function fetchAgents(userId: string): Promise<AgentConfig[]> {
  try {
    if (auth.currentUser && auth.currentUser.uid === userId) {
      const colRef = collection(db, 'users', userId, 'agents');
      const snap = await getDocs(colRef);
      if (!snap.empty) {
        return snap.docs.map((d) => d.data() as AgentConfig);
      }
    }
  } catch (err) {
    console.warn('Falling back to local cache for agents:', err);
  }

  // Fallback to localStorage
  const cached = localStorage.getItem(LOCAL_AGENTS_KEY);
  if (cached) {
    try {
      const parsed = JSON.parse(cached) as AgentConfig[];
      if (parsed.length > 0) return parsed;
    } catch {
      // ignore
    }
  }

  const initial = getInitialSeedAgents(userId);
  localStorage.setItem(LOCAL_AGENTS_KEY, JSON.stringify(initial));
  return initial;
}

export async function saveAgent(agent: AgentConfig): Promise<void> {
  // Update local cache first for zero UI latency
  const cached = localStorage.getItem(LOCAL_AGENTS_KEY);
  let agents: AgentConfig[] = cached ? JSON.parse(cached) : [];
  const idx = agents.findIndex((a) => a.id === agent.id);
  if (idx >= 0) {
    agents[idx] = agent;
  } else {
    agents.unshift(agent);
  }
  localStorage.setItem(LOCAL_AGENTS_KEY, JSON.stringify(agents));

  // Sync to Firestore if authenticated
  if (auth.currentUser && auth.currentUser.uid === agent.userId) {
    const docPath = `users/${agent.userId}/agents/${agent.id}`;
    try {
      await setDoc(doc(db, 'users', agent.userId, 'agents', agent.id), agent);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
    }
  }
}

export async function deleteAgent(userId: string, agentId: string): Promise<void> {
  const cached = localStorage.getItem(LOCAL_AGENTS_KEY);
  if (cached) {
    const agents = (JSON.parse(cached) as AgentConfig[]).filter((a) => a.id !== agentId);
    localStorage.setItem(LOCAL_AGENTS_KEY, JSON.stringify(agents));
  }

  if (auth.currentUser && auth.currentUser.uid === userId) {
    const docPath = `users/${userId}/agents/${agentId}`;
    try {
      await deleteDoc(doc(db, 'users', userId, 'agents', agentId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  }
}

// ==================== WORKFLOWS ====================

export async function fetchWorkflows(userId: string): Promise<WorkflowConfig[]> {
  try {
    if (auth.currentUser && auth.currentUser.uid === userId) {
      const colRef = collection(db, 'users', userId, 'workflows');
      const snap = await getDocs(colRef);
      if (!snap.empty) {
        return snap.docs.map((d) => d.data() as WorkflowConfig);
      }
    }
  } catch (err) {
    console.warn('Falling back to local cache for workflows:', err);
  }

  const cached = localStorage.getItem(LOCAL_WORKFLOWS_KEY);
  if (cached) {
    try {
      const parsed = JSON.parse(cached) as WorkflowConfig[];
      if (parsed.length > 0) return parsed;
    } catch {
      // ignore
    }
  }

  const initial = getInitialSeedWorkflows(userId);
  localStorage.setItem(LOCAL_WORKFLOWS_KEY, JSON.stringify(initial));
  return initial;
}

export async function saveWorkflow(workflow: WorkflowConfig): Promise<void> {
  const cached = localStorage.getItem(LOCAL_WORKFLOWS_KEY);
  let wfs: WorkflowConfig[] = cached ? JSON.parse(cached) : [];
  const idx = wfs.findIndex((w) => w.id === workflow.id);
  if (idx >= 0) {
    wfs[idx] = workflow;
  } else {
    wfs.unshift(workflow);
  }
  localStorage.setItem(LOCAL_WORKFLOWS_KEY, JSON.stringify(wfs));

  if (auth.currentUser && auth.currentUser.uid === workflow.userId) {
    const docPath = `users/${workflow.userId}/workflows/${workflow.id}`;
    try {
      await setDoc(doc(db, 'users', workflow.userId, 'workflows', workflow.id), workflow);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
    }
  }
}

export async function deleteWorkflow(userId: string, workflowId: string): Promise<void> {
  const cached = localStorage.getItem(LOCAL_WORKFLOWS_KEY);
  if (cached) {
    const wfs = (JSON.parse(cached) as WorkflowConfig[]).filter((w) => w.id !== workflowId);
    localStorage.setItem(LOCAL_WORKFLOWS_KEY, JSON.stringify(wfs));
  }

  if (auth.currentUser && auth.currentUser.uid === userId) {
    const docPath = `users/${userId}/workflows/${workflowId}`;
    try {
      await deleteDoc(doc(db, 'users', userId, 'workflows', workflowId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  }
}

// ==================== EXECUTIONS ====================

export async function fetchExecutions(userId: string): Promise<ExecutionRecord[]> {
  try {
    if (auth.currentUser && auth.currentUser.uid === userId) {
      const colRef = collection(db, 'users', userId, 'executions');
      const q = query(colRef, orderBy('createdAt', 'desc'), limit(50));
      const snap = await getDocs(q);
      if (!snap.empty) {
        return snap.docs.map((d) => d.data() as ExecutionRecord);
      }
    }
  } catch (err) {
    console.warn('Falling back to local executions cache:', err);
  }

  const cached = localStorage.getItem(LOCAL_EXECUTIONS_KEY);
  return cached ? JSON.parse(cached) : [];
}

export async function saveExecution(record: ExecutionRecord): Promise<void> {
  const cached = localStorage.getItem(LOCAL_EXECUTIONS_KEY);
  let list: ExecutionRecord[] = cached ? JSON.parse(cached) : [];
  list = [record, ...list.filter((r) => r.id !== record.id)].slice(0, 50);
  localStorage.setItem(LOCAL_EXECUTIONS_KEY, JSON.stringify(list));

  if (auth.currentUser && auth.currentUser.uid === record.userId) {
    const docPath = `users/${record.userId}/executions/${record.id}`;
    try {
      await setDoc(doc(db, 'users', record.userId, 'executions', record.id), record);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
    }
  }
}

// ==================== KNOWLEDGE DOCUMENTS ====================

export async function fetchKnowledgeDocs(userId: string): Promise<KnowledgeDocument[]> {
  const cached = localStorage.getItem(LOCAL_KNOWLEDGE_KEY);
  if (cached) {
    return JSON.parse(cached);
  }
  const defaultDocs: KnowledgeDocument[] = [
    {
      id: 'kd-1',
      userId,
      title: 'Company Cloud Policy 2026',
      fileName: 'cloud_governance_2026.md',
      fileType: 'markdown',
      size: 1420,
      wordCount: 280,
      content: `# Cloud Governance & LLM Agent Guidelines\nAll agents deployed within AgentForge must adhere to zero-trust architecture. External HTTP calls require explicit human operator confirmation if targeting production databases or financial APIs. All generated code must pass the sandboxed VM validation test before continuous delivery.`,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'kd-2',
      userId,
      title: 'Battery & Energy Densities Reference',
      fileName: 'energy_densities.csv',
      fileType: 'csv',
      size: 940,
      wordCount: 160,
      content: `Technology,GravimetricDensity_Wh_kg,VolumetricDensity_Wh_L,CycleLife,CostPerKWh\nLithium-Ion NMC,260,700,1800,$98\nLFP (Lithium Iron Phosphate),180,450,3500,$65\nSolid-State Lithium,450,1100,2200,$120\nSodium-Ion,160,380,4000,$42`,
      createdAt: new Date().toISOString(),
    }
  ];
  localStorage.setItem(LOCAL_KNOWLEDGE_KEY, JSON.stringify(defaultDocs));
  return defaultDocs;
}

export async function saveKnowledgeDoc(docItem: KnowledgeDocument): Promise<void> {
  const cached = localStorage.getItem(LOCAL_KNOWLEDGE_KEY);
  let docs: KnowledgeDocument[] = cached ? JSON.parse(cached) : [];
  docs = [docItem, ...docs.filter((d) => d.id !== docItem.id)];
  localStorage.setItem(LOCAL_KNOWLEDGE_KEY, JSON.stringify(docs));

  if (auth.currentUser && auth.currentUser.uid === docItem.userId) {
    const docPath = `users/${docItem.userId}/knowledge/${docItem.id}`;
    try {
      await setDoc(doc(db, 'users', docItem.userId, 'knowledge', docItem.id), docItem);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
    }
  }
}

export async function deleteKnowledgeDoc(userId: string, docId: string): Promise<void> {
  const cached = localStorage.getItem(LOCAL_KNOWLEDGE_KEY);
  if (cached) {
    const docs = (JSON.parse(cached) as KnowledgeDocument[]).filter((d) => d.id !== docId);
    localStorage.setItem(LOCAL_KNOWLEDGE_KEY, JSON.stringify(docs));
  }
}

// ==================== SETTINGS ====================

export function fetchUserSettings(userId: string): UserSettings {
  const cached = localStorage.getItem(LOCAL_SETTINGS_KEY);
  if (cached) {
    try {
      return JSON.parse(cached);
    } catch {
      // ignore
    }
  }
  return {
    userId,
    defaultModel: 'gemini-3.8-flash',
    maxExecutionTime: 60,
    requireApprovalForHttp: true,
    theme: 'dark',
    notificationsEnabled: true,
    updatedAt: new Date().toISOString(),
  };
}

export function saveUserSettings(settings: UserSettings): void {
  localStorage.setItem(LOCAL_SETTINGS_KEY, JSON.stringify(settings));
}
