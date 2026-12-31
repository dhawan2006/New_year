"use client";

// Lightweight audio manager using the site's local mp3 files in public/sounds/general/.
// Muted by default; user toggles sound via SoundButton or first click.

class SoundManager {
  private muted = true;
  private themeAudio: HTMLAudioElement | null = null;
  private sfxCache = new Map<string, HTMLAudioElement>();

  isMuted() {
    return this.muted;
  }

  setMuted(next: boolean) {
    this.muted = next;
    if (typeof window === "undefined") return;

    if (!this.themeAudio) {
      this.themeAudio = new Audio("/sounds/general/IG_HomePage_v5_v4.mp3");
      this.themeAudio.loop = true;
      this.themeAudio.volume = 0.25;
      this.themeAudio.preload = "none";
    }

    if (next) {
      this.themeAudio.pause();
    } else {
      this.themeAudio.play().catch(() => {
        // Browser autoplay policy may block playback before user gesture.
      });
    }
  }

  playSfx(name: "hover" | "click") {
    if (this.muted || typeof window === "undefined") return;
    const src =
      name === "hover"
        ? "/sounds/general/actions.mp3"
        : "/sounds/general/IG_Eventsounds_v3_Home_To_About_Thunder_1.mp3";
    let audio = this.sfxCache.get(src);
    if (!audio) {
      audio = new Audio(src);
      audio.volume = name === "hover" ? 0.12 : 0.2;
      this.sfxCache.set(src, audio);
    }
    try {
      audio.currentTime = 0;
      audio.play().catch(() => {});
    } catch {
      // Ignore playback errors in restricted environments.
    }
  }

  dispose() {
    if (this.themeAudio) {
      this.themeAudio.pause();
      this.themeAudio.src = "";
      this.themeAudio = null;
    }
    this.sfxCache.forEach((a) => {
      a.pause();
      a.src = "";
    });
    this.sfxCache.clear();
  }
}

export const soundManager = new SoundManager();
