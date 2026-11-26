import { LANGUAGE_OPTIONS, type AppLanguage } from './locales/types';

export interface VoiceSupport {
  recognitionAvailable: boolean;
  synthesisAvailable: boolean;
  matchedVoiceName?: string;
}

export function getLanguageMetadata(code: AppLanguage) {
  return LANGUAGE_OPTIONS.find((opt) => opt.code === code) || LANGUAGE_OPTIONS[0];
}

export function getBcp47ForLanguage(code: AppLanguage): string {
  const meta = getLanguageMetadata(code);
  return meta.bcp47 || 'en-IN';
}

// Language fallbacks for browsers that may not support minor regional tags in Web Speech API
export const SPEECH_RECOGNITION_LANG_MAP: Record<AppLanguage, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  bn: 'bn-IN',
  te: 'te-IN',
  mr: 'mr-IN',
  ta: 'ta-IN',
  ur: 'ur-IN',
  gu: 'gu-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  or: 'or-IN',
  pa: 'pa-IN',
  as: 'as-IN',
  mai: 'hi-IN', // Maithili Devanagari fallback
  sa: 'sa-IN',
  kok: 'mr-IN', // Konkani Devanagari fallback
  ne: 'ne-NP',
  sd: 'ur-IN', // Sindhi Perso-Arabic fallback
  doi: 'hi-IN', // Dogri Devanagari fallback
  mni: 'bn-IN', // Manipuri Bengali-script fallback
  brx: 'hi-IN', // Bodo Devanagari fallback
  sat: 'hi-IN', // Santali fallback
  ks: 'ur-IN', // Kashmiri Perso-Arabic fallback
};

export function checkVoiceSupport(code: AppLanguage): VoiceSupport {
  const recognitionAvailable =
    typeof window !== 'undefined' &&
    Boolean(
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition,
    );

  const synthesisAvailable =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  let matchedVoiceName: string | undefined;

  if (synthesisAvailable) {
    const bcp47 = getBcp47ForLanguage(code);
    const langPrefix = bcp47.split('-')[0].toLowerCase();
    const voices = window.speechSynthesis.getVoices();
    const found = voices.find(
      (v) =>
        v.lang.toLowerCase() === bcp47.toLowerCase() ||
        v.lang.toLowerCase().startsWith(langPrefix),
    );
    if (found) {
      matchedVoiceName = found.name;
    }
  }

  return {
    recognitionAvailable,
    synthesisAvailable,
    matchedVoiceName,
  };
}

// Clean markdown, brackets, and emojis for natural human speech
export function sanitizeTextForSpeech(text: string): string {
  if (!text) return '';
  return text
    .replace(/[*_~`#]+/g, ' ') // remove markdown markers
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // link text
    .replace(/[\u{1F300}-\u{1F9FF}]/gu, '') // remove emojis
    .replace(/[\u{2600}-\u{26FF}]/gu, '') // symbols
    .replace(/[\u{2700}-\u{27BF}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function speakText(
  text: string,
  code: AppLanguage,
  options?: {
    onStart?: () => void;
    onEnd?: () => void;
    onError?: (err: any) => void;
    rate?: number;
    pitch?: number;
  },
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }

  // Cancel any ongoing speech
  window.speechSynthesis.cancel();

  const cleanText = sanitizeTextForSpeech(text);
  if (!cleanText) return false;

  const utterance = new SpeechSynthesisUtterance(cleanText);
  const bcp47 = getBcp47ForLanguage(code);
  utterance.lang = bcp47;
  utterance.rate = options?.rate ?? 0.95;
  utterance.pitch = options?.pitch ?? 1.0;

  // Attempt to select the best matching voice
  const voices = window.speechSynthesis.getVoices();
  const langPrefix = bcp47.split('-')[0].toLowerCase();

  const exactVoice = voices.find(
    (v) => v.lang.toLowerCase() === bcp47.toLowerCase(),
  );
  const prefixVoice = voices.find((v) =>
    v.lang.toLowerCase().startsWith(langPrefix),
  );
  const fallbackIndianVoice = voices.find((v) =>
    v.lang.toLowerCase().includes('in') || v.name.toLowerCase().includes('india'),
  );

  if (exactVoice) {
    utterance.voice = exactVoice;
  } else if (prefixVoice) {
    utterance.voice = prefixVoice;
  } else if (fallbackIndianVoice) {
    utterance.voice = fallbackIndianVoice;
  }

  if (options?.onStart) utterance.onstart = options.onStart;
  if (options?.onEnd) utterance.onend = options.onEnd;
  if (options?.onError) utterance.onerror = options.onError;

  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function createSpeechRecognizer(
  code: AppLanguage,
  callbacks: {
    onStart?: () => void;
    onInterimResult?: (interim: string) => void;
    onResult?: (finalText: string) => void;
    onError?: (error: any) => void;
    onEnd?: () => void;
  },
) {
  if (typeof window === 'undefined') return null;

  const SpeechRecognition =
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

  if (!SpeechRecognition) return null;

  const recognition = new SpeechRecognition();
  const bcp47 = SPEECH_RECOGNITION_LANG_MAP[code] || getBcp47ForLanguage(code);
  recognition.lang = bcp47;
  recognition.interimResults = true;
  recognition.continuous = false;
  recognition.maxAlternatives = 1;

  if (callbacks.onStart) recognition.onstart = callbacks.onStart;
  if (callbacks.onEnd) recognition.onend = callbacks.onEnd;
  if (callbacks.onError) recognition.onerror = callbacks.onError;

  recognition.onresult = (event: any) => {
    let interim = '';
    let finalTranscript = '';

    for (let i = event.resultIndex; i < event.results.length; ++i) {
      const item = event.results[i];
      if (item.isFinal) {
        finalTranscript += item[0].transcript;
      } else {
        interim += item[0].transcript;
      }
    }

    if (interim && callbacks.onInterimResult) {
      callbacks.onInterimResult(interim);
    }
    if (finalTranscript && callbacks.onResult) {
      callbacks.onResult(finalTranscript);
    }
  };

  return recognition;
}

