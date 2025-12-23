// FlightContext.tsx
import axios from "axios";
import React, { createContext, useContext, useState, ReactNode } from "react";

interface FlightRoute {
  local_departure?: string;
  local_arrival?: string;
  return?: number;
  [key: string]: any;
}

interface Flight {
  route?: Record<string, FlightRoute>;
  airlinesName?: { name: string };
  price_dropdown?: { base_fare: number };
  price?: number;
  [key: string]: any;
}

interface FlightContextType {
  flights: Flight[];
  loading: boolean;
  errorCode: string | null;
  fetchFlights: (searchParams: string) => Promise<void>;
  setFlights: React.Dispatch<React.SetStateAction<Flight[]>>;
}

const FlightContext = createContext<FlightContextType | undefined>(undefined);

export const useFlight = (): FlightContextType => {
  const context = useContext(FlightContext);
  if (!context) {
    throw new Error("useFlight must be used within a FlightProvider");
  }
  return context;
};

interface FlightProviderProps {
  children: ReactNode;
}

export const FlightProvider = ({ children }: FlightProviderProps) => {
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorCode, setErrorCode] = useState<string | null>(null);

  const fetchFlights = async (searchParams: string) => {
    try {
      setLoading(true);
      setErrorCode(null);

      const response = await axios.get<Flight[]>(`/api/v1/flights/search-flights?${searchParams}`);

      if (response.data.length === 0) {
        setErrorCode("There is no flight available between this route.");
      } else {
        setFlights(response.data);
        console.log("Fetched flights:", response.data);
      }

      setLoading(false);
    } catch (error: any) {
      console.error("Error fetching flights:", error);
      setErrorCode("Failed to fetch flight Flights. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <FlightContext.Provider value={{ flights, loading, errorCode, fetchFlights, setFlights }}>
      {children}
    </FlightContext.Provider>
  );
};
