import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

interface ReadAloudButtonProps {
  text: string;
  label?: string;
}

const FEMALE_VOICE_NAME =
  /\b(female|woman|samantha|zira|aria|jenny|susan|karen|victoria|hazel|siri female)\b/i;

function chooseVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  const englishVoices = voices.filter((voice) =>
    voice.lang.toLowerCase().startsWith('en')
  );
  return (
    englishVoices.find((voice) =>
      FEMALE_VOICE_NAME.test(`${voice.name} ${voice.voiceURI}`)
    ) ??
    englishVoices[0] ??
    voices[0]
  );
}

export const ReadAloudButton: React.FC<ReadAloudButtonProps> = ({
  text,
  label = 'Listen',
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const supported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    if (!supported) return;
    const updateVoices = () => setVoices(window.speechSynthesis.getVoices());
    updateVoices();
    window.speechSynthesis.addEventListener('voiceschanged', updateVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', updateVoices);
    };
  }, [supported]);

  useEffect(
    () => () => {
      if (supported) window.speechSynthesis.cancel();
    },
    [supported]
  );

  const toggleSpeech = () => {
    if (!supported) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    const voice = chooseVoice(voices.length ? voices : window.speechSynthesis.getVoices());
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = 'en-IN';
    }
    utterance.rate = 0.94;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  return (
    <button
      type="button"
      onClick={toggleSpeech}
      disabled={!supported || !text.trim()}
      aria-pressed={isSpeaking}
      aria-label={isSpeaking ? 'Stop reading aloud' : `${label} with speech`}
      className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40"
    >
      {isSpeaking ? (
        <VolumeX className="h-3.5 w-3.5" />
      ) : (
        <Volume2 className="h-3.5 w-3.5" />
      )}
      {isSpeaking ? 'Stop Reading' : label}
    </button>
  );
};
