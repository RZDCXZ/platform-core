import { carouselData } from "./assets";

function calcHotspot(): {
  start: number;
  highlightLower: number;
  middle: number;
  highlightUpper: number;
  end: number;
}[] {
  const hotspots: {
    start: number;
    highlightLower: number;
    middle: number;
    highlightUpper: number;
    end: number;
  }[] = [];
  const piece = 1 / carouselData.length;
  for (let i = 0; i < carouselData.length; i++) {
    if (i === 0) {
      hotspots.push({
        start: 1 - piece / 2,
        highlightLower: 1 - 0.1 * piece,
        middle: 0,
        highlightUpper: 0.1 * piece,
        end: piece / 2,
      });
    } else {
      hotspots.push({
        start: hotspots[i - 1].end,
        highlightLower: i * piece - 0.1 * piece,
        middle: i * piece,
        highlightUpper: i * piece + 0.1 * piece,
        end:
          i === carouselData.length - 1
            ? hotspots[0].start
            : i * piece + piece / 2,
      });
    }
  }
  return hotspots;
}

const hotspots = calcHotspot();

export function calcImageOpacity(index: number, progress: number): number {
  const hotspot = hotspots[index];
  const rate1 = 0.8 / (hotspots[0].highlightUpper - hotspots[0].middle);
  // const rate2 = 0.2 / (hotspots[0].end - hotspots[0].highlightUpper);
  if (progress === 0 || progress === 1) {
    return 1;
  }
  if (
    progress < hotspot.highlightLower &&
    progress >=
      (index === 0
        ? (hotspots.at(-1)?.highlightUpper ?? 0)
        : hotspots[index - 1].highlightUpper)
  ) {
    return 0.2;
  }
  if (
    progress <
      (index === hotspots.length - 1
        ? hotspots[0].highlightLower
        : hotspots[index + 1].highlightLower) &&
    progress >= hotspot.highlightUpper
  ) {
    return 0.2;
  }
  if (
    progress < (hotspot.middle === 0 ? 1 : hotspot.middle) &&
    progress >= hotspot.highlightLower
  ) {
    return (progress - hotspot.highlightLower) * rate1 + 0.2;
  }
  if (progress < hotspot.highlightUpper && progress >= hotspot.middle) {
    return (hotspot.highlightUpper - progress) * rate1 + 0.2;
  }

  return 0;
}

export function calcArtFontOpacity(index: number, progress: number): number {
  const rate = 1 / (hotspots[0].highlightUpper - hotspots[0].middle);
  if (index === 0) {
    if (progress === 0 || progress === 1) {
      return 1;
    }
    if (
      (progress < hotspots[0].highlightLower &&
        progress >= hotspots[hotspots.length - 1].highlightUpper) ||
      (progress >= hotspots[0].highlightUpper &&
        progress < hotspots[1].highlightLower)
    ) {
      return 0;
    }
    if (progress >= hotspots[0].highlightLower && progress < 1) {
      return (progress - hotspots[0].highlightLower) * rate;
    }
    if (progress >= 0 && progress < hotspots[0].highlightUpper) {
      return 1 - (progress ?? 1 - hotspots[0].middle) * rate;
    }
  } else {
    if (
      (progress < hotspots[index].highlightLower &&
        progress >= hotspots[index - 1].highlightUpper) ||
      (progress >= hotspots[index].highlightUpper &&
        progress <
          hotspots[index + 1 >= carouselData.length ? 0 : index + 1]
            .highlightLower)
    ) {
      return 0;
    }
    if (
      progress >= hotspots[index].highlightLower &&
      progress < hotspots[index].highlightUpper
    ) {
      return 1 - Math.abs(progress - hotspots[index].middle) * rate;
    }
  }
  return 0;
}

export function calcCocomateOpacity(progress: number): number {
  if (progress === 0 || progress === 1) {
    return 0;
  }
  const rate = 1 / (hotspots[0].highlightUpper - hotspots[0].middle);

  for (let i = 0; i < hotspots.length; i++) {
    if (i === 0) {
      if (progress >= hotspots[0].highlightLower && progress < 1) {
        return 1 - (progress - hotspots[0].highlightLower) * rate;
      }
      if (progress >= 0 && progress < hotspots[0].highlightUpper) {
        return 1 - (hotspots[0].highlightUpper - progress) * rate;
      }
    } else {
      if (
        progress > hotspots[i].highlightLower &&
        progress <= hotspots[i].highlightUpper
      ) {
        return Math.abs(progress - hotspots[i].middle) * rate;
      }
    }
  }
  return 1;
}
