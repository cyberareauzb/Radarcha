class AudioService {
  constructor() {
    this.audioContext = null;
    this.isInitialized = false;
    this.warningSound = null;
  }

  // Initialize audio context (must be called after user interaction)
  async initialize() {
    if (this.isInitialized) return true;

    try {
      // Create audio context
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      
      // Create warning sound using oscillator
      this.createWarningSound();
      
      this.isInitialized = true;
      return true;
    } catch (error) {
      console.error('Audio инициализация хатоси:', error);
      return false;
    }
  }

  // Create warning sound using Web Audio API
  createWarningSound() {
    if (!this.audioContext) return;

    // Create a more complex warning sound
    this.warningSound = {
      play: () => {
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        // Connect nodes
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        // Configure warning tone (beep-beep pattern)
        oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
        oscillator.frequency.setValueAtTime(600, this.audioContext.currentTime + 0.1);
        oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime + 0.2);
        
        // Configure volume envelope
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.3, this.audioContext.currentTime + 0.01);
        gainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + 0.1);
        gainNode.gain.linearRampToValueAtTime(0.3, this.audioContext.currentTime + 0.11);
        gainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + 0.2);
        gainNode.gain.linearRampToValueAtTime(0.3, this.audioContext.currentTime + 0.21);
        gainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + 0.3);
        
        // Start and stop
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.3);
      }
    };
  }

  // Play speed warning sound
  playSpeedWarning() {
    if (!this.isInitialized || !this.warningSound) {
      console.warn('Audio сервиси инициализация қилинмаган');
      return;
    }

    try {
      this.warningSound.play();
    } catch (error) {
      console.error('Audio ойнатишда хато:', error);
    }
  }

  // Play voice warning using Speech Synthesis API
  playVoiceWarning(message, lang = 'ru-RU') {
    if (!('speechSynthesis' in window)) {
      console.warn('Speech Synthesis API мавжуд эмас');
      return;
    }

    try {
      // Cancel any ongoing speech
      speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(message);
      utterance.lang = lang;
      utterance.rate = 1;
      utterance.pitch = 0.8;
      utterance.volume = 1;

      // Try to find Uzbek voice, fallback to default
      const voices = speechSynthesis.getVoices();
      const uzbekVoice = voices.find(voice => voice.lang.startsWith('ru'));
      if (uzbekVoice) {
        utterance.voice = uzbekVoice;
      }

      speechSynthesis.speak(utterance);
    } catch (error) {
      console.error('Овозли огоҳлантириш хатоси:', error);
    }
  }

  // Play radar warning with voice and sound
  playRadarWarning(speedLimit, currentSpeed) {
    // Play warning sound first
    this.playSpeedWarning();

    // Then play voice warning
    setTimeout(() => {
      const message = `Внимание! Ограничения ${speedLimit}. Скорость ${currentSpeed}.`;
      this.playVoiceWarning(message);
    }, 500);
  }

  // Resume audio context if suspended (for mobile browsers)
  async resumeAudioContext() {
    if (this.audioContext && this.audioContext.state === 'suspended') {
      try {
        await this.audioContext.resume();
        return true;
      } catch (error) {
        console.error('Audio контекстни қайта ишга тушириш хатоси:', error);
        return false;
      }
    }
    return true;
  }

  // Check if audio is supported and initialized
  isAudioSupported() {
    return !!(window.AudioContext || window.webkitAudioContext);
  }

  isReady() {
    return this.isInitialized && this.audioContext && this.audioContext.state === 'running';
  }
}

// Create singleton instance
const audioService = new AudioService();
export default audioService;
