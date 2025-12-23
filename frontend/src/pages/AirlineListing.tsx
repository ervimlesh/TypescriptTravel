import React, { useContext, useEffect, useState, ChangeEvent } from 'react';
import { useLocation } from 'react-router-dom';
import Layout from '../components/Layout';
import { useFlight } from '../context/FlightContext';

interface FlightRoute {
  local_departure: string;
  local_arrival: string;
  return?: number;
  [key: string]: any;
}

interface Flight {
  route?: Record<string, FlightRoute>;
  airlinesName?: { name: string };
  price_dropdown?: { base_fare: number };
  price?: number;
  outboundFlights?: FlightRoute[];
  inboundFlights?: FlightRoute[];
  [key: string]: any;
}

interface Filters {
  priceRange: [number, number];
  airline: string[]; 
  stops: number | null;
  selectedTimeSlot: string;
  selectedArrivalTimeSlot: string;
  sortBy: string;
}

interface MinMaxPrice {
  minPrice: number;
  maxPrice: number;
}

export default function AirlinesListing() {
  const [bookingPop, setBookingPop] = useState<boolean>(false);
 
  
  const location = useLocation();
  const { flights, loading, fetchFlights, errorCode } = useFlight();
  const [filteredFlights, setFilteredFlights] = useState<Flight[]>(flights);
  const [filters, setFilters] = useState<Filters>({
    priceRange: [0, 0],
    airline: [],
    stops: null,
    selectedTimeSlot: "",
    selectedArrivalTimeSlot: "",
    sortBy: "Lowest"
  });
  const [minMaxPrice, setMinMaxPrice] = useState<MinMaxPrice>({
    minPrice: 0,
    maxPrice: 0
  });
  const [showAll, setShowAll] = useState<boolean>(false);
  const [tripType, setTripType] = useState<string>('');
  const [flightDetailShow, setFlightDetailShow] = useState<boolean>(false);
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);
  const [availableAirlines, setAvailableAirlines] = useState<string[]>([]);
  const [airlineCounts, setAirlineCounts] = useState<Record<string, { count: number; minPrice: number }>>({});

  // Fetch flights on location change
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const trpType = params.get('trpType') || '';
    setTripType(trpType);
    fetchFlights(params.toString());
  }, [location]);

  // Update price range and airline info when flights data changes
  useEffect(() => {
    if (flights.length > 0) {
      const prices = flights
        .map(flight => convertPrice(flight?.price_dropdown?.base_fare, currency))
        .filter((price): price is number => price !== undefined && !isNaN(price));

      const minPrice = Math.min(...prices);
      const maxPrice = Math.max(...prices);

      setMinMaxPrice({ minPrice, maxPrice });
      setFilters(prev => ({ ...prev, priceRange: [minPrice, maxPrice] }));
      setFilteredFlights(flights);

      const airlines = Array.from(new Set(flights.map(flight => flight?.airlinesName?.name || 'Unknown')));
      setAvailableAirlines(airlines);

      const airlineDataMap: Record<string, { count: number; minPrice: number }> = flights.reduce((acc, flight) => {
        const airlineName = flight?.airlinesName?.name || 'Unknown';
        const price = flight?.price ?? 0;

        if (acc[airlineName]) {
          acc[airlineName].count += 1;
          acc[airlineName].minPrice = Math.min(acc[airlineName].minPrice, price);
        } else {
          acc[airlineName] = { count: 1, minPrice: price };
        }
        return acc;
      }, {} as Record<string, { count: number; minPrice: number }>);

      setAirlineCounts(airlineDataMap);
    }
  }, [flights]);

  // Handle airline checkbox change
  const handleAirlineCheckboxChange = (airline: string) => {
    setFilters(prev => {
      let updatedAirlines = [...prev.airline];
      if (updatedAirlines.includes(airline)) {
        updatedAirlines = updatedAirlines.filter(a => a !== airline);
      } else {
        updatedAirlines.push(airline);
      }
      return { ...prev, airline: updatedAirlines };
    });
  };

  // Handle min/max price change
  const handleMinChange = (e: ChangeEvent<HTMLInputElement>) => {
    const newMin = parseFloat(e.target.value);
    if (newMin <= filters.priceRange[1]) {
      setFilters({ ...filters, priceRange: [newMin, filters.priceRange[1]] });
    }
  };

  const handleMaxChange = (e: ChangeEvent<HTMLInputElement>) => {
    const newMax = parseFloat(e.target.value);
    if (newMax >= filters.priceRange[0]) {
      setFilters({ ...filters, priceRange: [filters.priceRange[0], newMax] });
    }
  };

  // Apply all filters whenever flights or filters change
  useEffect(() => {
    let updatedFlights = [...flights];

    // Filter by price
    updatedFlights = updatedFlights.filter(
      flight =>
        convertPrice(flight?.price_dropdown?.base_fare, currency) >= filters.priceRange[0] &&
        convertPrice(flight?.price_dropdown?.base_fare, currency) <= filters.priceRange[1]
    );

    // Filter by airline
    if (filters.airline.length > 0) {
      updatedFlights = updatedFlights.filter(flight =>
        filters.airline.some(a => flight?.airlinesName?.name?.toLowerCase().includes(a.toLowerCase()))
      );
    }

    // Filter by stops
    if (filters.stops !== null) {
      updatedFlights = updatedFlights.filter(flight => {
        const stopCount = flight?.outboundFlights ? flight.outboundFlights.length - 1 : 0;
        if (filters.stops >= 2) return stopCount >= 2;
        return stopCount === filters.stops;
      });
    }

    // Filter by departure time slot
    if (filters.selectedTimeSlot) {
      updatedFlights = updatedFlights.filter(flight => {
        const firstRoute = flight?.outboundFlights?.[0];
        if (!firstRoute) return false;
        const hour = new Date(firstRoute.local_departure).getHours();
        switch (filters.selectedTimeSlot) {
          case 'Morning': return hour >= 0 && hour < 12;
          case 'Afternoon': return hour >= 12 && hour < 18;
          case 'Evening': return hour >= 18 && hour < 24;
          default: return true;
        }
      });
    }

    // Filter by arrival time slot
    if (filters.selectedArrivalTimeSlot) {
      updatedFlights = updatedFlights.filter(flight => {
        const lastRoute = flight?.inboundFlights?.[flight.inboundFlights.length - 1];
        if (!lastRoute) return false;
        const hour = new Date(lastRoute.local_departure).getHours();
        switch (filters.selectedArrivalTimeSlot) {
          case 'Morning': return hour >= 6 && hour < 12;
          case 'Afternoon': return hour >= 12 && hour < 18;
          case 'Evening': return hour >= 18 && hour < 24;
          default: return true;
        }
      });
    }

    // Sort by price
    if (filters.sortBy) {
      updatedFlights.sort((a, b) => {
        const priceA = convertPrice(a?.price_dropdown?.base_fare, currency);
        const priceB = convertPrice(b?.price_dropdown?.base_fare, currency);
        return filters.sortBy === 'Lowest' ? priceA - priceB : priceB - priceA;
      });
    }

    setFilteredFlights(updatedFlights);
  }, [flights, filters]);

  // Get formatted time and date
  const getTimeAndDate = (dateTimeString: string) => {
    const date = new Date(dateTimeString);
    return {
      time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: date.toLocaleDateString()
    };
  };

  // Handle stop filter
  const handleStopChange = (stopValue: number) => {
    setFilters(prev => ({ ...prev, stops: prev.stops === stopValue ? null : stopValue }));
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      airline: [],
      stops: null,
      selectedTimeSlot: "",
      selectedArrivalTimeSlot: "",
      sortBy: "Lowest",
      priceRange: [minMaxPrice.minPrice, minMaxPrice.maxPrice]
    });
    setFilteredFlights(flights);
  };

  // Show/close flight details popup
  const showFlightDetails = (flight: Flight) => { setSelectedFlight(flight); setBookingPop(true); };
  const closePopup = () => { setBookingPop(false); setSelectedFlight(null); };

  // Split flights into inbound/outbound
  useEffect(() => {
    const roundFlights = flights.map(flight => ({
      ...flight,
      outboundFlights: Object.values(flight.route || {}).filter(r => r.return === 0),
      inboundFlights: Object.values(flight.route || {}).filter(r => r.return === 1)
    }));
    setFilteredFlights(roundFlights);
  }, [flights]);

  // Extract query parameters
  const paramNames = ["adults", "infants", "children", "source", "destination", "date", "classes"];
  const params = new URLSearchParams(location.search);
  const { adults, infants, children, source, destination, date } = Object.fromEntries(
    paramNames.map(key => [key, params.get(key) ?? ""])
  );

  const originCode = source.split('-')[0];
  const originAirport = source.substring(source.indexOf('-') + 1);
  const destCode = destination.split('-')[0];
  const destAirport = destination.substring(destination.indexOf('-') + 1);

  return (
    <Layout title="Airlines Listing">
      {/* Your JSX remains exactly the same */}
      {/* Include search components, filters, flight listings, and Pop */}
      {bookingPop && selectedFlight && <Pop bookingPop={bookingPop} setBookingPop={setBookingPop} flight={selectedFlight} onClose={closePopup} />}
    </Layout>
  );
}
