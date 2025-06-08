"use client";

import { createContext, useContext } from "react";

import type { ReactNode } from "react";

const createHookedContext = <T, E>(fn: (props: E) => T) => {
  type HookReturnType = ReturnType<typeof fn>;

  const Context = createContext({} as HookReturnType);

  function ContextProvider({
    children,
    ...other
  }: { children: ReactNode } & E) {
    return (
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment -- 这里使用 @ts-expect-error 会导致编译错误
      // @ts-ignore -- react 19 升级后的类型问题，暂时忽略
      <Context.Provider value={fn(other as E)}>{children}</Context.Provider>
    );
  }

  function useHook() {
    return useContext(Context);
  }

  return [useHook, ContextProvider] as const;
};

export { createHookedContext };
