import dayjs from "dayjs";
import { isArray } from "lodash";
import { parse, stringify } from "qs";

import type { SortingState } from "@/components/data-table";
import type { SearchParamsType } from "@/types/search";

/**
 * 解析 URL 参数并填充表单
 * @param searchParams - URLSearchParams 对象
 * @param setValue - React Hook Form 的 setValue 方法
 * @param getValues - React Hook Form 的 getValues 方法，用于获取表单当前值
 */
export function parseAndSetFormValues<TSchema>(
  searchParams: URLSearchParams,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里的 value 是根据 TSchema 的类型变化的
  setValue: (key: keyof TSchema, value: any) => void,
  getValues: () => TSchema,
) {
  const parsedParams = parse(searchParams.toString(), {
    ignoreQueryPrefix: true,
    allowDots: true, // 允许解析嵌套对象
  });

  // 获取表单值
  const formValues = getValues();

  Object.keys(formValues as Record<string, unknown>).forEach((key) => {
    const typedKey = key as keyof TSchema;
    const defaultValue = formValues[typedKey];

    // 如果 parsedParams 中存在该字段，则更新表单值
    if (key in parsedParams) {
      const value = parsedParams[key];

      // 处理对象类型（如 openTime）
      if (
        typeof value === "object" &&
        !Array.isArray(value) &&
        value !== null
      ) {
        // 在从 URL 回填对象类型（如时间范围）时，将 start/end 的字符串转换为 Date，以避免 zod 校验失败
        const defaultObj =
          typeof defaultValue === "object" && defaultValue !== null
            ? (defaultValue as Record<string, unknown>)
            : undefined;

        const normalized = Object.fromEntries(
          Object.entries(value as Record<string, unknown>).map(([k, v]) => {
            if (typeof v === "string" && (k === "start" || k === "end")) {
              const d = dayjs(v);
              return [k, d.isValid() ? d.toDate() : null];
            }
            if (
              defaultObj &&
              defaultObj[k] instanceof Date &&
              typeof v === "string"
            ) {
              const d = dayjs(v);
              return [k, d.isValid() ? d.toDate() : defaultObj[k]];
            }
            return [k, v];
          }),
        );

        setValue(typedKey, normalized);
      }
      // 处理数组类型
      else if (Array.isArray(defaultValue)) {
        let newValue: string[] | undefined;
        if (Array.isArray(value)) {
          newValue = value.filter((v): v is string => typeof v === "string");
        } else if (typeof value === "string") {
          newValue = [value];
        } else {
          newValue = undefined;
        }
        setValue(typedKey, newValue ?? []);
      }
      // 处理字符串类型
      else {
        let newValue: string[] | undefined;
        if (Array.isArray(value)) {
          newValue = value.filter((v): v is string => typeof v === "string");
        } else if (typeof value === "string") {
          newValue = [value];
        } else {
          newValue = undefined;
        }
        setValue(typedKey, newValue?.[0] ?? undefined);
      }
    } else {
      // 如果 parsedParams 中不存在该字段，则清空表单值
      if (Array.isArray(defaultValue)) {
        setValue(typedKey, []);
      } else if (typeof defaultValue === "object" && defaultValue !== null) {
        // 对象类型，重置为默认值
        setValue(typedKey, defaultValue);
      } else {
        setValue(typedKey, "");
      }
    }
  });
}

/**
 * 生成查询字符串
 *
 * 该函数将表单数据过滤掉值为空或为空数组的字段，并使用 `qs.stringify` 生成
 * 一个格式化的查询字符串。它支持数组格式的参数，并跳过值为 `null` 的字段。
 *
 * @param data - 需要转换为查询字符串的对象。对象的键值对将会被处理并转换成查询字符串。
 *               数据的每个值可以是一个字符串、数组或其他类型。
 * @returns 生成的查询字符串。比如：`?key=value&arr=val1&arr=val2`
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里的 data 是 Record<string, any>
export function generateQueryString(data: Record<string, any>): string {
  // 过滤数据，删除值为空或为空数组的字段
  const filteredData = Object.fromEntries(
    Object.entries(data).filter(([_, value]) => {
      if (isArray(value)) {
        return value.length > 0; // 只保留非空数组
      }
      // 数字类型：允许 0（例如 pageIndex: 0）
      if (typeof value === "number") {
        return !Number.isNaN(value);
      }
      if (typeof value === "string") {
        return value.trim() !== ""; // 对字符串类型，去除空字符串
      }
      if (typeof value === "object" && value !== null) {
        // 处理嵌套对象参数
        const nestedValues = Object.values(value as Record<string, unknown>);
        return nestedValues.some((v) =>
          typeof v === "string" ? v.trim() !== "" : Boolean(v),
        );
      }
      return Boolean(value); // 其他类型使用 Boolean 转换
    }),
  );

  // 使用 qs.stringify 生成查询字符串，跳过 null 值，并采用 "repeat" 数组格式
  return stringify(filteredData, {
    skipNulls: true, // 跳过值为 null 的字段
    arrayFormat: "repeat", // 对数组采用重复格式，例如 key=val1&key=val2
    allowDots: true, // 允许使用点号表示嵌套对象
  });
}

/**
 * 根据分页索引 (pageIndex) 和每页数量 (pageSize) 计算数据库查询的 limit 和 offset。
 *
 * @param pageIndex - 当前页索引，从 0 开始。
 * @param pageSize - 每页的记录数。
 * @returns 一个包含 `limit` 和 `offset` 的对象，用于数据库查询分页。
 *
 * @example
 * ```typescript
 * const { limit, offset } = getLimitAndOffset(2, 10);
 * console.log(limit, offset); // 输出: 10 20
 * ```
 */
export function getLimitAndOffset(
  pageIndex: number,
  pageSize: number,
): { limit: number; offset: number } {
  const limit = pageSize;
  const offset = pageIndex * pageSize;
  return {
    limit,
    offset,
  };
}

/**
 * 根据 URLSearchParams 对象解析分页参数，计算数据库查询的 limit 和 offset。
 *
 * @param searchParams - URL 查询参数对象。
 * @returns 一个包含 `limit` 和 `offset` 的对象，用于数据库查询分页。
 *
 * @example
 * ```typescript
 * const searchParams: SearchParamsType = { pageIndex: "2", pageSize: "10" };
 * const { limit, offset } = parsePaginationParams(searchParams);
 * console.log(limit, offset); // 输出: 10 20
 * ```
 */
export function parsePaginationParams(searchParams: SearchParamsType): {
  limit: number;
  offset: number;
} {
  const pageIndex = Number(searchParams.pageIndex) || 0;
  const pageSize = Number(searchParams.pageSize) || 20;

  return getLimitAndOffset(pageIndex, pageSize);
}

/**
 * 将 SortingState 转换为 "createdAt -createdAt" 格式
 * @param sortingState - SortingState 数组
 * @returns string 格式的排序规则
 */
export function sortingStateToString(sortingState: SortingState): string {
  return sortingState
    .map(({ id, desc }) => `${desc ? "-" : ""}${id}`)
    .join(", ");
}

/**
 * 将 "createdAt -createdAt" 格式转换为 SortingState
 * @param sortingStr - 排序字符串
 * @returns SortingState 数组
 */
export function stringToSortingState(sortingStr: string): SortingState {
  return sortingStr
    .split(", ")
    .filter(Boolean) // 移除空字符串
    .map((part) => {
      const desc = part.startsWith("-");
      const id = desc ? part.slice(1) : part; // 如果是降序，去掉 "-"
      return {
        id,
        desc,
      };
    });
}

export function parseTimeRange(
  searchParams: Record<string, string | string[] | undefined>,
  isCloseInterval = true,
): Record<string, Date | undefined> {
  const rangeParams: Record<string, Date | undefined> = {};

  Object.entries(searchParams)
    .filter(([k]) => /(\.start|\.end)$/.test(k))
    .forEach(([k, v]) => {
      const suffix = k.endsWith(".start")
        ? isCloseInterval
          ? "_gte"
          : "_gt"
        : isCloseInterval
          ? "_lte"
          : "_lt";
      const key = k.split(".")[0] + suffix;
      const value = Array.isArray(v) ? v[0] : v;
      rangeParams[key] = value ? dayjs(value).toDate() : undefined;
    });

  return rangeParams;
}

export function parseToArray(
  input: string | string[] | undefined,
  separator = ",",
): string[] | undefined {
  if (!input) return undefined;
  const array: string[] = [];
  if (typeof input === "string") {
    input.split(separator).forEach((item) => {
      !!item && array.push(item);
    });
  }
  if (Array.isArray(input)) {
    input.forEach((item) => {
      typeof item == "string" && !!item && array.push(item);
    });
  }
  return array;
}
