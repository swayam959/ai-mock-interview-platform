import { useState, useRef, useCallback, useEffect } from 'react';

// Web Speech API type declarations
interface SpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}
interface SpeechRecognitionAlternative {
  readonly transcript: string;
  readonly confidence: number;
}
interface SpeechRecognitionResultList {
  readonly length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}
interface MySpeechRecognitionEvent extends Event {
  readonly results: SpeechRecognitionResultList;
  readonly resultIndex: number;
}
interface MySpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: ((this: MySpeechRecognition, ev: Event) => void) | null;
  onresult: ((this: MySpeechRecognition, ev: MySpeechRecognitionEvent) => void) | null;
  onerror: ((this: MySpeechRecognition, ev: Event) => void) | null;
  onend: ((this: MySpeechRecognition, ev: Event) => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
declare global {
  interface Window {
    SpeechRecognition?: new () => MySpeechRecognition;
    webkitSpeechRecognition?: new () => MySpeechRecognition;
  }
}

const FILLER_WORDS = ['um', 'uh', 'like', 'you know', 'basically', 'actually', 'literally', 'right', 'so', 'well'];

interface VoiceAnalysisState {
  isListening: boolean;
  transcript: string;
  wpm: number;
  fillerWordCount: number;
  fillerWords: string[];
  clarityScore: number;
  paceScore: number;
  startListening: () => void;
  stopListening: () => void;
  resetTranscript: () => void;
  isSupported: boolean;
}

export const useVoiceAnalysis = (): VoiceAnalysisState => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [wpm, setWpm] = useState(0);
  const [fillerWordCount, setFillerWordCount] = useState(0);
  const [fillerWords, setFillerWords] = useState<string[]>([]);
  const [clarityScore, setClarityScore] = useState(0);
  const [paceScore, setPaceScore] = useState(0);

  const recognitionRef = useRef<MySpeechRecognition | null>(null);
  const startTimeRef = useRef<number>(0);
  const isSupported = typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  const analyzeTranscript = useCallback((text: string) => {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const wordCount = words.length;

    // Calculate WPM
    const elapsedMinutes = (Date.now() - startTimeRef.current) / 60000;
    const calculatedWpm = elapsedMinutes > 0 ? Math.round(wordCount / elapsedMinutes) : 0;
    setWpm(Math.min(calculatedWpm, 300));

    // Count filler words
    const lowerText = text.toLowerCase();
    const detected: string[] = [];
    let count = 0;
    FILLER_WORDS.forEach((word) => {
      const regex = new RegExp(`\\b${word}\\b`, 'gi');
      const matches = lowerText.match(regex);
      if (matches) {
        count += matches.length;
        if (!detected.includes(word)) detected.push(word);
      }
    });
    setFillerWordCount(count);
    setFillerWords(detected);

    // Calculate clarity score (fewer fillers = better clarity)
    const fillerRatio = wordCount > 0 ? count / wordCount : 0;
    const clarity = Math.max(0, Math.min(100, Math.round((1 - fillerRatio * 5) * 100)));
    setClarityScore(clarity);

    // Calculate pace score (ideal WPM is 120-160)
    const pace = calculatedWpm >= 120 && calculatedWpm <= 160 ? 100
      : calculatedWpm < 120 ? Math.max(0, 100 - (120 - calculatedWpm))
      : Math.max(0, 100 - (calculatedWpm - 160));
    setPaceScore(Math.round(pace));
  }, []);

  const startListening = useCallback(() => {
    if (!isSupported) return;

    const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionClass) return;

    const recognition = new SpeechRecognitionClass();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      startTimeRef.current = Date.now();
    };

    recognition.onresult = (event: MySpeechRecognitionEvent) => {
      let fullTranscript = '';
      for (let i = 0; i < event.results.length; i++) {
        fullTranscript += event.results[i][0].transcript + ' ';
      }
      setTranscript(fullTranscript.trim());
      analyzeTranscript(fullTranscript.trim());
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [isSupported, analyzeTranscript]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  }, []);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    setWpm(0);
    setFillerWordCount(0);
    setFillerWords([]);
    setClarityScore(0);
    setPaceScore(0);
  }, []);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  return {
    isListening,
    transcript,
    wpm,
    fillerWordCount,
    fillerWords,
    clarityScore,
    paceScore,
    startListening,
    stopListening,
    resetTranscript,
    isSupported,
  };
};
