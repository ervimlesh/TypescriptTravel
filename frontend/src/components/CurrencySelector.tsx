// src/components/CurrencySelector.tsx
import React, { useContext, useEffect, ChangeEvent } from 'react';
import { CurrencyContext } from '../context/CurrencyContext';

export default function CurrencySelector() {
  const context = useContext(CurrencyContext);

  if (!context) {
    throw new Error('CurrencySelector must be used within a CurrencyProvider');
  }

  const { currency, setCurrency } = context;

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setCurrency(event.target.value);
  };

  useEffect(() => {
    // You can add any side effects if needed in the future
  }, []);

  return (
    <select
      value={currency}
      onChange={handleChange}
      className="font_9 outline-none border-none bg-transparent text-light fw-normal"
    >
      <option value="INR" className="font_9 text-dark bg-transparent">INR</option>
      <option value="AED" className="font_9 text-dark bg-transparent">AED</option>
      <option value="USD" className="font_9 text-dark bg-transparent">USD</option>
      <option value="EUR" className="font_9 text-dark bg-transparent">EUR</option>
      <option value="GBP" className="font_9 text-dark bg-transparent">GBP</option>
      <option value="CAD" className="font_9 text-dark bg-transparent">CAD</option>
      <option value="AUD" className="font_9 text-dark bg-transparent">AUD</option>
    </select>
  );
}
