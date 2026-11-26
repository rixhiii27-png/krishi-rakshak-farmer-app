import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Languages, Check, Search, Volume2, X } from 'lucide-react';
import { useI18n } from '@/components/i18n-context';
import { type AppLanguage } from '@/lib/i18n';
import { speakText } from '@/lib/voice';

interface LanguageSelectorProps {
  compact?: boolean;
  className?: string;
  triggerVariant?: 'header' | 'button' | 'full';
}

export function LanguageSelector({ compact = false, className = '', triggerVariant = 'header' }: LanguageSelectorProps) {
  const { language, setLanguage, languages, t } = useI18n();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [playingCode, setPlayingCode] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentOption = languages.find((item) => item.code === language) || languages[0];

  // Lock body scroll while modal is open
  useEffect(() => {
    if (open) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
    return undefined;
  }, [open]);

  // Handle ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  const filteredLanguages = languages.filter((item) => {
    const query = search.trim().toLowerCase();
    if (!query) return true;
    return (
      item.native.toLowerCase().includes(query) ||
      item.english.toLowerCase().includes(query) ||
      item.code.toLowerCase().includes(query)
    );
  });

  const handleSelect = (code: AppLanguage) => {
    setLanguage(code);
    setOpen(false);
    setSearch('');
  };

  const handleTestVoice = (e: React.MouseEvent, item: typeof languages[0]) => {
    e.stopPropagation();
    setPlayingCode(item.code);
    speakText(item.native, item.code, {
      onEnd: () => setPlayingCode(null),
      onError: () => setPlayingCode(null),
    });
  };

  return (
    <>
      {/* 1. Header Trigger Button (always visible, dynamically shows selected language) */}
      <button
        type="button"
        onClick={() => {
          setSearch('');
          setOpen(true);
        }}
        className={`inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs sm:text-sm font-black bg-emerald-500/15 text-emerald-950 dark:text-emerald-100 border border-emerald-500/40 hover:bg-emerald-500/25 active:scale-95 transition-all cursor-pointer shadow-xs shrink-0 select-none ${className}`}
        data-testid="button-language-dropdown"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={t('language.title') || 'Choose Language'}
      >
        <span className="text-sm sm:text-base leading-none" role="img" aria-label="Globe">🌐</span>
        <span className="font-black tracking-tight max-w-[85px] sm:max-w-[130px] truncate text-xs sm:text-sm">
          {currentOption.native}
        </span>
        <span className="text-[10px] sm:text-xs opacity-75 leading-none">▼</span>
      </button>

      {/* 2. Full-Screen Modal Portal (mounted into document.body to prevent clipping by topbar or backdrop-filter) */}
      {mounted && typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {open && (
            <div
              className="fixed inset-0 z-[99999] flex items-end sm:items-center justify-center p-0 sm:p-4 pointer-events-auto"
              style={{ direction: 'ltr' }}
            >
              {/* Backdrop Overlay */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setOpen(false)}
                className="fixed inset-0 bg-black/75 backdrop-blur-sm cursor-pointer"
                aria-hidden="true"
              />

              {/* Modal Sheet Content */}
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-labelledby="language-modal-title"
                initial={{ opacity: 0, y: 35, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 35, scale: 0.98 }}
                transition={{ type: 'spring', damping: 28, stiffness: 320 }}
                className="relative z-10 w-full sm:max-w-md bg-slate-900 text-white rounded-t-3xl sm:rounded-3xl border border-slate-800 shadow-2xl flex flex-col max-h-[85vh] sm:max-h-[80vh] overflow-hidden"
                style={{
                  paddingBottom: 'max(14px, env(safe-area-inset-bottom, 14px))',
                }}
                data-testid="language-modal-content"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Mobile Drag Indicator */}
                <div className="w-12 h-1.5 bg-slate-700 rounded-full mx-auto mt-2.5 sm:hidden" />

                {/* Modal Header */}
                <div className="px-5 pt-3 pb-3 flex items-center justify-between border-b border-slate-800 shrink-0">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                      <Languages className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 id="language-modal-title" className="text-base sm:text-lg font-black text-white leading-tight">
                        {t('language.title') || 'Choose Language'}
                      </h2>
                      <p className="text-xs font-semibold text-emerald-400 mt-0.5">
                        22 Scheduled Indian Languages
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="w-9 h-9 rounded-full bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 flex items-center justify-center transition-colors active:scale-95"
                    aria-label="Close language selector"
                    data-testid="button-close-language-modal"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Search Bar - CRITICAL: autoFocus is FALSE so mobile keyboard NEVER opens automatically */}
                <div className="px-5 pt-3 pb-2 shrink-0 bg-slate-900">
                  <div className="relative flex items-center bg-slate-800/90 border border-slate-700 rounded-2xl px-3.5 py-2.5 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/30 transition-all">
                    <Search className="w-4 h-4 text-slate-400 shrink-0 mr-2.5" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder={t('language.searchPlaceholder') || 'Search language (e.g. Hindi, Bengali)...'}
                      className="w-full bg-transparent text-sm sm:text-base font-medium text-white placeholder:text-slate-400 outline-none border-none"
                      autoFocus={false}
                      data-testid="input-search-languages"
                    />
                    {search.trim().length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSearch('')}
                        className="p-1 text-slate-400 hover:text-white rounded-full ml-1"
                        aria-label="Clear search"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Count indicator */}
                  <div className="flex items-center justify-between px-1 mt-2 text-[11px] text-slate-400 font-medium">
                    <span>{search.trim() ? `Found ${filteredLanguages.length} languages` : 'All 22 Indian Languages + English'}</span>
                    <span className="text-emerald-400 font-bold">{filteredLanguages.length} available</span>
                  </div>
                </div>

                {/* Vertically Scrollable Language List */}
                <div
                  className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-5 py-2 space-y-2 overscroll-contain"
                  role="listbox"
                  aria-label="List of languages"
                >
                  {filteredLanguages.map((item) => {
                    const isSelected = item.code === language;
                    const isRtl = item.dir === 'rtl';
                    const isAudioPlaying = playingCode === item.code;

                    return (
                      <div
                        key={item.code}
                        onClick={() => handleSelect(item.code)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleSelect(item.code);
                          }
                        }}
                        tabIndex={0}
                        role="option"
                        aria-selected={isSelected}
                        className={`flex items-center justify-between p-3.5 rounded-2xl cursor-pointer transition-all border text-left active:scale-[0.99] select-none ${
                          isSelected
                            ? 'bg-emerald-950/80 border-emerald-500 shadow-md shadow-emerald-950/40 text-white ring-1 ring-emerald-500/50'
                            : 'bg-slate-800/60 border-slate-700/80 hover:bg-slate-800 hover:border-emerald-600/50 text-slate-200'
                        }`}
                        data-testid={`option-language-${item.code}`}
                      >
                        {/* Language Names */}
                        <div className="flex flex-col min-w-0 pr-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-base sm:text-lg tracking-wide ${
                                isSelected ? 'font-black text-emerald-300' : 'font-bold text-white'
                              }`}
                              style={{ direction: isRtl ? 'rtl' : 'ltr' }}
                            >
                              {item.native}
                            </span>
                            {isRtl && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                                RTL
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-slate-400 font-medium mt-0.5">
                            {item.english}
                          </span>
                        </div>

                        {/* Actions: Test Audio & Selected Checkmark */}
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => handleTestVoice(e, item)}
                            title={`Listen sample in ${item.english}`}
                            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
                              isAudioPlaying
                                ? 'bg-emerald-500 text-slate-950 animate-pulse'
                                : 'bg-slate-700/70 text-emerald-400 hover:bg-emerald-500/20 hover:text-emerald-300 active:scale-95'
                            }`}
                            aria-label={`Listen voice sample for ${item.english}`}
                            data-testid={`button-voice-sample-${item.code}`}
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>

                          {isSelected && (
                            <div className="w-7 h-7 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center font-black shadow-xs shrink-0">
                              <Check className="w-4 h-4 stroke-[3]" />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {filteredLanguages.length === 0 && (
                    <div className="py-12 text-center text-slate-400 space-y-3">
                      <Search className="w-8 h-8 text-slate-600 mx-auto" />
                      <p className="text-sm font-medium">
                        No language found matching "{search}"
                      </p>
                      <button
                        type="button"
                        onClick={() => setSearch('')}
                        className="px-4 py-1.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30"
                      >
                        Clear search
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
}
