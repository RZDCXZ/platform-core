import { lodash } from '../lodash';

type UnionToIntersection<U> = (U extends any ? (k: U) => void : never) extends (
  k: infer I,
) => void
  ? I
  : never;

export function mergeObject<T extends (object | null | undefined)[]>(
  ...objects: T
): UnionToIntersection<Exclude<T[number], null | undefined>> {
  const customizer = (objValue: any, srcValue: any): any => {
    if (lodash.isNil(srcValue)) {
      return objValue;
    }
    if (lodash.isString(srcValue) && !srcValue) {
      return objValue;
    }
    return undefined;
  };

  const validObjects = objects.filter(
    (obj): obj is object => !lodash.isNil(obj),
  );

  return lodash.mergeWith({}, ...validObjects, customizer);
}

// 递归移除所有值为null的字段
export const removeNullValue = (obj: Record<string, any>) => {
  if (typeof obj === 'object') {
    Object.keys(obj).forEach((key) => {
      if (obj[key] === null) {
        delete obj[key];
      } else if (typeof obj[key] === 'object') {
        removeNullValue(obj[key]);
      }
    });
  }
};
