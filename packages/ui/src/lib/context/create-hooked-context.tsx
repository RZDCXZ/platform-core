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
      <Context.Provider value={fn(other as E)}>{children}</Context.Provider>
    );
  }

  function useHook() {
    return useContext(Context);
  }

  return [useHook, ContextProvider] as const;
};

export { createHookedContext };
