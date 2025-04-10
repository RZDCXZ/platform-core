// eslint-disable-next-line import/no-unresolved -- ignore this line
import "server-only";

type Dictionary = Record<string, () => Promise<any>>;

const dictionaries: Dictionary = {
  en: () =>
    import("./lib/dictionaries/en.json").then((module) => module.default),
  zh: () =>
    import("./lib/dictionaries/zh.json").then((module) => module.default),
};

export const getDictionary = (locale: string | number) => {
  if (!locale || dictionaries[locale] === undefined) {
    return dictionaries.en();
  }

  return dictionaries[locale]();
};

export const getRegionCode = (locale: string | number) => {
  if (locale === "zh") {
    return "CN";
  } else if (locale === "en") {
    return "US";
  }
  return "US";
};
