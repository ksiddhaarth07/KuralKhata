const VoiceEngine = (() => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  let isListening = false;
  let finalSegments = [];
  let handlers = {};
  let silenceTimer = null;

  // Web Audio API state for live mic level meter
  let audioContext = null;
  let mediaStream = null;
  let analyser = null;
  let rafId = null;

  function clearSilenceTimer() {
    if (silenceTimer) {
      clearTimeout(silenceTimer);
      silenceTimer = null;
    }
  }

  function resetSilenceTimer(ms = 4500) {
    clearSilenceTimer();
    silenceTimer = setTimeout(() => {
      if (isListening) {
        stop();
      }
    }, ms);
  }

  function cleanupAudio() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (mediaStream) {
      mediaStream.getTracks().forEach((track) => track.stop());
      mediaStream = null;
    }
    if (audioContext) {
      audioContext.close().catch(() => {});
      audioContext = null;
    }
    analyser = null;
    handlers.onVolume?.(0);
  }

  async function startAudioMeter() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!isListening) {
        cleanupAudio();
        return;
      }

      audioContext = new AudioCtx();
      const source = audioContext.createMediaStreamSource(mediaStream);
      analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        if (!isListening || !analyser) return;
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i += 1) {
          sum += data[i];
        }
        const avg = sum / data.length;
        const level = Math.min(100, Math.round((avg / 96) * 100));
        handlers.onVolume?.(level);
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    } catch {
      // Fallback gracefully if getUserMedia is unavailable or denied separately
    }
  }

  function buildAlternatives() {
    if (finalSegments.length === 0) return [];
    const maxCount = Math.max(...finalSegments.map((seg) => seg.length));
    const combined = [];
    const seen = new Set();

    for (let k = 0; k < maxCount; k += 1) {
      const phrase = finalSegments
        .map((seg) => seg[k] || seg[0] || '')
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();

      if (phrase && !seen.has(phrase.toLowerCase())) {
        seen.add(phrase.toLowerCase());
        combined.push(phrase);
      }
    }

    return combined;
  }

  function init(callbacks = {}) {
    handlers = callbacks;

    if (!SpeechRecognition) {
      handlers.onError?.('unsupported');
      return false;
    }

    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 5;

    recognition.onstart = () => {
      isListening = true;
      finalSegments = [];
      handlers.onStart?.();
      startAudioMeter();
      resetSilenceTimer(8000);
    };

    recognition.onresult = (event) => {
      resetSilenceTimer(4000);
      finalSegments = [];
      let interim = '';

      for (let i = 0; i < event.results.length; i += 1) {
        const result = event.results[i];
        if (result.isFinal) {
          const alts = Array.from(result)
            .slice(0, 5)
            .map((alt) => alt.transcript.trim())
            .filter(Boolean);
          if (alts.length > 0) {
            finalSegments.push(alts);
          }
        } else {
          interim += `${result[0].transcript} `;
        }
      }

      const topFinal = finalSegments.map((seg) => seg[0]).join(' ').trim();
      const display = `${topFinal} ${interim}`.trim();
      if (display) {
        handlers.onInterim?.(display);
      }
    };

    recognition.onerror = (event) => {
      isListening = false;
      clearSilenceTimer();
      cleanupAudio();
      handlers.onError?.(event.error || 'unknown');
    };

    recognition.onend = () => {
      isListening = false;
      clearSilenceTimer();
      cleanupAudio();
      handlers.onEnd?.();

      const alternatives = buildAlternatives();
      if (alternatives.length > 0) {
        handlers.onFinal?.(alternatives);
      }
    };

    return true;
  }

  function start(langCode = 'en-IN') {
    if (!recognition) {
      handlers.onError?.('unsupported');
      return;
    }
    if (isListening) return;

    recognition.lang = langCode;
    try {
      recognition.start();
    } catch (err) {
      if (err && err.name === 'InvalidStateError') {
        return;
      }
      isListening = false;
      cleanupAudio();
      handlers.onError?.(err?.message || 'start-failed');
    }
  }

  function stop() {
    clearSilenceTimer();
    if (recognition && isListening) {
      try {
        recognition.stop();
      } catch {
        // Ignore stop errors if already ended
      }
    }
  }

  function toggle(langCode = 'en-IN') {
    if (isListening) {
      stop();
    } else {
      start(langCode);
    }
  }

  function speak(message, langCode = 'en-IN', onDone) {
    if (!('speechSynthesis' in window) || !message) {
      onDone?.();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = langCode;
    utterance.rate = 1.0;
    if (onDone) {
      utterance.onend = () => onDone();
      utterance.onerror = () => onDone();
    }
    window.speechSynthesis.speak(utterance);
  }

  return { init, start, stop, toggle, speak, isActive: () => isListening };
})();
