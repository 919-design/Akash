import React from 'react';
import {
  LayoutDashboard,
  Bot,
  PlusCircle,
  Network,
  Users2,
  BookOpen,
  Wrench,
  History,
  Settings,
  Sparkles,
  ShieldCheck,
  ChevronRight,
  LogOut,
  User as UserIcon,
  LogIn,
} from 'lucide-react';
import { User } from '../lib/firebase';

export type NavTab =
  | 'dashboard'
  | 'agents'
  | 'create_agent'
  | 'workspace'
  | 'workflows'
  | 'multi_agent'
  | 'knowledge'
  | 'tools'
  | 'executions'
  | 'settings';

interface NavigationProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  user: User | null;
  onOpenAuth: () => void;
  onSignOut: () => void;
  agentsCount: number;
  activeExecutionsCount: number;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  setActiveTab,
  user,
  onOpenAuth,
  onSignOut,
  agentsCount,
  activeExecutionsCount,
}) => {
  const navItems: Array<{ id: NavTab; label: string; icon: React.ElementType; badge?: string | number }> = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'agents', label: 'My Agents', icon: Bot, badge: agentsCount },
    { id: 'create_agent', label: 'Create Agent', icon: PlusCircle },
    { id: 'workflows', label: 'Workflow Builder', icon: Network },
    { id: 'multi_agent', label: 'Multi-Agent Squad', icon: Users2 },
    { id: 'knowledge', label: 'Knowledge Base', icon: BookOpen },
    { id: 'tools', label: 'Tool Integrations', icon: Wrench, badge: '9 Active' },
    { id: 'executions', label: 'Execution History', icon: History, badge: activeExecutionsCount > 0 ? `${activeExecutionsCount} Running` : undefined },
    { id: 'settings', label: 'Settings & Security', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-[#0a0f1d] border-r border-slate-800/80 flex flex-col shrink-0 select-none h-screen sticky top-0">
      {/* Brand Zone */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-base tracking-tight text-white block">
              AgentForge <span className="text-cyan-400 font-semibold">AI</span>
            </span>
            <span className="text-[11px] text-slate-400 font-mono">Platform v2.4</span>
          </div>
        </div>
      </div>

      {/* Navigation List */}
      <div className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 tracking-wider uppercase font-mono">
          Workspace
        </div>

        {navItems.slice(0, 3).map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors group ${
                isActive
                  ? 'bg-indigo-600/15 text-indigo-300 border border-indigo-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-200'}`} />
                <span className="whitespace-nowrap">{item.label}</span>
              </div>
              {item.badge !== undefined && (
                <span className={`text-[11px] font-mono px-2 py-0.5 rounded ${
                  isActive ? 'bg-indigo-500/25 text-indigo-200' : 'bg-slate-800 text-slate-400'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-3 px-3 py-1.5 text-[11px] font-semibold text-slate-400 tracking-wider uppercase font-mono">
          Orchestration
        </div>

        {navItems.slice(3, 5).map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors group ${
                isActive
                  ? 'bg-indigo-600/15 text-indigo-300 border border-indigo-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-200'}`} />
                <span className="whitespace-nowrap">{item.label}</span>
              </div>
            </button>
          );
        })}

        <div className="pt-3 px-3 py-1.5 text-[11px] font-semibold text-slate-400 tracking-wider uppercase font-mono">
          System & Data
        </div>

        {navItems.slice(5).map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors group ${
                isActive
                  ? 'bg-indigo-600/15 text-indigo-300 border border-indigo-500/30'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-200'}`} />
                <span className="whitespace-nowrap">{item.label}</span>
              </div>
              {item.badge !== undefined && (
                <span className={`text-[11px] font-mono px-2 py-0.5 rounded ${
                  isActive ? 'bg-indigo-500/25 text-indigo-200' : 'bg-slate-800 text-slate-400'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* User / Session Footer */}
      <div className="p-3 border-t border-slate-800/80 bg-[#080c17]">
        {user ? (
          <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/60 border border-slate-800">
            <div className="flex items-center gap-2.5 min-w-0">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'User'}
                  className="w-7 h-7 rounded-full border border-slate-700 shrink-0"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-indigo-700 flex items-center justify-center text-xs font-semibold text-white shrink-0">
                  {user.displayName ? user.displayName.charAt(0) : 'U'}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-200 truncate">{user.displayName || 'Developer'}</p>
                <p className="text-[10px] text-slate-400 truncate font-mono">{user.email || 'developer@agentforge.ai'}</p>
              </div>
            </div>
            <button
              onClick={onSignOut}
              title="Sign Out"
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={onOpenAuth}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-200 bg-slate-800/80 hover:bg-slate-700/80 rounded-lg border border-slate-700 transition-colors"
          >
            <LogIn className="w-3.5 h-3.5 text-indigo-400" />
            <span>Connect Account</span>
          </button>
        )}
      </div>
    </aside>
  );
};
