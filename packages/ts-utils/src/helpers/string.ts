import { lodash } from '../lodash';

export const toUpperSnakeCase = (str: string) =>
  lodash.toUpper(lodash.snakeCase(str));

export const getScope = (ns: string) => {
  let scope = ns;
  const index = ns.indexOf('/');
  if (index >= 0) {
    scope = ns.substring(0, index);
  }
  return scope;
};
