"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

export interface SubscribeState {
  isPrompt: boolean;
}

export interface SubscribeActions {
  setIsPrompt?: any;
}

export type SubscribeStore = SubscribeState & SubscribeActions;

export const SubscribeStoreContext = createContext<SubscribeStore>({
  isPrompt: false,
});

export interface SubscribeStoreProviderProps {
  children: ReactNode;
}

export function SubscribeStoreProvider({
  children,
}: SubscribeStoreProviderProps) {
  const [isPrompt, setIsPrompt] = useState(false);

  return (
    <SubscribeStoreContext.Provider
      value={{
        isPrompt,
        setIsPrompt,
      }}
    >
      {children}
    </SubscribeStoreContext.Provider>
  );
}

export const useSubscribe = () => {
  const context = useContext(SubscribeStoreContext);
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- context is a context
  if (!context) {
    throw new Error("context must be use within SubscribeStoreContext");
  }
  return context;
};
