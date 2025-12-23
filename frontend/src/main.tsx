import React from "react";
import ReactDOM from "react-dom/client";
import "./assets/css/global.css";
import "./assets/css/flight.css";
import "./assets/css/booking.css";
import "./assets/css/media.css";
import "./assets/css/vkStyle.css";
import App from "./App";
import "./index.css";
import { CurrencyProvider } from "./context/CurrencyContext";
import { FlightProvider } from "./context/FlightContext";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <FlightProvider>
      <CurrencyProvider>
        <App />
      </CurrencyProvider>
    </FlightProvider>
  </React.StrictMode>
);
