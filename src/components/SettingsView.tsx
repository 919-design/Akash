import React, { useState } from 'react';
import {
  Settings,
  ShieldCheck,
  Key,
  Database,
  Cpu,
  Save,
  CheckCircle2,
  Lock,
  Globe,
  Server,
  Zap,
} from 'lucide-react';
import { UserSettings, ModelId } from '../types/agent';

interface SettingsViewProps {
  settings: UserSettings;
  onSaveSettings: (settings: UserSettings) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings: initialSettings,
  onSaveSettings,
}) => {
  const [defaultModel, setDefaultModel] = useState<ModelId>(initialSettings.defaultModel || 'gemini-3.8-flash');
  const [maxExecutionTime, setMaxExecutionTime] = useState<number>(initialSettings.maxExecutionTime || 60);
  const [requireApprovalForHttp, setRequireApprovalForHttp] = useState<boolean>(
    initialSettings.requireApprovalForHttp ?? true
  );
  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(
    initialSettings.notificationsEnabled ?? true
  );
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      ...initialSettings,
      defaultModel,
      maxExecutionTime: Number(maxExecutionTime),
      requireApprovalForHttp,
      notificationsEnabled,
      updatedAt: new Date().toISOString(),
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-3">
            <Settings className="w-6 h-6 text-indigo-400" />
            <span>Settings & Platform Governance</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Configure agent defaults, guardrails, security boundaries, and telemetry controls.
          </p>
        </div>

        {savedSuccess && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-xs font-medium rounded-lg">
            <CheckCircle2 className="w-4 h-4" />
            <span>Settings Saved</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Model & Runtime Preferences */}
        <div className="p-6 rounded-xl bg-[#0c1222] border border-slate-800 space-y-4">
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <Cpu className="w-4 h-4 text-indigo-400" />
            <span>Agent Runtime Defaults</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Default Foundation Model
              </label>
              <select
                value={defaultModel}
                onChange={(e) => setDefaultModel(e.target.value as ModelId)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="gemini-3.8-flash">Gemini 3.8 Flash (High Speed & Reasoning)</option>
                <option value="gemini-3.1-flash-lite">Gemini 3.1 Flash Lite (Ultra Low Latency)</option>
                <option value="gemini-4-argon">Gemini 4 Argon (Advanced STEM & Coding)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Global Task Timeout Limit ({maxExecutionTime}s)
              </label>
              <input
                type="range"
                min={20}
                max={180}
                step={5}
                value={maxExecutionTime}
                onChange={(e) => setMaxExecutionTime(Number(e.target.value))}
                className="w-full accent-indigo-500 mt-2"
              />
              <span className="text-[11px] text-slate-400 font-mono mt-1 block">
                Automatic termination limit for background loops.
              </span>
            </div>
          </div>
        </div>

        {/* Safety & Permissions Guardrails */}
        <div className="p-6 rounded-xl bg-[#0c1222] border border-slate-800 space-y-4">
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Safety & Human-in-the-Loop Policies</span>
          </h2>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3.5 rounded-lg bg-slate-900 border border-slate-800">
              <div>
                <span className="text-xs font-semibold text-white block">
                  Enforce Approval for External HTTP API Calls
                </span>
                <span className="text-[11px] text-slate-400">
                  Require operator confirmation before agents make outbound network requests.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setRequireApprovalForHttp(!requireApprovalForHttp)}
                className={`w-11 h-6 rounded-full transition-colors relative ${
                  requireApprovalForHttp ? 'bg-indigo-600' : 'bg-slate-700'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform absolute top-1 ${
                    requireApprovalForHttp ? 'left-6' : 'left-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-lg bg-slate-900 border border-slate-800">
              <div>
                <span className="text-xs font-semibold text-white block">
                  Isolated Safe Code Runner Sandbox
                </span>
                <span className="text-[11px] text-slate-400">
                  Always active: JavaScript runs in locked Node VM with memory caps and 2s CPU ceiling.
                </span>
              </div>
              <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40">
                Enforced
              </span>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-lg bg-slate-900 border border-slate-800">
              <div>
                <span className="text-xs font-semibold text-white block">
                  Strict SSRF IP Blocklist
                </span>
                <span className="text-[11px] text-slate-400">
                  Prohibits access to internal IP spaces (127.0.0.1, 10.x, 192.168.x, metadata).
                </span>
              </div>
              <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40">
                Enforced
              </span>
            </div>
          </div>
        </div>

        {/* Cloud Infrastructure Info */}
        <div className="p-6 rounded-xl bg-[#090f1e] border border-slate-800 space-y-4">
          <h2 className="text-base font-semibold text-white flex items-center gap-2">
            <Server className="w-4 h-4 text-cyan-400" />
            <span>Infrastructure & Provisioned Services</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
              <span className="text-slate-400 font-mono block">Firestore Cloud Database</span>
              <span className="text-slate-200 font-semibold font-mono">healthy-pattern-9mzf6</span>
              <p className="text-[11px] text-slate-400 mt-1">Enterprise Firestore instance with user-isolated security rules.</p>
            </div>

            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
              <span className="text-slate-400 font-mono block">Server-Side GenAI SDK</span>
              <span className="text-slate-200 font-semibold font-mono">@google/genai &gt;= 2.25</span>
              <p className="text-[11px] text-slate-400 mt-1">All model calls proxied server-side with zero client key exposure.</p>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium shadow-sm transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>Save Preferences</span>
          </button>
        </div>
      </form>
    </div>
  );
};
