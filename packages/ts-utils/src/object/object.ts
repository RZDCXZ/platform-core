import { isNil, isString, mergeWith } from "lodash";

type UnionToIntersection<U> = (U extends any ? (k: U) => void : never) extends (
  k: infer I,
) => void
  ? I
  : never;

export function mergeObject<T extends (object | null | undefined)[]>(
  ...objects: T
): UnionToIntersection<Exclude<T[number], null | undefined>> {
  const customizer = (objValue: any, srcValue: any): any => {
    if (isNil(srcValue)) {
      return objValue;
    }
    if (isString(srcValue) && !srcValue) {
      return objValue;
    }
    return undefined;
  };

  const validObjects = objects.filter((obj): obj is object => !isNil(obj));

  return mergeWith({}, ...validObjects, customizer);
}

// 递归移除所有值为null的字段
export const removeNullValue = (obj: Record<string, any>) => {
  if (typeof obj === "object") {
    Object.keys(obj).forEach((key) => {
      if (obj[key] === null) {
        delete obj[key];
      } else if (typeof obj[key] === "object") {
        removeNullValue(obj[key]);
      }
    });
  }
};

/**
 * 将嵌套的对象转换为点号表示法的扁平对象
 * 例如：{ child: { name: "value" } } => { "child.name": "value" }
 *
 * 主要用于 MongoDB 更新操作，避免覆盖嵌套对象的其他字段
 *
 * @param data - 要扁平化的数据对象
 * @param prefix - 前缀（用于递归）
 * @returns 扁平化后的对象
 *
 * @example
 * ```typescript
 * const nested = {
 *   name: "top-level",
 *   child: {
 *     name: "nested-name",
 *     age: 10
 *   },
 *   settings: {
 *     theme: {
 *       color: "blue"
 *     }
 *   }
 * };
 *
 * const flattened = flattenObject(nested);
 * // 结果: {
 * //   "name": "top-level",
 * //   "child.name": "nested-name",
 * //   "child.age": 10,
 * //   "settings.theme.color": "blue"
 * // }
 * ```
 */
export function flattenObject(data: any, prefix = ""): Record<string, any> {
  const result: Record<string, any> = {};

  for (const [key, value] of Object.entries(data)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;

    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      // 递归处理嵌套对象
      Object.assign(result, flattenObject(value, fullKey));
    } else {
      // 直接赋值（包括 null、基本类型、数组）
      result[fullKey] = value;
    }
  }

  return result;
}
