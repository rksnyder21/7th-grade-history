// Audio Reader Module using Web Speech Synthesis API

export class AudioReader {
  constructor() {
    this.synth = window.speechSynthesis;
    this.isSpeaking = false;
    this.isPaused = false;
    this.currentText = "";
    this.rate = 1.0;
    this.pitch = 1.0;
  }

  speak(textElementOrString) {
    if (!this.synth) {
      alert("Text-to-speech is not supported in this browser.");
      return;
    }

    let text = typeof textElementOrString === "string" 
      ? textElementOrString 
      : textElementOrString.innerText;

    // Clean HTML tags / extra spaces if needed
    text = text.replace(/(\r\n|\n|\r)/gm, " ").trim();

    if (this.isSpeaking) {
      this.stop();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = this.rate;
    utterance.pitch = this.pitch;

    utterance.onend = () => {
      this.isSpeaking = false;
      this.isPaused = false;
      if (this.onStateChange) this.onStateChange("stopped");
    };

    utterance.onerror = (err) => {
      console.error("Speech synthesis error:", err);
      this.isSpeaking = false;
      if (this.onStateChange) this.onStateChange("stopped");
    };

    this.synth.speak(utterance);
    this.isSpeaking = true;
    this.isPaused = false;
    if (this.onStateChange) this.onStateChange("playing");
  }

  pause() {
    if (this.synth && this.isSpeaking) {
      this.synth.pause();
      this.isPaused = true;
      if (this.onStateChange) this.onStateChange("paused");
    }
  }

  resume() {
    if (this.synth && this.isPaused) {
      this.synth.resume();
      this.isPaused = false;
      this.isSpeaking = true;
      if (this.onStateChange) this.onStateChange("playing");
    }
  }

  stop() {
    if (this.synth) {
      this.synth.cancel();
      this.isSpeaking = false;
      this.isPaused = false;
      if (this.onStateChange) this.onStateChange("stopped");
    }
  }
}
