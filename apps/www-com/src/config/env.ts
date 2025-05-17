/* eslint-disable @typescript-eslint/no-unsafe-return -- 历史遗留问题 */
/* eslint-disable @typescript-eslint/no-unsafe-member-access -- 历史遗留问题 */
import {
  isBoolean,
  isNumber,
  toBoolean,
  toUpperSnakeCase,
} from "@repo/ts-utils/helpers";

/**
 * Read environment variables
 * @param settings - Configuration settings to read from environment variables.
 * @param base - Base prefix for the environment variable keys.
 */
export function env<T = Record<string, any>>(settings: T, base = ""): T {
  const result: any = {};
  for (const key in settings) {
    const envKey = base + toUpperSnakeCase(key);
    result[key] = settings[key];

    if (typeof settings[key] === "object") {
      result[key] = env(settings[key], `${envKey}_`);
      continue;
    }

    const value = process.env[envKey];
    if (value === undefined) {
      continue;
    }

    if (isBoolean(value)) {
      result[key] = toBoolean(value);
    } else if (isNumber(value)) {
      result[key] = Number(value);
    } else {
      result[key] = value;
    }
  }
  return result;
}
