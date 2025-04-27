import { lodash } from "../lodash";

export const toUpperSnakeCase = (str: string) =>
  lodash.toUpper(lodash.snakeCase(str));

export const getScope = (ns: string) => {
  let scope = ns;
  const index = ns.indexOf("/");
  if (index >= 0) {
    scope = ns.substring(0, index);
  }
  return scope;
};

export const toShortMongoId = (id: string): string => {
  return id.slice(-6);
};

export const convertToStorageUnits = (bytes: number): string => {
  const units = [
    "bytes",
    "KiB",
    "MiB",
    "GiB",
    "TiB",
    "PiB",
    "EiB",
    "ZiB",
    "YiB",
  ];

  let l = 0;
  let n = parseInt(String(bytes), 10) || 0;

  while (n >= 1024 && ++l) {
    n = n / 1024;
  }

  return `${n.toFixed(n < 10 && l > 0 ? 1 : 0)} ${units[l]}`;
};

export const convertToCurrency = (amount: number): string => {
  // eslint-disable-next-line prefer-named-capture-group -- 模板遗留问题，暂时忽略
  return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

export const convertToFixed = (number: number, fixed = 2): string => {
  const n = number.toFixed(fixed);
  // eslint-disable-next-line eqeqeq -- 模板遗留问题，暂时忽略
  if (Math.floor(Number(n)) == number) return number.toString();
  return n;
};
