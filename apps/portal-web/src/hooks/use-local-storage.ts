"use client";

import { useState } from "react";

const useLocalStorage = <T>(key: string | undefined, initialValue: T) => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      let item = null;
      if (key) {
        item = window.localStorage.getItem(key);
      }
      return item
        ? ({
            ...initialValue,
            ...JSON.parse(item),
          } as T)
        : initialValue;
    } catch (error) {
      return initialValue;
    }
  });

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore =
        value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      if (key) {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      // eslint-disable-next-line no-console  -- 错误日志
      console.error(error);
    }
  };
  return [storedValue, setValue] as const;
};

export { useLocalStorage };
