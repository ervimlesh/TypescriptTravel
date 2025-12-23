import mongoose, { Document, Schema, Model } from "mongoose";

// Define an interface representing a Flight segment
interface FlightSegment {
  flyFrom: string;
  flyTo: string;
  cityFrom: string;
  cityTo: string;
  price: number;
}

// Define an interface representing a Flight document in MongoDB
export interface IFlight extends Document {
  firstName: string;
  middleName?: string;
  mobile: string;
  email: string;
  dob: Date;
  cardHolderName: string;
  cardNumber: string;
  cardDetails: string;
  address: string;
  country: string;
  state: string;
  city: string;
  postalCode: string;
  flight: FlightSegment;
  adt: number;
  ift: number;
  chd: number;
  totalAmount: number;
  currency: string;
  bookingId: string;
  createdAt: Date;
  updatedAt: Date;
}

// Create the Flight schema
const flightSchema: Schema<IFlight> = new mongoose.Schema(
  {
    firstName: { type: String, required: true },
    middleName: { type: String, required: false },
    mobile: { type: String, required: true },
    email: { type: String, required: true },
    dob: { type: Date, required: true },
    cardHolderName: { type: String, required: true },
    cardNumber: { type: String, required: true },
    cardDetails: { type: String, required: true },
    address: { type: String, required: true },
    country: { type: String, required: true },
    state: { type: String, required: true },
    city: { type: String, required: true },
    postalCode: { type: String, required: true },
    flight: {
      flyFrom: { type: String, required: true },
      flyTo: { type: String, required: true },
      cityFrom: { type: String, required: true },
      cityTo: { type: String, required: true },
      price: { type: Number, required: true },
    },
    adt: { type: Number, required: true },
    ift: { type: Number, required: true },
    chd: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    currency: { type: String, required: true },
    bookingId: { type: String, required: true },
  },
  { timestamps: true }
);

// Create and export the Flight model
const FlightModel: Model<IFlight> = mongoose.model<IFlight>("Flights", flightSchema);

export default FlightModel;
