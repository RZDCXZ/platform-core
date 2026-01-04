import { snakeCase, toUpper } from "lodash";

export const upperSnakeCase = (str: string) => toUpper(snakeCase(str));

export const withSuffix = (suffix: string | number) => (str: any) => `${str}${suffix}`;

export const safeJSONParse = (str: string) => {
  try {
    return JSON.parse(str);
  } catch (e) {
    return undefined;
  }
};

export const notEmptyString = (str: string | undefined | null) => str && typeof str === "string" && str.trim() !== "";

export const SafeString = (str?: string) => {
  return str && String(str);
};
