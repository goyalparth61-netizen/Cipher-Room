/**
 * Sound hook - architecture only.
 * Audio files are not implemented yet.
 * Placeholders for future implementation.
 */

const SOUND_PATHS = {
  hover: "/sounds/hover.wav",
  click: "/sounds/click.wav",
  typing: "/sounds/typing.wav",
  ambience: "/sounds/ambience.mp3",
  alarm: "/sounds/alarm.wav",
} as const;

type SoundName = keyof typeof SOUND_PATHS;

export function useSound() {
  const play = (_name: SoundName) => {
    // TODO: Implement audio playback
    // const audio = new Audio(SOUND_PATHS[name])
    // audio.volume = 0.3
    // audio.play()
  };

  const playHover = () => play("hover");
  const playClick = () => play("click");
  const playTyping = () => play("typing");
  const playAlarm = () => play("alarm");

  return { playHover, playClick, playTyping, playAlarm };
}
