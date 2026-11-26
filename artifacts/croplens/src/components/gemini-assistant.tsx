import { useState, useEffect, useRef, useMemo, type FormEvent, type ChangeEvent } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Info,
  Mic,
  MicOff,
  Clock,
  Trash2,
  MapPin,
  Leaf,
  Sprout,
  Droplets,
  CloudSun,
  Bug,
  Activity,
  ChevronRight,
  RefreshCw,
  X,
  Camera,
  Image as ImageIcon,
  Copy,
  Check,
  Radio,
  ExternalLink,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { useI18n } from '@/components/i18n-context';
import { useLocationService } from '@/components/location-context';
import {
  geminiClient,
  type AgricultureAdvice,
  type ChatHistoryItem,
} from '@/lib/gemini-client';
import { speakText as speakVoice, stopSpeaking, createSpeechRecognizer } from '@/lib/voice';
import { weatherService, type WeatherForecast } from '@/lib/weather-service';
import type { AppLanguage } from '@/lib/locales/types';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text?: string;
  image?: string;
  advice?: AgricultureAdvice;
  timestamp: number;
  isStreaming?: boolean;
  rawStreamText?: string;
  error?: string;
  failedQuery?: string;
}

// Multi-language localized UI labels & prompt templates for all 22 scheduled languages
const ASSISTANT_LOCALES: Record<
  string,
  {
    title: string;
    subTitle: string;
    liveBadge: string;
    activeContext: string;
    clearContext: string;
    history: string;
    reset: string;
    noHistory: string;
    inputPlaceholder: string;
    listening: string;
    processingSpeech: string;
    thinking: string;
    readAloud: string;
    stopAudio: string;
    copied: string;
    copyAdvice: string;
    attachPhoto: string;
    removePhoto: string;
    offlineMode: string;
    verifiedICAR: string;
    quickTopics: {
      allCrops: string;
      disease: string;
      irrigation: string;
      fertilizer: string;
      weather: string;
      mandi: string;
      pest: string;
      organic: string;
    };
    defaultPrompts: string[];
    cropPrompts: {
      tomato: string[];
      mango: string[];
      rice: string[];
      chilli: string[];
      cotton: string[];
    };
  }
> = {
  en: {
    title: 'KRISHI AI Assistant',
    subTitle: 'Universal Agricultural Intelligence & Agronomy Advisor',
    liveBadge: 'AI Agronomic Advisor',
    activeContext: 'Active Crop Context:',
    clearContext: 'Clear focus',
    history: 'History',
    reset: 'Reset Chat',
    noHistory: 'No previous agricultural inquiries saved.',
    inputPlaceholder: 'Ask about any crop, pest, disease, fertilizer, soil, water, weather, or market...',
    listening: 'Listening to your voice... Speak your question',
    processingSpeech: 'Understanding speech...',
    thinking: 'Krishi AI is analyzing agronomic records & formulating advice...',
    readAloud: 'Read aloud',
    stopAudio: 'Stop voice',
    copied: 'Advice copied to clipboard!',
    copyAdvice: 'Copy advice',
    attachPhoto: 'Attach crop/leaf photo',
    removePhoto: 'Remove photo',
    offlineMode: 'ICAR Verified Offline Knowledge',
    verifiedICAR: 'Grounded in ICAR & Agricultural Extension Standards',
    quickTopics: {
      allCrops: '🌱 Any Crop Info',
      disease: '🩺 Leaf / Disease Diagnosis',
      irrigation: '💧 Irrigation Advice',
      fertilizer: '🌾 Fertilizer & Soil Health',
      weather: '🌤 Weather & Spray Window',
      mandi: '💰 Mandi & Market Prices',
      pest: '🐛 Pest Control (IPM)',
      organic: '🌿 Organic / Bio-Farming',
    },
    defaultPrompts: [
      'Why are my tomato leaves turning yellow with dark spots?',
      'What type of soil and climate is best for mango cultivation?',
      'Will it rain today and is it safe to spray pesticides?',
      'How to treat chilli thrips and leaf curl organically?',
      'What is the ideal fertilizer dosage for paddy during panicle stage?',
    ],
    cropPrompts: {
      tomato: [
        'How to cure tomato leaf curl virus and whitefly infestation?',
        'What is the optimal drip irrigation schedule for tomato?',
        'How to prevent flower and blossom drop in tomato?',
        'How to treat blossom end rot (calcium deficiency) in tomato?',
      ],
      mango: [
        'What fertilizers should I apply to mango before flowering?',
        'How to control mango hopper and powdery mildew?',
        'What causes fruit drop and fruit splitting in mango?',
        'How to manage post-harvest anthracnose in mangoes?',
      ],
      rice: [
        'How to control stem borer and leaf blast in paddy?',
        'What is the recommended AWD irrigation schedule for rice?',
        'What is the ideal NPK split application for paddy?',
      ],
      chilli: [
        'How to treat thrips, mites, and leaf curl in chilli organically?',
        'What is the best foliar spray for chilli fruit setting?',
        'How to prevent dieback and anthracnose in chilli crop?',
      ],
      cotton: [
        'How to manage pink bollworm and whitefly in Bt cotton?',
        'What micronutrients are needed during cotton square formation?',
        'How to prevent leaf reddening (magnesium deficiency) in cotton?',
      ],
    },
  },
  hi: {
    title: 'कृषि एआई (KRISHI AI)',
    subTitle: 'सर्वसमावेशी कृषि बुद्धिमत्ता एवं विशेषज्ञ परामर्श',
    liveBadge: 'लाइव कृषि विशेषज्ञ',
    activeContext: 'सक्रिय फसल संदर्भ:',
    clearContext: 'हटाएं',
    history: 'इतिहास',
    reset: 'रीसेट करें',
    noHistory: 'कोई पिछला कृषि प्रश्न सहेजा नहीं गया है।',
    inputPlaceholder: 'किसी भी फसल, कीट, रोग, खाद, मिट्टी, सिंचाई, मौसम या मंडी के बारे में पूछें...',
    listening: 'आपकी आवाज सुनी जा रही है... अपना प्रश्न बोलें',
    processingSpeech: 'आवाज को समझा जा रहा है...',
    thinking: 'कृषि एआई वैज्ञानिक विश्लेषण कर परामर्श तैयार कर रहा है...',
    readAloud: 'बोलकर सुनाएं',
    stopAudio: 'आवाज रोकें',
    copied: 'कृषि सलाह कॉपी हो गई!',
    copyAdvice: 'सलाह कॉपी करें',
    attachPhoto: 'पत्ती या फसल का फोटो लगाएं',
    removePhoto: 'फोटो हटाएं',
    offlineMode: 'आईसीएआर प्रमाणित ज्ञानकोष',
    verifiedICAR: 'आईसीएआर और कृषि अनुसंधान मानकों पर आधारित',
    quickTopics: {
      allCrops: '🌱 किसी भी फसल की जानकारी',
      disease: '🩺 पत्ती व रोग पहचान',
      irrigation: '💧 सिंचाई व जल प्रबंधन',
      fertilizer: '🌾 खाद व मिट्टी स्वास्थ्य',
      weather: '🌤 मौसम व छिड़काव समय',
      mandi: '💰 मंडी भाव व बिक्री',
      pest: '🐛 कीट नियंत्रण (आईपीएम)',
      organic: '🌿 प्राकृतिक व जैविक खेती',
    },
    defaultPrompts: [
      'टमाटर की पत्तियों पर पीले-काले धब्बे कैसे ठीक करें?',
      'आम की खेती के लिए सबसे उपयुक्त मिट्टी और जलवायु कौन सी है?',
      'क्या आज बारिश होगी और क्या मैं कीटनाशक छिड़क सकता हूँ?',
      'मिर्च में थ्रिप्स और पत्ती मरोड़ का जैविक उपचार बताएं',
      'धान में कल्ले फूटते समय यूरिया और खाद की सही मात्रा क्या है?',
    ],
    cropPrompts: {
      tomato: [
        'टमाटर में पत्ती मरोड़ रोग और सफेद मक्खी की रोकथाम कैसे करें?',
        'टमाटर की फसल में ड्रिप सिंचाई का सही समय क्या है?',
        'टमाटर में फूल व फल गिरने से रोकने के उपाय क्या हैं?',
        'टमाटर में कैल्शियम की कमी (BER) के लक्षण और उपचार बताएं',
      ],
      mango: [
        'आम में बौर (मंजर) आने से पहले कौन सी खाद डालनी चाहिए?',
        'आम के भुनगा (हॉपर) और पाउडरी मिल्ड्यू की रोकथाम कैसे करें?',
        'आम के फल फटने और गिरने की समस्या से कैसे बचें?',
      ],
      rice: [
        'धान के तना छेदक और झुलसा (ब्लास्ट) रोग का प्रभावी उपचार',
        'धान में कल्ले फूटने के समय पानी कितना रखना चाहिए?',
        'धान में यूरिया और पोटाश की सही मात्रा व समय बताएं',
      ],
      chilli: [
        'मिर्च में थ्रिप्स और मरोड़िया रोग का जैविक उपचार',
        'मिर्च में अधिक फूल और फल लाने के लिए क्या छिड़कें?',
      ],
      cotton: [
        'कपास में गुलाबी सुंडी और सफेद मक्खी का नियंत्रण',
        'कपास में पत्तियां लाल होने (मैग्नीशियम कमी) का उपचार',
      ],
    },
  },
  kn: {
    title: 'ಕೃಷಿ AI ಸಹಾಯಕ (KRISHI AI)',
    subTitle: 'ಸಮಗ್ರ ಕೃಷಿ ಜ್ಞಾನ ಮತ್ತು ರೈತ ಮಿತ್ರ ಸಲಹೆಗಾರ',
    liveBadge: 'ಕೃಷಿ ತಜ್ಞ AI',
    activeContext: 'ಸಕ್ರಿಯ ಬೆಳೆ ವಿವರ:',
    clearContext: 'ತೆರವುಗೊಳಿಸಿ',
    history: 'ಹಿಂದಿನ ಪ್ರಶ್ನೆಗಳು',
    reset: 'ಮರುಹೊಂದಿಸಿ',
    noHistory: 'ಹಿಂದಿನ ಯಾವುದೇ ಕೃಷಿ ಪ್ರಶ್ನೆಗಳು ಉಳಿಸಲಾಗಿಲ್ಲ.',
    inputPlaceholder: 'ಯಾವುದೇ ಬೆಳೆ, ಕೀಟ, ರೋಗ, ಗೊಬ್ಬರ, ಮಣ್ಣು, ನೀರಾವರಿ, ಹವಾಮಾನ ಅಥವಾ ಮಾರುಕಟ್ಟೆ ಬಗ್ಗೆ ಕೇಳಿ...',
    listening: 'ಧ್ವನಿಯನ್ನು ಆಲಿಸಲಾಗುತ್ತಿದೆ... ನಿಮ್ಮ ಪ್ರಶ್ನೆ ಮಾತನಾಡಿ',
    processingSpeech: 'ಧ್ವನಿ ಪ್ರಕ್ರಿಯೆಗೊಳಿಸಲಾಗುತ್ತಿದೆ...',
    thinking: 'ಕೃಷಿ AI ಕೃಷಿ ವೈಜ್ಞಾನಿಕ ಸಲಹೆಯನ್ನು ಸಿದ್ಧಪಡಿಸುತ್ತಿದೆ...',
    readAloud: 'ಓದಿ ಹೇಳಿ',
    stopAudio: 'ಧ್ವನಿ ನಿಲ್ಲಿಸಿ',
    copied: 'ಸಲಹೆಯನ್ನು ನಕಲಿಸಲಾಗಿದೆ!',
    copyAdvice: 'ಸಲಹೆ ನಕಲಿಸಿ',
    attachPhoto: 'ಎಲೆ ಅಥವಾ ಬೆಳೆಯ ಫೋಟೋ ಲಗತ್ತಿಸಿ',
    removePhoto: 'ಫೋಟೋ ತೆಗೆಯಿರಿ',
    offlineMode: 'ICAR ಪ್ರಮಾಣಿತ ಜ್ಞಾನಕೋಶ',
    verifiedICAR: 'ICAR ಮತ್ತು ಕೃಷಿ ಸಂಶೋಧನಾ ಮಾನದಂಡಗಳ ಆಧಾರಿತ',
    quickTopics: {
      allCrops: '🌱 ಯಾವುದೇ ಬೆಳೆ ಮಾಹಿತಿ',
      disease: '🩺 ಎಲೆ / ರೋಗ ಪತ್ತೆ',
      irrigation: '💧 ನೀರಾವರಿ ಸಲಹೆ',
      fertilizer: '🌾 ರಸಗೊಬ್ಬರ & ಮಣ್ಣು',
      weather: '🌤 ಹವಾಮಾನ & ಸಿಂಪರಣೆ',
      mandi: '💰 ಮಾರುಕಟ್ಟೆ ಧಾರಣೆ',
      pest: '🐛 ಕೀಟ ನಿಯಂತ್ರಣ (IPM)',
      organic: '🌿 ಸಾವಯವ ಕೃಷಿ',
    },
    defaultPrompts: [
      'ಟೊಮೇಟೊ ಎಲೆಗಳು ಹಳದಿಯಾಗುತ್ತಿರುವುದಕ್ಕೆ ಕಾರಣ ಮತ್ತು ಪರಿಹಾರವೇನು?',
      'ಮಾವಿನ ಬೆಳೆಗೆ ಯಾವ ಬಗೆಯ ಮಣ್ಣು ಮತ್ತು ಹವಾಮಾನ ಹೆಚ್ಚು ಸೂಕ್ತ?',
      'ಇಂದು ಮಳೆ ಬರುತ್ತದೆಯೇ ಮತ್ತು ಕೀಟನಾಶಕ ಸಿಂಪಡಿಸಬಹುದೇ?',
      'ಮೆಣಸಿನಕಾಯಿ ನುಸಿ ಮತ್ತು ಮುದುಡು ರೋಗಕ್ಕೆ ಸಾವಯವ ಚಿಕಿತ್ಸೆ ತಿಳಿಸಿ',
      'ಭತ್ತಕ್ಕೆ ಗೊಬ್ಬರ ಯಾವಾಗ ಮತ್ತು ಎಷ್ಟು ಹಾಕಬೇಕು?',
    ],
    cropPrompts: {
      tomato: [
        'ಟೊಮೇಟೊ ಎಲೆ ಚುಕ್ಕೆ ಮತ್ತು ಮುದುಡು ರೋಗಕ್ಕೆ ಪರಿಹಾರವೇನು?',
        'ಟೊಮೇಟೊ ಹೂವು ಉದುರುವುದನ್ನು ತಡೆಯುವುದು ಹೇಗೆ?',
        'ಟೊಮೇಟೊ ಬೆಳೆಗೆ ಹನಿ ನೀರಾವರಿ ವೇಳಾಪಟ್ಟಿ ತಿಳಿಸಿ',
      ],
      mango: [
        'ಮಾವಿನಲ್ಲಿ ಹೂ ಬಿಡುವ ಮುನ್ನ ಯಾವ ಗೊಬ್ಬರ ಹಾಕಬೇಕು?',
        'ಮಾವಿನ ಜಿಗಿಹುಳು ಮತ್ತು ಬೂದಿ ರೋಗ ನಿಯಂತ್ರಣ ಹೇಗೆ?',
        'ಮಾವಿನ ಕಾಯಿ ಉದುರುವುದು ಮತ್ತು ಒಡೆಯುವುದನ್ನು ತಡೆಯುವುದು ಹೇಗೆ?',
      ],
      rice: [
        'ಭತ್ತದ ಕಾಂಡ ಕೊರೆಯುವ ಹುಳು ಮತ್ತು ಬೆಂಕಿ ರೋಗ ನಿಯಂತ್ರಣ',
        'ಭತ್ತದಲ್ಲಿ ಕವಲೊಡೆಯುವ ಹಂತದಲ್ಲಿ ನೀರು ನಿರ್ವಹಣೆ ಹೇಗೆ?',
      ],
      chilli: [
        'ಮೆಣಸಿನಕಾಯಿ ಮುದುಡು ರೋಗ ಮತ್ತು ನುಸಿ ನಿಯಂತ್ರಣ ಹೇಗೆ?',
        'ಮೆಣಸಿನ ಗಿಡದಲ್ಲಿ ಹೆಚ್ಚು ಹೂವು ಕಾಯಿ ಕಟ್ಟಲು ಏನು ಮಾಡಬೇಕು?',
      ],
      cotton: [
        'ಹತ್ತಿಯ ಗುಲಾಬಿ ಕಾಯಿಕೊರಕ ಮತ್ತು ಬಿಳಿ ನೊಣ ನಿಯಂತ್ರಣ',
        'ಹತ್ತಿ ಎಲೆಗಳು ಕೆಂಪಾಗುವುದನ್ನು ತಡೆಯುವುದು ಹೇಗೆ?',
      ],
    },
  },
};

export function GeminiAssistant() {
  const { language, t } = useI18n();
  const { location } = useLocationService();

  // Active locale strings with fallback to English
  const loc = useMemo(() => {
    return ASSISTANT_LOCALES[language] || ASSISTANT_LOCALES.en;
  }, [language]);

  // Conversational Context State
  const [currentCrop, setCurrentCrop] = useState<string | null>(null);
  const [currentCropStage, setCurrentCropStage] = useState<string | null>(null);
  const [currentProblem, setCurrentProblem] = useState<string | null>(null);
  const [weatherForecast, setWeatherForecast] = useState<WeatherForecast | null>(null);

  // Attached Image state for multimodal chat
  const [attachedImage, setAttachedImage] = useState<{ base64: string; mimeType: string; preview: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // UI status states
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [interimVoiceText, setInterimVoiceText] = useState('');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyItems, setHistoryItems] = useState<ChatHistoryItem[]>(() =>
    geminiClient.getHistory(),
  );
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognizerRef = useRef<any>(null);

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      sender: 'assistant',
      text: t('assistant.welcome') || loc.defaultPrompts[0],
      timestamp: Date.now(),
    },
  ]);

  // Load weather forecast for user's location
  useEffect(() => {
    let cancelled = false;
    async function loadWeather() {
      if (!location) return;
      try {
        const wf = await weatherService.getForecast(location.latitude, location.longitude);
        if (!cancelled) {
          setWeatherForecast(wf);
        }
      } catch (err) {
        console.warn('Could not preload weather for assistant context:', err);
      }
    }
    loadWeather();
    return () => {
      cancelled = true;
    };
  }, [location]);

  // Update welcome message when language changes if only welcome is present
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [
          {
            id: 'welcome',
            sender: 'assistant',
            text: t('assistant.welcome') || loc.subTitle,
            timestamp: Date.now(),
          },
        ];
      }
      return prev;
    });
  }, [language, t, loc]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading, interimVoiceText]);

  // Dynamic context-aware suggestions based on active crop or general state
  const dynamicSuggestions = useMemo(() => {
    if (currentCrop) {
      const lower = currentCrop.toLowerCase();
      if (lower.includes('tomato') || lower.includes('टमाटर') || lower.includes('ಟೊಮೇಟೊ')) {
        return loc.cropPrompts.tomato || ASSISTANT_LOCALES.en.cropPrompts.tomato;
      }
      if (lower.includes('mango') || lower.includes('आम') || lower.includes('ಮಾವು')) {
        return loc.cropPrompts.mango || ASSISTANT_LOCALES.en.cropPrompts.mango;
      }
      if (lower.includes('rice') || lower.includes('paddy') || lower.includes('धान') || lower.includes('ಭತ್ತ')) {
        return loc.cropPrompts.rice || ASSISTANT_LOCALES.en.cropPrompts.rice;
      }
      if (lower.includes('chilli') || lower.includes('मिर्च') || lower.includes('ಮೆಣಸಿನಕಾಯಿ')) {
        return loc.cropPrompts.chilli || ASSISTANT_LOCALES.en.cropPrompts.chilli;
      }
      if (lower.includes('cotton') || lower.includes('कपास') || lower.includes('ಹತ್ತಿ')) {
        return loc.cropPrompts.cotton || ASSISTANT_LOCALES.en.cropPrompts.cotton;
      }
    }
    return loc.defaultPrompts;
  }, [currentCrop, loc]);

  const locationLabel = location
    ? [location.placeName, location.district, location.state].filter(Boolean).join(', ')
    : 'Local Farm';

  // Handle Photo Attachment
  const handleImagePick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setMessages((prev) => [
        ...prev,
        {
          id: `warn-${Date.now()}`,
          sender: 'assistant',
          text: '⚠️ Please select a valid image file (JPG, PNG, or WebP).',
          timestamp: Date.now(),
        },
      ]);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string) || '';
      setAttachedImage({
        base64,
        mimeType: file.type || 'image/jpeg',
        preview: URL.createObjectURL(file),
      });
    };
    reader.readAsDataURL(file);
    // Reset file input so same file can be reselected if needed
    e.target.value = '';
  };

  const removeAttachedImage = () => {
    setAttachedImage(null);
  };

  // Voice speech synthesis
  const speakText = (text: string, id: string) => {
    if (speakingId === id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    stopSpeaking();
    setSpeakingId(id);
    speakVoice(text, language, {
      onEnd: () => setSpeakingId(null),
      onError: () => setSpeakingId(null),
    });
  };

  // Voice recognition
  const toggleListening = () => {
    if (listening) {
      if (recognizerRef.current) {
        recognizerRef.current.stop();
      }
      setListening(false);
      setInterimVoiceText('');
      return;
    }

    const rec = createSpeechRecognizer(language, {
      onStart: () => {
        setListening(true);
        setInterimVoiceText('');
      },
      onInterimResult: (interim) => {
        setInterimVoiceText(interim);
      },
      onEnd: () => {
        setListening(false);
      },
      onError: (err) => {
        console.warn('Speech recognition error:', err);
        setListening(false);
        setInterimVoiceText('');
      },
      onResult: (transcript) => {
        if (transcript) {
          setInput(transcript);
          setInterimVoiceText('');
          handleSend(transcript);
        }
      },
    });

    if (!rec) {
      setMessages((prev) => [
        ...prev,
        {
          id: `voice-warn-${Date.now()}`,
          sender: 'assistant',
          text: '⚠️ Speech recognition is not supported or permission was denied in this browser. You can type your query in the box below.',
          timestamp: Date.now(),
        },
      ]);
      return;
    }

    recognizerRef.current = rec;
    rec.start();
  };

  // Copy advice to clipboard
  const handleCopyAdvice = (advice: AgricultureAdvice, id: string) => {
    const textToCopy = `🌾 KRISHI RAKSHAK ADVISORY:
Crop: ${advice.detectedCrop || 'General Agriculture'}
Answer: ${advice.directAnswer}
${advice.whyHappening ? `\n🔍 Cause: ${advice.whyHappening}` : ''}
${advice.whatToDo?.length ? `\n✅ Action Steps:\n${advice.whatToDo.map((s, i) => `${i + 1}. ${s}`).join('\n')}` : ''}
${advice.whatToAvoid?.length ? `\n❌ Avoid:\n${advice.whatToAvoid.map((s) => `• ${s}`).join('\n')}` : ''}
${advice.importantWarning ? `\n⚠️ Safety: ${advice.importantWarning}` : ''}`;

    navigator.clipboard?.writeText(textToCopy).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2500);
    });
  };

  const handleSend = async (queryText?: string) => {
    const textToSend = (queryText || input).trim();
    if ((!textToSend && !attachedImage) || loading) return;

    const userImgPreview = attachedImage?.base64;
    const userImgMime = attachedImage?.mimeType;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: textToSend || (attachedImage ? '📷 Please diagnose this crop/plant photograph.' : ''),
      image: userImgPreview,
      timestamp: Date.now(),
    };

    const aiMessageId = `ai-${Date.now()}`;
    const initialAiMessage: ChatMessage = {
      id: aiMessageId,
      sender: 'assistant',
      isStreaming: true,
      rawStreamText: '',
      timestamp: Date.now() + 1,
    };

    setMessages((prev) => [...prev, userMessage, initialAiMessage]);
    setInput('');
    setAttachedImage(null);
    setLoading(true);

    try {
      const chatHistory = messages
        .filter((m) => m.id !== 'welcome' && !m.isStreaming)
        .map((m) => ({
          role: m.sender === 'user' ? ('user' as const) : ('model' as const),
          text: m.text || m.advice?.directAnswer || m.rawStreamText || '',
        }))
        .filter((h) => h.text.length > 0);

      let weatherContextStr = '';
      if (weatherForecast) {
        const c = weatherForecast.current;
        const d = weatherForecast.days[0];
        weatherContextStr = `Current Temp: ${c.temperature}°C, Humidity: ${c.humidity}%, Condition: ${c.condition}, Today Rain Chance: ${d?.rainProbability ?? 0}%, Wind: ${c.windSpeed} km/h.`;
      }

      let accumulated = '';
      const advice = await geminiClient.askAgricultureAssistantStream(
        {
          prompt: textToSend || 'Please analyze this agricultural specimen photograph and provide diagnosis and care instructions.',
          history: chatHistory,
          language,
          location: location
            ? {
                placeName: location.placeName,
                district: location.district,
                state: location.state,
              }
            : undefined,
          weatherContext: weatherContextStr,
          cropContext: currentCrop || undefined,
          cropStage: currentCropStage || undefined,
          currentProblem: currentProblem || undefined,
          weatherData: weatherForecast,
          imageBase64: userImgPreview,
          mimeType: userImgMime,
        },
        (chunk: string) => {
          accumulated += chunk;
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === aiMessageId
                ? { ...msg, rawStreamText: accumulated }
                : msg
            )
          );
        }
      );

      if (advice.detectedCrop) {
        setCurrentCrop(advice.detectedCrop);
      }
      if (advice.detectedIntent && advice.detectedIntent !== 'general_agronomy') {
        setCurrentProblem(advice.detectedIntent);
      }

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === aiMessageId
            ? {
                ...msg,
                isStreaming: false,
                advice,
                rawStreamText: accumulated,
              }
            : msg
        )
      );
      setHistoryItems(geminiClient.getHistory());
    } catch (err: any) {
      const errorMessage =
        err?.message ||
        'The agricultural intelligence system is momentarily busy. Please try again or ask with more specific details.';

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === aiMessageId
            ? {
                ...msg,
                isStreaming: false,
                error: errorMessage,
                failedQuery: textToSend,
                text: `Notice: ${errorMessage}`,
              }
            : msg
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleSend();
  };

  const clearChat = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    stopSpeaking();
    setSpeakingId(null);
    setCurrentCrop(null);
    setCurrentCropStage(null);
    setCurrentProblem(null);
    setAttachedImage(null);
    setMessages([
      {
        id: 'welcome-cleared',
        sender: 'assistant',
        text:
          language === 'hi'
            ? 'बातचीत रीसेट कर दी गई है। आप नया कृषि प्रश्न पूछ सकते हैं।'
            : language === 'kn'
            ? 'ಸಂಭಾಷಣೆ ಮರುಹೊಂದಿಸಲಾಗಿದೆ. ನಿಮ್ಮ ಮುಂದಿನ ಕೃಷಿ ಪ್ರಶ್ನೆ ಕೇಳಿ.'
            : 'Conversation cleared. Ready for your next agricultural question.',
        timestamp: Date.now(),
      },
    ]);
  };

  // Get localized intent label
  const getIntentBadge = (intent?: string) => {
    if (!intent) return null;
    switch (intent) {
      case 'weather_inquiry':
        return { label: '🌦️ Weather Advisory', color: 'blue' };
      case 'crop_health_disease':
        return { label: '🩺 Crop Pathology & Disease', color: 'red' };
      case 'pest_management':
        return { label: '🐛 Pest Management (IPM)', color: 'amber' };
      case 'soil_soil_health':
        return { label: '🧪 Soil Fertility & Nutrition', color: 'green' };
      case 'irrigation_water':
        return { label: '💧 Water & Irrigation', color: 'cyan' };
      case 'sowing_cultivation':
        return { label: '🌱 Sowing & Cultivation', color: 'emerald' };
      case 'harvesting_storage':
        return { label: '📦 Harvesting & Storage', color: 'purple' };
      case 'organic_farming':
        return { label: '🌿 Organic Agriculture', color: 'teal' };
      case 'market_economics':
        return { label: '📈 Mandi & Economics', color: 'gold' };
      default:
        return { label: '🌾 Agronomic Advisory', color: 'gray' };
    }
  };

  return (
    <div className="gemini-assistant-container flex flex-col gap-3.5 max-w-5xl mx-auto w-full">
      {/* Top Header Card */}
      <div className="card card-padding flex justify-between items-center flex-wrap gap-2.5 bg-card border border-border/80 shadow-sm rounded-xl">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 shadow-inner">
            <Sparkles size={22} className="animate-pulse" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-bold text-foreground m-0 tracking-tight">
                {loc.title}
              </h2>
              <span className="pill gold text-[11px] px-2 py-0.5 font-semibold">
                {loc.liveBadge}
              </span>
            </div>
            <span className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5 truncate">
              <MapPin size={12} className="shrink-0 text-emerald-600" /> {locationLabel} · {loc.verifiedICAR}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="ghost-button text-xs h-9 px-3 flex items-center gap-1.5 border border-border/60 hover:bg-secondary/50 rounded-lg transition"
            onClick={() => setHistoryOpen(!historyOpen)}
            data-testid="button-toggle-gemini-history"
          >
            <Clock size={14} /> {loc.history} ({historyItems.length})
          </button>
          <button
            type="button"
            className="ghost-button text-xs h-9 px-3 flex items-center gap-1.5 border border-border/60 hover:bg-secondary/50 rounded-lg transition"
            onClick={clearChat}
            title={loc.reset}
            data-testid="button-clear-gemini-chat"
          >
            <RotateCcw size={14} /> {loc.reset}
          </button>
        </div>
      </div>

      {/* Active Conversation Context Bar */}
      {currentCrop && (
        <div className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3.5 py-2 text-xs sm:text-sm animate-fadeIn">
          <div className="flex items-center gap-2 flex-wrap">
            <Sprout size={16} className="text-emerald-600 shrink-0" />
            <span className="text-foreground">
              <strong>{loc.activeContext}</strong>{' '}
              <span className="text-emerald-600 font-bold underline decoration-emerald-400 underline-offset-2">
                {currentCrop}
              </span>
            </span>
            {currentCropStage && (
              <span className="pill gray text-[11px] px-2 py-0.5">
                Stage: {currentCropStage}
              </span>
            )}
            {currentProblem && (
              <span className="pill amber text-[11px] px-2 py-0.5">
                Focus: {currentProblem.replace(/_/g, ' ')}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              setCurrentCrop(null);
              setCurrentCropStage(null);
              setCurrentProblem(null);
            }}
            className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1 px-2 py-1 rounded hover:bg-destructive/10 transition"
            title="Clear crop context"
          >
            <X size={13} /> {loc.clearContext}
          </button>
        </div>
      )}

      {/* History Drawer */}
      {historyOpen && (
        <div className="card card-padding bg-secondary/30 border border-dashed border-border rounded-xl animate-fadeIn">
          <div className="flex justify-between items-center mb-2.5">
            <span className="eyebrow text-emerald-600 font-semibold text-xs tracking-wider uppercase">
              {loc.history} & Saved Inquiries
            </span>
            {historyItems.length > 0 && (
              <button
                type="button"
                className="ghost-button text-xs py-1 px-2.5 h-7 text-destructive hover:bg-destructive/10"
                onClick={() => {
                  geminiClient.clearHistory();
                  setHistoryItems([]);
                }}
              >
                <Trash2 size={12} /> Clear all
              </button>
            )}
          </div>
          {historyItems.length === 0 ? (
            <p className="text-xs text-muted-foreground m-0">{loc.noHistory}</p>
          ) : (
            <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
              {historyItems.map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-lg bg-card border border-border/80 hover:border-emerald-500/50 cursor-pointer transition shadow-2xs"
                  onClick={() => {
                    setMessages((prev) => [
                      ...prev,
                      { id: `hist-q-${item.id}`, sender: 'user', text: item.prompt, timestamp: item.timestamp },
                      { id: `hist-a-${item.id}`, sender: 'assistant', advice: item.response, timestamp: item.timestamp + 1 },
                    ]);
                    setHistoryOpen(false);
                  }}
                >
                  <strong className="text-xs text-foreground block font-medium">
                    {item.prompt}
                  </strong>
                  <span className="text-[10px] text-muted-foreground flex items-center gap-2 mt-1">
                    <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                    <span>•</span>
                    <span className="capitalize">{item.topic || 'General Agronomy'}</span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Categorized Quick Inquiries Chips */}
      <div className="flex gap-2 flex-wrap items-center">
        <button
          type="button"
          className="filter-chip text-xs px-2.5 py-1.5 rounded-full border border-border/70 hover:border-emerald-500/50 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition flex items-center gap-1.5"
          onClick={() => handleSend(loc.quickTopics.allCrops)}
          disabled={loading}
        >
          {loc.quickTopics.allCrops}
        </button>
        <button
          type="button"
          className="filter-chip text-xs px-2.5 py-1.5 rounded-full border border-border/70 hover:border-emerald-500/50 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition flex items-center gap-1.5"
          onClick={() => handleSend(loc.quickTopics.disease)}
          disabled={loading}
        >
          {loc.quickTopics.disease}
        </button>
        <button
          type="button"
          className="filter-chip text-xs px-2.5 py-1.5 rounded-full border border-border/70 hover:border-emerald-500/50 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition flex items-center gap-1.5"
          onClick={() => handleSend(loc.quickTopics.irrigation)}
          disabled={loading}
        >
          {loc.quickTopics.irrigation}
        </button>
        <button
          type="button"
          className="filter-chip text-xs px-2.5 py-1.5 rounded-full border border-border/70 hover:border-emerald-500/50 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition flex items-center gap-1.5"
          onClick={() => handleSend(loc.quickTopics.fertilizer)}
          disabled={loading}
        >
          {loc.quickTopics.fertilizer}
        </button>
        <button
          type="button"
          className="filter-chip text-xs px-2.5 py-1.5 rounded-full border border-border/70 hover:border-emerald-500/50 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition flex items-center gap-1.5"
          onClick={() => handleSend(loc.quickTopics.weather)}
          disabled={loading}
        >
          {loc.quickTopics.weather}
        </button>
        <button
          type="button"
          className="filter-chip text-xs px-2.5 py-1.5 rounded-full border border-border/70 hover:border-emerald-500/50 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition flex items-center gap-1.5"
          onClick={() => handleSend(loc.quickTopics.mandi)}
          disabled={loading}
        >
          {loc.quickTopics.mandi}
        </button>
        <button
          type="button"
          className="filter-chip text-xs px-2.5 py-1.5 rounded-full border border-border/70 hover:border-emerald-500/50 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition flex items-center gap-1.5"
          onClick={() => handleSend(loc.quickTopics.pest)}
          disabled={loading}
        >
          {loc.quickTopics.pest}
        </button>
        <button
          type="button"
          className="filter-chip text-xs px-2.5 py-1.5 rounded-full border border-border/70 hover:border-emerald-500/50 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition flex items-center gap-1.5"
          onClick={() => handleSend(loc.quickTopics.organic)}
          disabled={loading}
        >
          {loc.quickTopics.organic}
        </button>
      </div>

      {/* Suggested Contextual Questions */}
      <div className="flex gap-1.5 flex-wrap">
        {dynamicSuggestions.slice(0, 4).map((q, idx) => (
          <button
            key={idx}
            type="button"
            className="text-[11px] sm:text-xs px-2.5 py-1 rounded-lg bg-secondary/40 hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-400 border border-border/60 transition text-left"
            onClick={() => handleSend(q)}
            disabled={loading}
            data-testid={`button-quick-q-${idx}`}
          >
            <Leaf size={11} className="inline mr-1 text-emerald-600" /> {q}
          </button>
        ))}
      </div>

      {/* Voice Recognition Live Status Banner */}
      {listening && (
        <div className="bg-emerald-500/15 border border-emerald-500/40 text-emerald-800 dark:text-emerald-200 px-4 py-2.5 rounded-xl flex items-center justify-between gap-3 animate-pulse">
          <div className="flex items-center gap-2.5 min-w-0">
            <Radio size={18} className="text-red-500 animate-ping shrink-0" />
            <div className="min-w-0">
              <span className="text-xs font-semibold block">{loc.listening}</span>
              <span className="text-xs italic text-emerald-900 dark:text-emerald-100 truncate block">
                {interimVoiceText || loc.processingSpeech}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={toggleListening}
            className="text-xs bg-red-500 text-white px-3 py-1 rounded-md font-medium shrink-0 shadow-sm"
          >
            Stop
          </button>
        </div>
      )}

      {/* Messages Stream */}
      <div
        className="card card-padding bg-card min-h-[420px] max-h-[580px] overflow-y-auto flex flex-col gap-4 border border-border rounded-xl shadow-inner p-4 sm:p-5"
      >
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'} w-full`}
          >
            {m.sender === 'user' ? (
              <div className="max-w-[85%] bg-emerald-600 text-white px-4 py-2.5 rounded-2xl rounded-br-xs text-sm leading-relaxed shadow-sm">
                {m.image && (
                  <div className="mb-2 rounded-lg overflow-hidden border border-white/20 max-w-[220px]">
                    <img src={m.image} alt="User upload" className="w-full h-auto object-cover max-h-48" />
                  </div>
                )}
                <p className="m-0 font-normal">{m.text}</p>
                <span className="text-[10px] text-emerald-100/70 block text-right mt-1">
                  {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ) : (
              <div className="max-w-[96%] sm:max-w-[92%] bg-secondary/30 border border-border/80 px-4 py-3.5 rounded-2xl rounded-bl-xs flex flex-col gap-3 shadow-xs">
                {/* Regular text message (e.g. welcome) */}
                {m.text && !m.advice && !m.isStreaming && (
                  <p className="m-0 text-sm text-foreground leading-relaxed whitespace-pre-line">
                    {m.text}
                  </p>
                )}

                {/* Error state with retry option */}
                {m.error && (
                  <div className="flex flex-col gap-2">
                    <p className="m-0 text-sm text-red-600 dark:text-red-400 font-medium">
                      ⚠️ {m.error}
                    </p>
                    {m.failedQuery && (
                      <button
                        type="button"
                        onClick={() => handleSend(m.failedQuery)}
                        className="self-start text-xs bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-xs transition font-medium"
                      >
                        <RefreshCw size={13} /> Retry Question
                      </button>
                    )}
                  </div>
                )}

                {/* Streaming text state */}
                {m.isStreaming && (
                  <div className="flex flex-col gap-2">
                    {m.rawStreamText ? (
                      <div className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                        {m.rawStreamText}
                        <span className="inline-block w-2 h-4 bg-emerald-600 ml-1 animate-pulse align-middle" />
                      </div>
                    ) : (
                      <div className="flex items-center gap-2.5 text-xs text-emerald-800 dark:text-emerald-200 py-1 font-medium animate-pulse">
                        <div className="w-4 h-4 rounded-full border-2 border-emerald-600 border-t-transparent animate-spin" />
                        <span>{loc.thinking}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Structured Agriculture Advice (after stream complete or fallback) */}
                {!m.isStreaming && m.advice && (
                  <div className="flex flex-col gap-3">
                    {/* Metadata Header: Intent Badge & Crop Info */}
                    <div className="flex items-center justify-between gap-2 flex-wrap pb-1 border-b border-border/60">
                      <div className="flex items-center gap-2 flex-wrap">
                        {m.advice.detectedIntent && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                            {getIntentBadge(m.advice.detectedIntent)?.label || '🌾 Agronomy'}
                          </span>
                        )}
                        {m.advice.detectedCrop && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-300/40">
                            🌱 {m.advice.detectedCrop} {m.advice.scientificName ? `(${m.advice.scientificName})` : ''}
                          </span>
                        )}
                      </div>

                      {m.advice.isOfflineFallback && (
                        <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded flex items-center gap-1">
                          <ShieldCheck size={12} className="text-emerald-600" /> {loc.offlineMode}
                        </span>
                      )}
                    </div>

                    {/* Direct Practical Answer or Full Streamed Text */}
                    <div className="text-sm sm:text-[15px] leading-relaxed font-normal text-foreground whitespace-pre-wrap">
                      {m.rawStreamText || m.advice.directAnswer}
                    </div>

                    {/* Agronomic Root Cause / Biological Mechanism */}
                    {m.advice.whyHappening && (
                      <div className="bg-card border border-border/80 rounded-xl p-3 text-xs sm:text-sm leading-relaxed">
                        <strong className="text-emerald-700 dark:text-emerald-300 block mb-1 text-xs uppercase tracking-wide">
                          🔍 Agronomic Cause & Analysis:
                        </strong>
                        <span className="text-foreground/90">{m.advice.whyHappening}</span>
                      </div>
                    )}

                    {/* Agricultural Weather Guidance (if present) */}
                    {m.advice.weatherGuidance && (
                      <div className="bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/50 rounded-xl p-3 text-xs sm:text-sm flex flex-col gap-1.5">
                        <strong className="text-sky-800 dark:text-sky-200 flex items-center gap-1.5 text-xs uppercase tracking-wide">
                          <CloudSun size={15} /> Real-Time Field Weather Parameters:
                        </strong>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-sky-900 dark:text-sky-100">
                          <div>🌡️ Temp: <strong>{m.advice.weatherGuidance.temperature}°C</strong></div>
                          <div>🌧️ Rain Prob: <strong>{m.advice.weatherGuidance.rainProbability}%</strong></div>
                          <div>💨 Wind: <strong>{m.advice.weatherGuidance.windSpeed} km/h</strong></div>
                          <div>🎯 Spray Feasibility: <strong>{m.advice.weatherGuidance.sprayingWindow || 'Favorable'}</strong></div>
                        </div>
                      </div>
                    )}

                    {/* What to Do (Recommended Actions) */}
                    {m.advice.whatToDo && m.advice.whatToDo.length > 0 && (
                      <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-xl p-3.5 flex flex-col gap-2">
                        <strong className="text-emerald-800 dark:text-emerald-200 text-xs sm:text-sm flex items-center gap-1.5 uppercase tracking-wide font-bold">
                          <CheckCircle2 size={16} className="text-emerald-600 shrink-0" /> Recommended Action & Treatment:
                        </strong>
                        <ul className="m-0 pl-5 text-xs sm:text-sm flex flex-col gap-1.5 text-emerald-950 dark:text-emerald-100 leading-relaxed list-disc">
                          {m.advice.whatToDo.map((step, idx) => (
                            <li key={idx}>{step}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Mistakes & What to Avoid */}
                    {m.advice.whatToAvoid && m.advice.whatToAvoid.length > 0 && (
                      <div className="bg-amber-500/10 border border-amber-500/25 rounded-xl p-3 flex flex-col gap-1.5">
                        <strong className="text-amber-800 dark:text-amber-200 text-xs flex items-center gap-1.5 uppercase tracking-wide font-bold">
                          <XCircle size={15} className="text-amber-600 shrink-0" /> Mistakes to Avoid:
                        </strong>
                        <ul className="m-0 pl-5 text-xs sm:text-sm flex flex-col gap-1 text-amber-950 dark:text-amber-100 list-disc">
                          {m.advice.whatToAvoid.map((avoid, idx) => (
                            <li key={idx}>{avoid}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Long-term Prevention */}
                    {m.advice.prevention && m.advice.prevention.length > 0 && (
                      <div className="bg-card border border-border/70 rounded-xl p-3 flex flex-col gap-1">
                        <strong className="text-foreground text-xs flex items-center gap-1.5 uppercase tracking-wide font-semibold">
                          🛡️ Long-Term Preventive Measures:
                        </strong>
                        <ul className="m-0 pl-5 text-xs text-foreground/80 flex flex-col gap-1 list-disc">
                          {m.advice.prevention.map((prev, idx) => (
                            <li key={idx}>{prev}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Important Safety Warning */}
                    {m.advice.importantWarning && (
                      <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 flex items-start gap-2.5">
                        <AlertTriangle size={16} className="text-red-600 shrink-0 mt-0.5" />
                        <span className="text-xs text-red-900 dark:text-red-200 leading-relaxed">
                          <strong>Safety Precaution:</strong> {m.advice.importantWarning}
                        </span>
                      </div>
                    )}

                    {/* Additional Notes */}
                    {m.advice.additionalInfo && (
                      <div className="text-xs text-muted-foreground border-t border-border/60 pt-2 flex items-start gap-1.5">
                        <Info size={13} className="shrink-0 mt-0.5 text-emerald-600" />
                        <span><strong>Agronomic Note:</strong> {m.advice.additionalInfo}</span>
                      </div>
                    )}

                    {/* Action Bar: Read Aloud & Copy Advice */}
                    <div className="flex items-center gap-2 pt-1 border-t border-border/50">
                      <button
                        type="button"
                        className="ghost-button text-xs h-7 px-2.5 flex items-center gap-1.5 rounded-lg border border-border/60 hover:bg-secondary/60 transition"
                        onClick={() =>
                          speakText(
                            `${m.advice?.directAnswer} ${m.advice?.whatToDo?.join('. ')}`,
                            m.id,
                          )
                        }
                      >
                        {speakingId === m.id ? (
                          <>
                            <VolumeX size={13} className="text-red-500 animate-pulse" /> {loc.stopAudio}
                          </>
                        ) : (
                          <>
                            <Volume2 size={13} className="text-emerald-600" /> {loc.readAloud}
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        className="ghost-button text-xs h-7 px-2.5 flex items-center gap-1.5 rounded-lg border border-border/60 hover:bg-secondary/60 transition"
                        onClick={() => m.advice && handleCopyAdvice(m.advice, m.id)}
                      >
                        {copiedId === m.id ? (
                          <>
                            <Check size={13} className="text-emerald-600" /> {loc.copied}
                          </>
                        ) : (
                          <>
                            <Copy size={13} /> {loc.copyAdvice}
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-3 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl animate-pulse">
            <div className="w-5 h-5 rounded-full border-2 border-emerald-600 border-t-transparent animate-spin" />
            <span className="text-xs sm:text-sm text-emerald-800 dark:text-emerald-200 font-medium">
              {loc.thinking}
            </span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Image Preview Bar before sending */}
      {attachedImage && (
        <div className="flex items-center gap-3 bg-secondary/40 border border-border p-2.5 rounded-xl animate-fadeIn">
          <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-emerald-500/40 shrink-0">
            <img src={attachedImage.base64} alt="Preview" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={removeAttachedImage}
              className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-0.5 shadow hover:bg-red-700"
              title={loc.removePhoto}
            >
              <X size={12} />
            </button>
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-xs font-semibold text-foreground block truncate">
              📷 Photo Attached for Diagnostic Review
            </span>
            <span className="text-[11px] text-muted-foreground block">
              Krishi AI will inspect visual pathology & leaf symptoms alongside your question.
            </span>
          </div>
        </div>
      )}

      {/* Input Bar with Multimodal Controls */}
      <form onSubmit={handleSubmit} className="flex gap-2 items-center">
        {/* Hidden File Input for Image Upload */}
        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          capture="environment"
          onChange={handleImagePick}
          className="hidden"
          id="krishi-chat-image-input"
        />

        {/* Camera / Photo Attachment Button */}
        <button
          type="button"
          className="secondary-button w-11 h-11 p-0 flex items-center justify-center shrink-0 rounded-xl border border-border/80 hover:border-emerald-500/50 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition shadow-2xs"
          onClick={() => fileInputRef.current?.click()}
          title={loc.attachPhoto}
          aria-label={loc.attachPhoto}
          disabled={loading}
          data-testid="button-gemini-photo"
        >
          <Camera size={19} className="text-emerald-600 dark:text-emerald-400" />
        </button>

        {/* Text Input */}
        <input
          type="text"
          className="text-input flex-1 h-11 px-3.5 text-sm rounded-xl border border-border focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 bg-background"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={loc.inputPlaceholder}
          disabled={loading}
          data-testid="input-gemini-query"
        />

        {/* Voice Input Mic Button */}
        <button
          type="button"
          className={`secondary-button w-11 h-11 p-0 flex items-center justify-center shrink-0 rounded-xl border transition shadow-2xs ${
            listening ? 'bg-red-500/15 border-red-500 text-red-500 animate-pulse' : 'border-border/80 hover:border-emerald-500/50'
          }`}
          onClick={toggleListening}
          aria-label="Voice input"
          title="Speak your question"
          data-testid="button-gemini-mic"
        >
          {listening ? <MicOff size={19} className="text-red-500" /> : <Mic size={19} className="text-emerald-600 dark:text-emerald-400" />}
        </button>

        {/* Submit Button */}
        <button
          type="submit"
          className="primary-button h-11 px-4 min-w-[84px] flex items-center justify-center gap-1.5 rounded-xl font-medium bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition"
          disabled={loading || (!input.trim() && !attachedImage)}
          data-testid="button-gemini-send"
        >
          <Send size={15} /> Send
        </button>
      </form>
    </div>
  );
}
