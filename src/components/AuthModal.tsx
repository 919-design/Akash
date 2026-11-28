import React, { useState } from 'react';
import { LogIn, Sparkles, Shield, X, User as UserIcon } from 'lucide-react';
import { auth, googleProvider, signInWithPopup, User } from '../lib/firebase';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDevLogin: (user: Partial<User>) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onDevLogin }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      onClose();
    } catch (err: unknown) {
      console.warn('Google Popup sign-in error:', err);
      setError(
        'Popup was blocked or closed. You can also use Quick Developer Session below to test full persistence immediately.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDevSession = () => {
    onDevLogin({
      uid: 'dev-architect-1',
      displayName: 'Principal AI Architect',
      email: 'phoolmonika1985@gmail.com',
      photoURL: '',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[#0c1222] border border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-5 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-400 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">AgentForge Identity</h3>
            <p className="text-xs text-slate-400">Authenticate for private cloud sync & Firestore security</p>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-amber-950/60 border border-amber-800/60 text-xs text-amber-200">
            {error}
          </div>
        )}

        <div className="space-y-3">
          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-2.5 px-4 bg-white hover:bg-slate-100 text-slate-900 font-semibold rounded-xl text-xs shadow transition-colors"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          <div className="relative flex items-center justify-center my-3">
            <div className="border-t border-slate-800 w-full" />
            <span className="bg-[#0c1222] px-3 text-[11px] text-slate-500 font-mono uppercase">or</span>
          </div>

          <button
            onClick={handleQuickDevSession}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium rounded-xl text-xs transition-colors"
          >
            <UserIcon className="w-4 h-4 text-indigo-400" />
            <span>Developer Sandbox Session</span>
          </button>
        </div>

        <p className="text-[11px] text-slate-500 text-center leading-relaxed">
          Access is secured with Firebase Authentication and Firestore security rules.
        </p>
      </div>
    </div>
  );
};
