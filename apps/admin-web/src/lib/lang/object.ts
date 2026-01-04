import { get, has, isEmpty, some } from "lodash";

export const hasKeysWithValues = (obj: any, keys: string[]): boolean => {
  return some(keys, (key) => has(obj, key) && !isEmpty(get(obj, key)));
};
