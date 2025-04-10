"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

export interface ShopDialogStore {
  isShow?: boolean;
  setIsShow?: any;
}

export interface ShopDialogProviderProps {
  children: ReactNode;
}

export const ShopDialogContext = createContext<ShopDialogStore>({
  isShow: false,
});

export function ShopDialogProvider({ children }: ShopDialogProviderProps) {
  const [isShow, setIsShow] = useState(false);

  return (
    <ShopDialogContext.Provider value={{ isShow, setIsShow }}>
      {children}
    </ShopDialogContext.Provider>
  );
}

export const useShopDialog = () => {
  const context = useContext(ShopDialogContext);
  if (!context) {
    throw new Error(`context must be use within ShopDialogContext`);
  }
  return context;
};
