import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Send,
  RotateCcw,
  Edit3,
  X,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  MessageSquare,
} from 'lucide-react';
import { useI18n } from '@/components/i18n-context';
import { useLocationService } from '@/components/location-context';
import {
  speakText,
  stopSpeaking,
  createSpeechRecognizer,
  getLanguageMetadata,
  checkVoiceSupport,
} from '@/lib/voice';
import { geminiClient, type AgricultureAdvice } from '@/lib/gemini-client';

interface VoiceInteractionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onQuestionAsked?: (question: string, advice: AgricultureAdvice) => void;
  initialTopic?: string;
}

type VoiceState = 'idle' | 'listening' | 'processing' | 'success' | 'error';

export const VoiceInteractionModal: React.FC<VoiceInteractionModalProps> = ({
  isOpen,
  onClose,
  onQuestionAsked,
  initialTopic,
}) => {
  const { language, t } = useI18n();
  const { location, weather } = useLocationService();
  const langMeta = getLanguageMetadata(language);

  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [transcript, setTranscript] = useState('');
  const [interimText, setInterimText] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [advice, setAdvice] = useState<AgricultureAdvice | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const recognizerRef = useRef<any>(null);
  const editInputRef = useRef<HTMLTextAreaElement>(null);

  const voiceSupport = checkVoiceSupport(language);

  // Suggested questions in the active language
  const sampleQuestions = [
    t('voice.suggest1') || 'What fertilizer should I apply for my crop?',
    t('voice.suggest2') || 'Will it rain today and is it safe to spray?',
    t('voice.suggest3') || 'How to prevent leaf curl and yellow spots?',
    t('voice.suggest4') || 'What is the current mandi market price trend?',
  ];

  // Reset when modal opens
  useEffect(() => {
    if (isOpen) {
      setTranscript('');
      setInterimText('');
      setAdvice(null);
      setIsEditing(false);
      setErrorMessage('');
      setVoiceState('idle');
      // Auto start listening after a tiny delay for smooth transition
      const timer = setTimeout(() => {
        startListeningSession();
      }, 350);
      return () => clearTimeout(timer);
    } else {
      stopSession();
      return undefined;
    }
  }, [isOpen, language]);

  const stopSession = () => {
    if (recognizerRef.current) {
      try {
        recognizerRef.current.stop();
      } catch {
        // ignore
      }
      recognizerRef.current = null;
    }
    stopSpeaking();
    setIsSpeaking(false);
  };

  const startListeningSession = () => {
    stopSession();
    setErrorMessage('');
    setInterimText('');
    setVoiceState('listening');

    const rec = createSpeechRecognizer(language, {
      onStart: () => {
        setVoiceState('listening');
      },
      onInterimResult: (interim) => {
        setInterimText(interim);
      },
      onResult: (final) => {
        const full = (transcript ? `${transcript} ` : '') + final;
        setTranscript(full);
        setInterimText('');
        setVoiceState('success');
      },
      onError: (err) => {
        console.warn('Speech recognition error:', err);
        if (!transcript) {
          setVoiceState('error');
          setErrorMessage(
            t('voice.pleaseSpeakAgain') || 'Could not catch your voice. Please try again or type.'
          );
        } else {
          setVoiceState('success');
        }
      },
      onEnd: () => {
        setVoiceState((prev) => (prev === 'listening' ? 'success' : prev));
      },
    });

    if (!rec) {
      setVoiceState('error');
      setErrorMessage(
        t('voice.inputNotSupported') ||
          'Voice input is not directly available in this browser. You can type your question.'
      );
      return;
    }

    recognizerRef.current = rec;
    try {
      rec.start();
    } catch (e) {
      console.warn('Could not start recognition:', e);
    }
  };

  const handleSendQuestion = async (overrideText?: string) => {
    const question = (overrideText || transcript || interimText).trim();
    if (!question) {
      setErrorMessage(t('voice.emptyQuestion') || 'Please speak or enter a question first.');
      return;
    }

    stopSession();
    setVoiceState('processing');
    setErrorMessage('');

    try {
      let weatherContextStr = '';
      if (weather?.current) {
        const c = weather.current;
        weatherContextStr = `Current Temp: ${c.temperature}°C, Rain chance: ${
          weather.days?.[0]?.rainProbability ?? 0
        }%, Condition: ${c.condition}`;
      }

      const res = await geminiClient.askAgricultureAssistant({
        prompt: question,
        language,
        location: location
          ? {
              placeName: location.placeName,
              district: location.district,
              state: location.state,
            }
          : undefined,
        weatherContext: weatherContextStr,
        cropContext: initialTopic || 'Voice conversation with Indian farmer',
        weatherData: weather,
      });

      setAdvice(res);
      setVoiceState('idle');

      if (onQuestionAsked) {
        onQuestionAsked(question, res);
      }

      // Automatically speak out the direct answer in the selected language!
      const speechContent =
        res.directAnswer +
        (res.whatToDo && res.whatToDo.length > 0 ? `. ${res.whatToDo.join('. ')}` : '');

      setIsSpeaking(true);
      speakText(speechContent, language, {
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
        onError: () => setIsSpeaking(false),
      });
    } catch (err: any) {
      setVoiceState('error');
      setErrorMessage(
        err?.message ||
          t('common.error') ||
          'Failed to get answer. Please check your connection and try again.'
      );
    }
  };

  const handleToggleSpeakAnswer = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    } else if (advice) {
      const speechContent =
        advice.directAnswer +
        (advice.whatToDo && advice.whatToDo.length > 0 ? `. ${advice.whatToDo.join('. ')}` : '');

      setIsSpeaking(true);
      speakText(speechContent, language, {
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
        onError: () => setIsSpeaking(false),
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-modal-title"
    >
      <div className="bg-white dark:bg-slate-900 border-2 border-emerald-500/40 rounded-3xl shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden text-slate-900 dark:text-white">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-emerald-500/20 bg-emerald-950 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 id="voice-modal-title" className="text-lg font-black leading-tight flex items-center gap-2">
                <span>{t('brand.name')}</span>
                <span className="text-xs font-normal text-emerald-300 px-2 py-0.5 rounded-full bg-emerald-900/80 border border-emerald-700">
                  {langMeta.native} ({langMeta.english})
                </span>
              </h2>
              <p className="text-xs text-emerald-200/90 font-medium">
                {t('voice.lede') || 'Speak in your language for immediate farming advice'}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              stopSession();
              onClose();
            }}
            className="p-2 rounded-xl text-emerald-300 hover:text-white hover:bg-emerald-800 transition-colors"
            aria-label={t('common.close') || 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
          {/* Main Interactive Mic Center */}
          <div className="flex flex-col items-center justify-center py-4 text-center">
            <div className="relative mb-3">
              {voiceState === 'listening' && (
                <>
                  <div className="absolute inset-0 rounded-full bg-emerald-500/30 animate-ping" />
                  <div className="absolute -inset-3 rounded-full bg-emerald-500/20 animate-pulse" />
                </>
              )}
              <button
                onClick={() => {
                  if (voiceState === 'listening') {
                    stopSession();
                    setVoiceState('success');
                  } else {
                    startListeningSession();
                  }
                }}
                className={`relative w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center text-white shadow-xl transition-all duration-300 active:scale-95 ${
                  voiceState === 'listening'
                    ? 'bg-gradient-to-tr from-emerald-600 to-teal-500 scale-105 shadow-emerald-500/40'
                    : voiceState === 'processing'
                    ? 'bg-amber-600 animate-pulse'
                    : 'bg-emerald-700 hover:bg-emerald-600'
                }`}
                aria-label={voiceState === 'listening' ? t('voice.stop') : t('voice.tap')}
              >
                {voiceState === 'listening' ? (
                  <Mic className="w-10 h-10 sm:w-12 sm:h-12 animate-bounce" />
                ) : voiceState === 'processing' ? (
                  <Sparkles className="w-10 h-10 sm:w-12 sm:h-12 animate-spin" />
                ) : (
                  <Mic className="w-10 h-10 sm:w-12 sm:h-12" />
                )}
              </button>
            </div>

            {/* Status Indicator */}
            <div className="font-extrabold text-sm sm:text-base text-slate-800 dark:text-emerald-100 flex items-center gap-1.5">
              {voiceState === 'listening' && (
                <span className="text-emerald-600 dark:text-emerald-400 animate-pulse flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                  <span>
                    {t('voice.listening') || 'Listening in'} {langMeta.native}...
                  </span>
                </span>
              )}
              {voiceState === 'processing' && (
                <span className="text-amber-600 dark:text-amber-400">
                  {t('assistant.thinking') || 'Analyzing farming guidance in'} {langMeta.native}...
                </span>
              )}
              {voiceState === 'idle' && !transcript && (
                <span>{t('voice.tap') || 'Tap microphone to speak'}</span>
              )}
              {voiceState === 'success' && (
                <span className="text-emerald-600 dark:text-emerald-400">
                  ✅ {t('voice.gotIt') || 'Got it! Review or send'}
                </span>
              )}
              {voiceState === 'error' && (
                <span className="text-rose-600 dark:text-rose-400 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errorMessage || t('voice.pleaseSpeakAgain')}
                </span>
              )}
            </div>
          </div>

          {/* Transcript / Input Box */}
          {(transcript || interimText || isEditing || voiceState === 'listening') && (
            <div className="bg-slate-50 dark:bg-slate-800/80 border-2 border-emerald-500/30 rounded-2xl p-3.5 sm:p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>{t('voice.yourQuestion') || 'Your Spoken Question'}</span>
                </span>
                {!isEditing && (
                  <button
                    onClick={() => {
                      setIsEditing(true);
                      setTimeout(() => editInputRef.current?.focus(), 100);
                    }}
                    className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{t('common.edit') || 'Edit'}</span>
                  </button>
                )}
              </div>

              {isEditing ? (
                <div className="space-y-2">
                  <textarea
                    ref={editInputRef}
                    value={transcript}
                    onChange={(e) => setTranscript(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium focus:ring-2 focus:ring-emerald-500 outline-none resize-none"
                    rows={3}
                    placeholder={t('assistant.inputPlaceholder')}
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setIsEditing(false)}
                      className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-200"
                    >
                      {t('common.done') || 'Done'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-relaxed min-h-[44px]">
                  {transcript || (
                    <span className="text-slate-400 italic">
                      {interimText ? `"${interimText}..."` : t('voice.listeningPrompt')}
                    </span>
                  )}
                  {interimText && transcript && (
                    <span className="text-emerald-600 dark:text-emerald-400 italic">
                      {' '}
                      {interimText}
                    </span>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                <button
                  onClick={startListeningSession}
                  disabled={voiceState === 'processing'}
                  className="px-3.5 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold flex items-center gap-1.5 hover:bg-slate-300 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t('voice.speakAgain') || 'Speak Again'}</span>
                </button>

                <button
                  onClick={() => handleSendQuestion()}
                  disabled={voiceState === 'processing' || (!transcript && !interimText)}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs sm:text-sm font-black flex items-center gap-1.5 shadow-md transition-all active:scale-95 ml-auto"
                >
                  <Send className="w-4 h-4" />
                  <span>{t('assistant.send') || 'Send Question'}</span>
                </button>
              </div>
            </div>
          )}

          {/* AI Answer Display */}
          {advice && (
            <div className="bg-emerald-50 dark:bg-emerald-950/40 border-2 border-emerald-500/40 rounded-2xl p-4 sm:p-5 space-y-3 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-black text-sm">
                  <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>{t('brand.name')} AI ({langMeta.native})</span>
                </div>
                <button
                  onClick={handleToggleSpeakAnswer}
                  className={`p-2 rounded-xl border flex items-center gap-1.5 text-xs font-bold transition-colors ${
                    isSpeaking
                      ? 'bg-rose-500 text-white border-rose-600 animate-pulse'
                      : 'bg-emerald-600 text-white border-emerald-700 hover:bg-emerald-500'
                  }`}
                  title={isSpeaking ? t('assistant.stop') : t('assistant.listen')}
                >
                  {isSpeaking ? (
                    <>
                      <VolumeX className="w-4 h-4" />
                      <span>{t('assistant.stop') || 'Stop'}</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-4 h-4" />
                      <span>{t('assistant.listen') || 'Listen'}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Direct Answer */}
              <div className="text-base font-bold text-slate-900 dark:text-white leading-relaxed">
                {advice.directAnswer}
              </div>

              {/* Recommended Steps */}
              {advice.whatToDo && advice.whatToDo.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-emerald-500/20">
                  <div className="text-xs font-black text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                    📋 {t('assistant.whatToDo') || 'Recommended Actions'}
                  </div>
                  <ul className="space-y-1 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200">
                    {advice.whatToDo.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Safety Warning */}
              {advice.importantWarning && (
                <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-900 dark:text-amber-200 text-xs font-medium flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <span>{advice.importantWarning}</span>
                </div>
              )}
            </div>
          )}

          {/* Quick Spoken Question Prompts */}
          {!transcript && !advice && (
            <div className="space-y-2 pt-2">
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-emerald-600" />
                <span>{t('assistant.suggestedQuestions') || 'Try asking aloud:'}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {sampleQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setTranscript(q);
                      handleSendQuestion(q);
                    }}
                    className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 border border-slate-200 dark:border-slate-700 hover:border-emerald-500/40 text-left text-xs font-bold text-slate-800 dark:text-slate-200 transition-colors"
                  >
                    💬 {q}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3.5 sm:p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>
            🌐 {langMeta.native} &bull; {langMeta.script}
          </span>
          <button
            onClick={() => {
              stopSession();
              onClose();
            }}
            className="px-4 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold hover:bg-slate-300"
          >
            {t('common.close') || 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
