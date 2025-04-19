import {
  isBoolean,
  isNumber,
  toBoolean,
  toUpperSnakeCase,
} from '@repo/ts-utils/helpers';

type ConfigValuePrimitive = string | number | boolean;
interface ConfigObject {
  [key: string]: ConfigValuePrimitive | ConfigObject;
}
type ConfigValue = ConfigValuePrimitive | ConfigObject;
type Config = Record<string, ConfigValue>;

/**
 * Read environment variables
 * @param settings - Configuration settings to read from environment variables.
 * @param base - Base prefix for the environment variable keys.
 */
export function env<T extends Config>(settings: T, base = ''): T {
  const result = {} as T;

  for (const key in settings) {
    const envKey = base + toUpperSnakeCase(key);
    result[key] = settings[key];

    if (typeof settings[key] === 'object') {
      // 修复类型转换问题
      const nestedResult = env(
        settings[key] as unknown as Config,
        `${envKey}_`,
      );
      result[key] = nestedResult as T[typeof key];
      continue;
    }

    const value = process.env[envKey];
    if (value === undefined) {
      continue;
    }

    if (isBoolean(value)) {
      result[key] = toBoolean(value) as T[typeof key];
    } else if (isNumber(value)) {
      result[key] = Number(value) as T[typeof key];
    } else {
      result[key] = value as T[typeof key];
    }
  }
  return result;
}
