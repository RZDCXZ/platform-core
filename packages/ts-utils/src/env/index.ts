import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import {
  isBoolean,
  toBoolean,
  isNumber,
  toUpperSnakeCase,
} from "../helpers";
import { lodash } from "../lodash";

const appDirectory = fs.realpathSync(process.cwd());
const resolveApp = (relativePath: string) => path.resolve(appDirectory, relativePath);
const pathsDotenv = resolveApp(".env");

dotenv.config({ path: `${pathsDotenv}.${process.env.NODE_ENV}` });
dotenv.config({ path: `${pathsDotenv}` });

export function env<T = Record<string, any>>(settings: T, base = ""): T {
  const result: any = lodash.isArray(settings) ? [] : {};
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
