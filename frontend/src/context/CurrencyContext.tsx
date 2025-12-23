// src/context/CurrencyContext.tsx
import React, {
  createContext,
  useState,
  useEffect,
  ReactNode,
  useCallback
} from "react";
import axios from "axios";

interface Rates {
  [currencyCode: string]: number;
}

interface CurrencyContextType {
  currency: string;
  rates: Rates;
  setCurrency: React.Dispatch<React.SetStateAction<string>>;
  convertPrice: (amount: number, toCurrency: string) => string | number;
}

export const CurrencyContext =
  createContext<CurrencyContextType | undefined>(undefined);

interface CurrencyProviderProps {
  children: ReactNode;
}

export const CurrencyProvider = ({ children }: CurrencyProviderProps) => {
  const [currency, setCurrency] = useState<string>("USD");
  const [rates, setRates] = useState<Rates>({});

  /* =======================
     Fetch exchange rates
  ======================= */
  useEffect(() => {
    const fetchRates = async () => {
      try {
        const { data } = await axios.get<{
          rates: Rates;
        }>("/api/v1/flights/exchange-rates");

        setRates(data.rates);
      } catch (error) {
        console.error("Error fetching exchange rates:", error);
      }
    };

    fetchRates();
  }, []);

  /* =======================
     Convert price
  ======================= */
  const convertPrice = useCallback(
    (amount: number, toCurrency: string): string | number => {
      if (!rates[toCurrency]) return amount;
      return (amount * rates[toCurrency]).toFixed(2);
    },
    [rates]
  );

  return (
    <CurrencyContext.Provider
      value={{ currency, rates, setCurrency, convertPrice }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};
