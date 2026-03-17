import { useState, useCallback, useRef, useEffect } from "react";

export const useSpeech = () => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState("");
  const recognitionRef = useRef(null);
  const preferredVoiceRef = useRef(null);

  const supported =
    typeof window !== "undefined" &&
    !!(window.SpeechRecognition || window.webkitSpeechRecognition);

  const pickFemaleVoice = useCallback((voices = []) => {
    if (!voices.length) return null;

    const femaleKeywords = ["female", "woman", "zira", "susan", "aria", "samantha", "victoria", "karen", "hazel", "alloy"];

    const englishVoices = voices.filter((voice) => (voice.lang || "").toLowerCase().startsWith("en"));
    const source = englishVoices.length ? englishVoices : voices;

    const femaleVoice = source.find((voice) => {
      const name = (voice.name || "").toLowerCase();
      return femaleKeywords.some((keyword) => name.includes(keyword));
    });

    return femaleVoice || source[0] || voices[0] || null;
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    const updatePreferredVoice = () => {
      const voices = window.speechSynthesis.getVoices() || [];
      preferredVoiceRef.current = pickFemaleVoice(voices);
    };

    updatePreferredVoice();
    window.speechSynthesis.addEventListener("voiceschanged", updatePreferredVoice);

    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", updatePreferredVoice);
    };
  }, [pickFemaleVoice]);

  useEffect(() => {
    if (!supported) return;

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;

    const recognition = new SR();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      let final = "";
      let interim = "";

      for (let i = 0; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript;
        } else {
          interim += event.results[i][0].transcript;
        }
      }

      setTranscript((final + interim).trim());
    };

    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognitionRef.current = recognition;

    return () => {
      recognition.abort();
    };
  }, [supported]);

  const startListening = useCallback(() => {
    if (!recognitionRef.current) return;

    setTranscript("");
    try {
      recognitionRef.current.start();
      setIsListening(true);
    } catch {
      // Recognition may already be running.
    }
  }, []);

  const stopListening = useCallback(() => {
    if (!recognitionRef.current) return;

    recognitionRef.current.stop();
    setIsListening(false);
  }, []);

  const speak = useCallback((text) => {
    return new Promise((resolve) => {
      if (typeof window === "undefined" || !window.speechSynthesis || typeof window.SpeechSynthesisUtterance === "undefined") {
        resolve();
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices() || [];
      const selectedVoice = preferredVoiceRef.current || pickFemaleVoice(voices);

      if (selectedVoice) {
        utterance.voice = selectedVoice;
        utterance.lang = selectedVoice.lang || "en-US";
      } else {
        utterance.lang = "en-US";
      }

      utterance.rate = 0.95;
      utterance.pitch = 1.08;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => {
        setIsSpeaking(false);
        resolve();
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        resolve();
      };

      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    });
  }, [pickFemaleVoice]);

  const cancelSpeech = useCallback(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  return {
    isListening,
    isSpeaking,
    transcript,
    startListening,
    stopListening,
    speak,
    cancelSpeech,
    supported,
  };
};
