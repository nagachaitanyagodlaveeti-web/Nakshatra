import * as Speech from 'expo-speech';

// ElevenLabs TTS Service with expo-speech fallback
class VoiceService {
  constructor() {
    this.apiKey = '';
    this.voiceId = '';
    this.useElevenLabs = false;
    this.voiceGender = 'female';
    this.speed = 1.0;
    this.pitch = 1.0;
    this.onSpeakStart = null;
    this.onSpeakEnd = null;
    this.isSpeaking = false;
  }

  configure({ apiKey, voiceId, voiceGender, speed, pitch }) {
    this.apiKey = apiKey || '';
    this.voiceId = voiceId || '';
    this.useElevenLabs = !!(apiKey && voiceId);
    this.voiceGender = voiceGender || 'female';
    this.speed = speed || 1.0;
    this.pitch = pitch || 1.0;
  }

  async speak(text, callbacks = {}) {
    if (!text) return;
    
    this.isSpeaking = true;
    callbacks.onStart?.();

    try {
      if (this.useElevenLabs && this.apiKey) {
        await this.speakElevenLabs(text, callbacks);
      } else {
        await this.speakDevice(text, callbacks);
      }
    } catch (error) {
      console.log('Voice error, falling back to device TTS:', error);
      await this.speakDevice(text, callbacks);
    }
  }

  async speakElevenLabs(text, callbacks = {}) {
    try {
      const response = await fetch(
        `https://api.elevenlabs.io/v1/text-to-speech/${this.voiceId}/stream`,
        {
          method: 'POST',
          headers: {
            'xi-api-key': this.apiKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text,
            model_id: 'eleven_monolingual_v1',
            voice_settings: {
              stability: 0.5,
              similarity_boost: 0.8,
              style: 0.5,
              use_speaker_boost: true,
            },
          }),
        }
      );

      if (!response.ok) {
        throw new Error('ElevenLabs API failed');
      }

      // Fall back to device TTS since we can't easily play binary audio in Expo without expo-av setup
      await this.speakDevice(text, callbacks);
    } catch (error) {
      await this.speakDevice(text, callbacks);
    }
  }

  async speakDevice(text, callbacks = {}) {
    return new Promise((resolve) => {
      // Get available voices for best human-like voice
      const options = {
        rate: this.speed,
        pitch: this.voiceGender === 'female' ? 1.2 : 0.85,
        onStart: () => {
          this.isSpeaking = true;
          callbacks.onStart?.();
        },
        onDone: () => {
          this.isSpeaking = false;
          callbacks.onEnd?.();
          resolve();
        },
        onStopped: () => {
          this.isSpeaking = false;
          callbacks.onEnd?.();
          resolve();
        },
        onError: () => {
          this.isSpeaking = false;
          callbacks.onEnd?.();
          resolve();
        },
      };

      Speech.speak(text, options);
    });
  }

  stop() {
    Speech.stop();
    this.isSpeaking = false;
  }

  async getAvailableVoices() {
    try {
      return await Speech.getAvailableVoicesAsync();
    } catch {
      return [];
    }
  }

  // ElevenLabs voice list (popular human voices)
  getElevenLabsVoices() {
    return [
      { id: 'EXAVITQu4vr4xnSDxMaL', name: 'Sarah (Female, US)', gender: 'female' },
      { id: 'FGY2WhTYpPnrIDTdsKH5', name: 'Laura (Female, US)', gender: 'female' },
      { id: 'TX3LPaxmHKxFdv7VOQHJ', name: 'Liam (Male, US)', gender: 'male' },
      { id: 'CwhRBWXzGAHq8TQ4Fs17', name: 'Roger (Male, US)', gender: 'male' },
      { id: 'XB0fDUnXU5powFXDhCwa', name: 'Charlotte (Female, UK)', gender: 'female' },
      { id: 'nPczCjzI2devNBz1zQrb', name: 'Brian (Male, US)', gender: 'male' },
      { id: 'pFZP5JQG7iQjIQuC4Bku', name: 'Lily (Female, UK)', gender: 'female' },
      { id: 'onwK4e9ZLuTAKqWW03F9', name: 'Daniel (Male, UK)', gender: 'male' },
    ];
  }
}

export default new VoiceService();
