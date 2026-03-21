import { LevelProgress } from "../classes/levelprogress.js";

export function fixedLevelProgression(totalExperience: number) {
  return new LevelProgress(
    totalExperience / 1000 + 1 <= 20
      ? Math.floor(totalExperience / 1000 + 1)
      : 20,
    totalExperience / 1000 + 1 <= 20
      ? `${totalExperience % 1000} / 1000`
      : "0 / 0",
  );
}
