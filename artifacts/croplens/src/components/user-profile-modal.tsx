import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ShieldCheck,
  RotateCcw,
  Check,
  Languages,
  Edit2,
  Smartphone,
  LogOut,
} from 'lucide-react';
import { useI18n } from '@/components/i18n-context';
import { languageOptions, type AppLanguage } from '@/lib/i18n';
import { KrishiLogo } from '@/components/krishi-logo';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
  authType: string;
  onUpdateName: (newName: string) => void;
  onUpdateAuth?: (type: string, name?: string) => void;
  onResetOnboarding?: () => void;
  onLogout?: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  userName,
  authType,
  onUpdateName,
  onUpdateAuth,
  onResetOnboarding,
  onLogout,
}) => {
  const { language, setLanguage } = useI18n();
  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(userName);
  const [showPhoneLogin, setShowPhoneLogin] = useState(false);
  const [phoneInput, setPhoneInput] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  if (!isOpen) return null;

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (nameInput.trim()) {
      onUpdateName(nameInput.trim());
      setEditing(false);
    }
  };

  const handleOptionalPhoneSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneInput || phoneInput.length < 10) return;
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      setShowPhoneLogin(false);
      const chosenName = userName || 'Kisan';
      localStorage.setItem('krishi_user_auth', JSON.stringify({ type: 'phone', phone: phoneInput }));
      onUpdateAuth?.('phone', chosenName);
    }, 400);
  };

  const handleSignOutToGuest = () => {
    localStorage.setItem('krishi_user_auth', JSON.stringify({ type: 'guest' }));
    onUpdateAuth?.('guest', userName || 'Kisan');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative w-full max-w-md bg-slate-900 border border-emerald-500/30 rounded-3xl p-6 shadow-2xl text-white overflow-hidden"
        >
          {/* Header Close */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
            <div className="flex items-center gap-2">
              <KrishiLogo size="sm" showText={false} variant="icon-only" />
              <div>
                <h3 className="font-bold text-white text-base">Farmer Profile</h3>
                <p className="text-xs text-emerald-400">KRISHI RAKSHAK ID</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Profile Card */}
          <div className="bg-gradient-to-br from-emerald-950/80 via-slate-900 to-teal-950/80 border border-emerald-500/20 rounded-2xl p-5 mb-5 relative overflow-hidden">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 font-black text-2xl flex items-center justify-center shadow-lg">
                {(userName.charAt(0) || 'K').toUpperCase()}
              </div>
              <div className="flex-1">
                {editing ? (
                  <form onSubmit={handleSaveName} className="flex gap-2">
                    <input
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      className="bg-slate-800 border border-emerald-500 rounded-xl px-3 py-1.5 text-sm text-white focus:outline-none flex-1"
                      autoFocus
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 bg-emerald-500 text-slate-950 font-bold rounded-xl text-xs"
                    >
                      Save
                    </button>
                  </form>
                ) : (
                  <div className="flex items-center gap-2">
                    <h4 className="font-extrabold text-white text-lg">{userName || 'Kisan'}</h4>
                    <button
                      onClick={() => setEditing(true)}
                      className="p-1 text-slate-400 hover:text-emerald-400"
                      title="Edit Name"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
                <div className="flex items-center gap-1.5 text-xs text-emerald-300 mt-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span className="capitalize">
                    {authType === 'guest' ? 'Free Guest Access (No Sign-In Required)' : `${authType} Linked`}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Optional Account Linking for Personal Records */}
          <div className="mb-5 p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60">
            <div className="text-xs font-semibold text-slate-300 mb-2">
              Public Guest Profile & Local Storage
            </div>
            {authType === 'guest' ? (
              <div className="space-y-2">
                <p className="text-[11px] text-slate-400 leading-relaxed mb-3">
                  KRISHI RAKSHAK is 100% free and open to everyone without login or verification. All tools (Crop Lens, Disease AI, Mandi Prices, Weather, Satellite) work directly. Optionally save your mobile number to link offline logs:
                </p>
                {showPhoneLogin ? (
                  <form onSubmit={handleOptionalPhoneSignIn} className="flex gap-2 pt-2">
                    <input
                      type="tel"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="bg-slate-900 border border-emerald-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none flex-1"
                    />
                    <button
                      type="submit"
                      disabled={isVerifying}
                      className="px-3 py-2 bg-emerald-500 text-slate-950 font-bold rounded-xl text-xs"
                    >
                      Verify
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowPhoneLogin(true)}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-700/60 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-colors flex items-center justify-center gap-2"
                  >
                    <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Link Mobile Number (Optional)</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <span className="text-xs text-emerald-300">Account connected ({authType})</span>
                <button
                  type="button"
                  onClick={handleSignOutToGuest}
                  className="text-xs text-slate-400 hover:text-red-400 flex items-center gap-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Switch to Guest</span>
                </button>
              </div>
            )}
          </div>

          {/* Quick Language Switcher */}
          <div className="mb-5">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Languages className="w-4 h-4 text-emerald-400" />
              <span>App Language / भाषा</span>
            </label>
            <div className="grid grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1 custom-scrollbar">
              {languageOptions.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => setLanguage(lang.code as AppLanguage)}
                  className={`p-2 rounded-xl border text-xs text-left flex items-center justify-between transition-all ${
                    language === lang.code
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 font-bold'
                      : 'bg-slate-800/60 border-slate-700/60 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>{lang.native} ({lang.english})</span>
                  {language === lang.code && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-slate-800 space-y-2">
            <button
              onClick={onClose}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-2"
            >
              <span>Continue Using Krishi Rakshak</span>
            </button>

            {onLogout && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLogout();
                }}
                className="w-full py-2.5 rounded-xl bg-red-950/40 hover:bg-red-900/60 border border-red-800/60 text-red-300 font-semibold text-xs transition-colors flex items-center justify-center gap-2"
              >
                <LogOut className="w-3.5 h-3.5 text-red-400" />
                <span>Log Out of Account</span>
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
