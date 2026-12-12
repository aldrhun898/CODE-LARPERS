/** Theme song playback. Never throws: the app must work with audio off or blocked. */

let current: HTMLAudioElement | null = null;

export async function playTheme(url: string): Promise<boolean> {
  try {
    stopTheme();
    const audio = new Audio(url);
    audio.volume = 0.8;
    current = audio;
    await audio.play();
    return true;
  } catch {
    // Missing file, autoplay policy, or no audio device: carry on silently.
    current = null;
    return false;
  }
}

export function stopTheme(): void {
  if (current) {
    try {
      current.pause();
    } catch {
      /* ignore */
    }
    current = null;
  }
}
