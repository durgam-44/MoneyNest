"use client";

import {createContext, useCallback, useContext, type ReactNode} from "react";
import {money as formatMoney} from "./utils";

const CurrencyContext = createContext("BDT");

export function CurrencyProvider({currency, children}: {currency: string; children: ReactNode}) {
  return <CurrencyContext.Provider value={currency}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  return useContext(CurrencyContext);
}

export function useMoney() {
  const currency = useCurrency();
  return useCallback((value: number | string | null | undefined) => formatMoney(value, currency), [currency]);
}
