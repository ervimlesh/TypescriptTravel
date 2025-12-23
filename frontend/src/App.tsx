import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home"
import AirlinesListing from "./pages/AirlineListing";
import Header from "./components/Header";
import Searching from "./pages/Searching";
import Booking from "./pages/Booking";

// Import header

function App() {
  return (
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/searching" element={<Searching />} />
        <Route path="/search-results" element={<AirlinesListing />} />
        <Route path="/flight-details" element={<Booking/>} />
        
      </Routes>
    </BrowserRouter>
  );
}

export default App;
