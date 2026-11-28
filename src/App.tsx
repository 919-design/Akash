import React, { useState, useEffect } from 'react';
import {
  Navigation,
  NavTab,
} from './components/Navigation';
import { DashboardOverview } from './components/DashboardOverview';
import { AgentList } from './components/AgentList';
import { AgentWizard } from './components/AgentWizard';
import { AgentWorkspace } from './components/AgentWorkspace';
import { WorkflowBuilder } from './components/WorkflowBuilder';
import { MultiAgentStudio } from './components/MultiAgentStudio';
import { KnowledgeBase } from './components/KnowledgeBase';
import { ToolRegistryView } from './components/ToolRegistryView';
import { ExecutionHistory } from './components/ExecutionHistory';
import { SettingsView } from './components/SettingsView';
import { AuthModal } from './components/AuthModal';

import {
  AgentConfig,
  WorkflowConfig,
  ExecutionRecord,
  KnowledgeDocument,
  UserSettings,
} from './types/agent';
import {
  auth,
  onAuthStateChanged,
  signOut,
  testConnection,
  User,
} from './lib/firebase';
import {
  fetchAgents,
  saveAgent,
  deleteAgent,
  fetchWorkflows,
  saveWorkflow,
  fetchExecutions,
  saveExecution,
  fetchKnowledgeDocs,
  saveKnowledgeDoc,
  deleteKnowledgeDoc,
  fetchUserSettings,
  saveUserSettings,
} from './lib/storage';
import { Sparkles, Bot, LogIn } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [user, setUser] = useState<User | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Core Data
  const [agents, setAgents] = useState<AgentConfig[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<AgentConfig | null>(null);
  const [editingAgent, setEditingAgent] = useState<Partial<AgentConfig> | null>(null);

  const [workflows, setWorkflows] = useState<WorkflowConfig[]>([]);
  const [activeWorkflow, setActiveWorkflow] = useState<WorkflowConfig | null>(null);

  const [executions, setExecutions] = useState<ExecutionRecord[]>([]);
  const [knowledgeDocs, setKnowledgeDocs] = useState<KnowledgeDocument[]>([]);
  const [settings, setSettings] = useState<UserSettings>({
    userId: 'default',
    defaultModel: 'gemini-3.8-flash',
    maxExecutionTime: 60,
    requireApprovalForHttp: true,
    theme: 'dark',
    notificationsEnabled: true,
    updatedAt: new Date().toISOString(),
  });

  const [isLoading, setIsLoading] = useState(true);

  // Initialize Auth & Connection
  useEffect(() => {
    testConnection();

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        loadUserData(firebaseUser.uid);
      } else {
        // Fallback to default developer profile for zero-friction access
        const defaultUid = 'dev-operator-1';
        setUser({
          uid: defaultUid,
          displayName: 'Principal AI Architect',
          email: 'phoolmonika1985@gmail.com',
          photoURL: '',
        } as unknown as User);
        loadUserData(defaultUid);
      }
    });

    return () => unsubscribe();
  }, []);

  const loadUserData = async (uid: string) => {
    setIsLoading(true);
    try {
      const [loadedAgents, loadedWorkflows, loadedExecutions, loadedDocs] = await Promise.all([
        fetchAgents(uid),
        fetchWorkflows(uid),
        fetchExecutions(uid),
        fetchKnowledgeDocs(uid),
      ]);

      const loadedSettings = fetchUserSettings(uid);

      setAgents(loadedAgents);
      setSelectedAgent(loadedAgents[0] || null);

      setWorkflows(loadedWorkflows);
      setActiveWorkflow(loadedWorkflows[0] || null);

      setExecutions(loadedExecutions);
      setKnowledgeDocs(loadedDocs);
      setSettings(loadedSettings);
    } catch (err) {
      console.error('Error loading user data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch {
      // ignore
    }
    setUser(null);
  };

  // Agent Actions
  const handleSaveAgent = async (agent: AgentConfig) => {
    await saveAgent(agent);
    setAgents((prev) => {
      const idx = prev.findIndex((a) => a.id === agent.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = agent;
        return next;
      }
      return [agent, ...prev];
    });
    setSelectedAgent(agent);
    setEditingAgent(null);
    setActiveTab('agents');
  };

  const handleDeleteAgent = async (agentId: string) => {
    const currentUid = user?.uid || 'default';
    await deleteAgent(currentUid, agentId);
    setAgents((prev) => prev.filter((a) => a.id !== agentId));
    if (selectedAgent?.id === agentId) {
      setSelectedAgent(agents.find((a) => a.id !== agentId) || null);
    }
  };

  const handleDuplicateAgent = async (agent: AgentConfig) => {
    const duplicated: AgentConfig = {
      ...agent,
      id: `agent-copy-${Date.now()}`,
      name: `${agent.name} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await handleSaveAgent(duplicated);
  };

  const handleUseTemplate = (template: Partial<AgentConfig>) => {
    setEditingAgent({
      ...template,
      name: `${template.name}`,
    });
    setActiveTab('create_agent');
  };

  const handleSelectAgentForWorkspace = (agent: AgentConfig) => {
    setSelectedAgent(agent);
    setActiveTab('workspace');
  };

  // Quick Task Execution from Dashboard
  const handleExecuteQuickTask = async (agentId: string, task: string) => {
    const targetAgent = agents.find((a) => a.id === agentId) || agents[0];
    if (!targetAgent) return;

    setSelectedAgent(targetAgent);
    setActiveTab('workspace');

    try {
      const res = await fetch('/api/agents/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent: targetAgent,
          taskPrompt: task,
        }),
      });

      const data = await res.json();
      const execRecord: ExecutionRecord = {
        id: `exec-${Date.now()}`,
        userId: user?.uid || 'default',
        agentId: targetAgent.id,
        agentName: targetAgent.name,
        taskPrompt: task,
        status: data.status === 'completed' ? 'completed' : 'failed',
        steps: data.steps || [],
        toolCalls: data.toolCalls || [],
        finalOutput: data.finalOutput || 'Task completed.',
        durationMs: data.durationMs || 1200,
        tokenUsage: data.tokenUsage,
        createdAt: new Date().toISOString(),
      };

      await handleSaveExecution(execRecord);
    } catch (err) {
      console.error('Quick task execution failed:', err);
    }
  };

  const handleSaveExecution = async (record: ExecutionRecord) => {
    await saveExecution(record);
    setExecutions((prev) => [record, ...prev.filter((r) => r.id !== record.id)]);
  };

  const handleSaveWorkflow = async (workflow: WorkflowConfig) => {
    await saveWorkflow(workflow);
    setWorkflows((prev) => {
      const idx = prev.findIndex((w) => w.id === workflow.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = workflow;
        return next;
      }
      return [workflow, ...prev];
    });
    setActiveWorkflow(workflow);
  };

  const handleAddKnowledgeDoc = async (doc: KnowledgeDocument) => {
    await saveKnowledgeDoc(doc);
    setKnowledgeDocs((prev) => [doc, ...prev]);
  };

  const handleDeleteKnowledgeDoc = async (docId: string) => {
    const currentUid = user?.uid || 'default';
    await deleteKnowledgeDoc(currentUid, docId);
    setKnowledgeDocs((prev) => prev.filter((d) => d.id !== docId));
  };

  const handleSaveSettings = (newSettings: UserSettings) => {
    saveUserSettings(newSettings);
    setSettings(newSettings);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#070b14] text-slate-100 font-sans">
      {/* Sidebar Navigation */}
      <Navigation
        activeTab={activeTab}
        setActiveTab={(tab) => {
          if (tab === 'create_agent') {
            setEditingAgent(null);
          }
          setActiveTab(tab);
        }}
        user={user}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onSignOut={handleSignOut}
        agentsCount={agents.length}
        activeExecutionsCount={0}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 overflow-y-auto flex flex-col min-w-0">
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
              <span className="text-xs font-mono text-slate-400">Initializing AgentForge Platform...</span>
            </div>
          </div>
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <DashboardOverview
                agents={agents}
                executions={executions}
                onSelectAgent={handleSelectAgentForWorkspace}
                onExecuteQuickTask={handleExecuteQuickTask}
                onCreateAgent={() => {
                  setEditingAgent(null);
                  setActiveTab('create_agent');
                }}
                onViewAllExecutions={() => setActiveTab('executions')}
              />
            )}

            {activeTab === 'agents' && (
              <AgentList
                agents={agents}
                onSelectAgent={handleSelectAgentForWorkspace}
                onEditAgent={(agent) => {
                  setEditingAgent(agent);
                  setActiveTab('create_agent');
                }}
                onDuplicateAgent={handleDuplicateAgent}
                onDeleteAgent={handleDeleteAgent}
                onCreateAgent={() => {
                  setEditingAgent(null);
                  setActiveTab('create_agent');
                }}
                onUseTemplate={handleUseTemplate}
              />
            )}

            {activeTab === 'create_agent' && (
              <AgentWizard
                initialAgent={editingAgent || undefined}
                userId={user?.uid || 'default'}
                onSave={handleSaveAgent}
                onCancel={() => setActiveTab('agents')}
              />
            )}

            {activeTab === 'workspace' && selectedAgent && (
              <AgentWorkspace
                agent={selectedAgent}
                userId={user?.uid || 'default'}
                onSaveExecution={handleSaveExecution}
                onBack={() => setActiveTab('agents')}
              />
            )}

            {activeTab === 'workflows' && activeWorkflow && (
              <WorkflowBuilder
                workflow={activeWorkflow}
                agents={agents}
                userId={user?.uid || 'default'}
                onSaveWorkflow={handleSaveWorkflow}
              />
            )}

            {activeTab === 'multi_agent' && (
              <MultiAgentStudio agents={agents} userId={user?.uid || 'default'} />
            )}

            {activeTab === 'knowledge' && (
              <KnowledgeBase
                documents={knowledgeDocs}
                userId={user?.uid || 'default'}
                onAddDocument={handleAddKnowledgeDoc}
                onDeleteDocument={handleDeleteKnowledgeDoc}
              />
            )}

            {activeTab === 'tools' && <ToolRegistryView />}

            {activeTab === 'executions' && <ExecutionHistory executions={executions} />}

            {activeTab === 'settings' && (
              <SettingsView settings={settings} onSaveSettings={handleSaveSettings} />
            )}
          </>
        )}
      </main>

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onDevLogin={(devUser) => {
          setUser(devUser as User);
          loadUserData(devUser.uid || 'dev-operator-1');
        }}
      />
    </div>
  );
}
