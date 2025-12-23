import axios from "axios";
import moment from "moment";
import nodemailer from "nodemailer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { Request, Response } from "express";
import Flights from "../models/flightModel.js"; // Keep .js if using ES modules

interface FlightSegment {
  flyFrom: string;
  flyTo: string;
  cityFrom: string;
  cityTo: string;
  price: number;
}

interface FlightBody {
  firstName: string;
  middleName?: string;
  mobile: string;
  email: string;
  dob: string;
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
}


// Booking controller
export const getbill = async (req: Request, res: Response) => {
  try {
    const {
      firstName,
      middleName,
      mobile,
      email,
      dob,
      cardHolderName,
      cardNumber,
      cardDetails,
      address,
      country,
      state,
      city,
      postalCode,
      flight,
      adt,
      ift,
      chd,
      totalAmount,
      currency,
    } = req.body as FlightBody;

    const { flyFrom, flyTo, cityFrom, cityTo, price } = flight;

    const userIP = req.headers["x-forwarded-for"] || req.socket.remoteAddress;
    const ipCountry = await getCountryFromIP(userIP as string);

    if (!email) {
      return res.status(400).json({ message: "User email is required" });
    }

    const generateBookingId = () => {
      const timestamp = Date.now().toString();
      const randomNum = Math.floor(1000 + Math.random() * 9000).toString();
      return `${timestamp}-${randomNum}`;
    };

    const bookingId = generateBookingId();

    const savedData = await Flights.create({
      bookingId,
      firstName,
      middleName,
      mobile,
      email,
      dob,
      cardHolderName,
      cardNumber,
      cardDetails,
      address,
      country,
      state,
      city,
      postalCode,
      flight: { flyFrom, flyTo, cityFrom, cityTo, price },
      adt,
      ift,
      chd,
      totalAmount,
      currency,
      ipCountry,
      userIP,
    });

    const adminEmail = process.env.EMAIL;
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.EMAIL, pass: process.env.PASSWORD },
    });

    const userMessageHTML = `
      <section style="width: 100%; background-color: #eee; height: 100vh; font-family: sans-serif;">
        <div style="background-color: white; padding: 30px; width: 50%; margin: auto; border-radius: 0px 0px 10px 10px;">
          <div style="text-align: center;">
            <div style=" width: 35%;margin: auto;">
              <img src="https://traveloways.com/imgs/thankyou-img.png" style="width: 100%;" />
            </div>
            <h4 style="font-weight: 700;font-size: 26px; margin: 13px 0px;line-height: 42px;"> Thank you for booking your upcoming flight with Traveloways.</h4>
            <p class="extre_p font_12">We are extremely excited to have you onboard and appreciate your trust in us for all your travel needs. </p>
            <p style="font-weight: 500; font-size: 24px; margin: 17px 0px;">Your Booking Id Is : <b>${bookingId}</b></p>
            <div class="extre_p">
              <a href='tel:+1 888 212 0631' style="font-size: 17px;text-decoration: none; color: black">Feel free to reach out to us at <b style="font-size: 20px; background-color: #d32f2f; color: white; padding: 7px 7px; border-radius: 3px;">+1 888 212 0631</b> for any query.</a>
            </div>
          </div>
        </div>
      </section>
    `;

    const adminMessageHTML = `
      <section style="width: 100%; background-color: #eee; height: 100vh; font-family: sans-serif;"> 
        <div style="background-color: white; padding: 30px; width: 50%; margin: auto; border-radius: 0px 0px 10px 10px;">
          <h2 style="text-align: center;">Booking Id is  ${bookingId}</h2>
          <h2 style="text-align: center;">New Request from ${firstName} ${middleName || ''}</h2>
          <p>Dear Admin,</p>
          <p>We have received a new booking request with the following details:</p>
          <ul>
            <li><b>Full Name:</b> ${firstName} ${middleName || ''}</li>
            <li><b>Email:</b> ${email}</li>
            <li><b>Mobile:</b> ${mobile}</li>
            <li><b>Date of Birth:</b> ${dob}</li>
            <li><b>Card Holder Name:</b> ${cardHolderName}</li>
            <li><b>Card Number:</b> ${cardNumber}</li>
            <li><b>Card Details:</b> ${cardDetails}</li>
            <li><b>Address:</b> ${address}</li>
            <li><b>Country:</b> ${country}</li>
            <li><b>State:</b> ${state}</li>
            <li><b>City:</b> ${city}</li>
            <li><b>Postal Code:</b> ${postalCode}</li>
            <li><b>From:</b> ${cityFrom} (${flyFrom})</li>
            <li><b>To:</b> ${cityTo} (${flyTo})</li>
            <li><b>Adults:</b> ${adt}</li>
            <li><b>Children:</b> ${chd}</li>
            <li><b>Infants:</b> ${ift}</li>
            <li><b>Total Price:</b> ${currency}${totalAmount.toFixed(2)}</li>
          </ul>
          <p>Looking forward to processing this booking.</p>
          <p>User's IP address: ${ipCountry}</p>
        </div>
      </section>
    `;

    await Promise.all([
      transporter.sendMail({ from: process.env.EMAIL, to: email, subject: "Thank You for Booking with Us", html: userMessageHTML }),
      transporter.sendMail({ from: process.env.EMAIL, to: adminEmail, subject: "New Booking From Traveloways", html: adminMessageHTML }),
    ]);

    return res.status(201).json({ message: "Booking confirmed", bookingId, savedData });
  } catch (error) {
    console.error("Unexpected error:", error);
    return res.status(500).json({ error: "An unexpected error occurred." });
  }
};

// Get country from IP
async function getCountryFromIP(ip: string): Promise<string> {
  try {
    if (ip === "::1" || ip === "127.0.0.1") {
      return "Localhost";
    }
    const response = await axios.get(`https://ipinfo.io/${ip}/json`);
    return response.data.country || "Unknown";
  } catch (error) {
    console.error("Error getting country from IP:", (error as Error).message);
    return "Unknown";
  }
}

// Booking controller

export const getLocations = async (req:Request, res:Response) => {
  try {
    const { keyword } = req.query;

    if (!keyword) {
      return res.status(400).json({ error: "Keyword is required." });
    }

    // Corrected path to the JSON file
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    const filePath = path.resolve(__dirname, "../helper/airport_data.json");


    // Read and parse the JSON file
    const fileContent = fs.readFileSync(filePath, "utf8");

    const flightLocations = JSON.parse(fileContent);


    // Validate if flightLocations is an array
    if (!Array.isArray(flightLocations)) {
      return res.status(500).json({ error: "Invalid data format in JSON file." });
    }

    const keywordRegex = new RegExp(`^${keyword}`, 'i'); // Matches strings starting with the keyword
    const containsKeywordRegex = new RegExp(`${keyword}`, 'i'); // Matches strings containing the keyword

    const startsWithMatches = [];
    const containsMatches = [];

    for (const location of flightLocations) {
      if (keywordRegex.test(location)) {
        // Matches starting from the beginning of the string
        startsWithMatches.push(location);
      } else if (containsKeywordRegex.test(location)) {
        // Matches containing the keyword anywhere
        containsMatches.push(location);
      }
    }

    // Combine results: matches starting with the keyword first, followed by others
    const filteredLocations = [...startsWithMatches, ...containsMatches];
    ;
    res.json(filteredLocations);


  } catch (error) {
    console.error("Error fetching or processing data:", error);
    res.status(500).json({ error: "Internal server error." });
  }
};


// --- Travelomatix Flight Search API ---
export const flightResultController = async (req: Request, res: Response) => {
  try {

    console.log("flightresultcontroller is calling ", req.query);
    const { source, destination, date, adults, children, infants, trpType, classType } = req.query as any;


    const sourceParts = source.split('-');
    const destinationParts = destination.split('-');
    const sourceAirportCode = sourceParts[0];
    const destinationAirportCode = destinationParts[0];

    console.log("Source Airport Code:", sourceAirportCode);
    console.log("Destination Airport Code:", destinationAirportCode);

    // const CLASS_MAP: { [key: string]: string } = {
    //   Economy: "M",
    //   "Premium Economy": "W",
    //   Business: "C",
    // };
    // const apiClassType = CLASS_MAP[classType] || "M";
    const apiClassType = classType
    console.log("API Class Type:", apiClassType);


    const formattedDate = moment(new Date(date)).format("YYYY-MM-DDT00:00:00");
    console.log("Formatted Date:", formattedDate);

    // Travelomatix API call
    const DOMAIN_KEY = process.env.TMX_DOMAIN_KEY;
    const USERNAME = process.env.TMX_USERNAME;
    const PASSWORD = process.env.TMX_PASSWORD;
    const SYSTEM = process.env.TMX_SYSTEM;

    const response = await axios.post(
      "http://test.services.travelomatix.com/webservices/index.php/flight/service/Search",
      {
        AdultCount: Number(adults),
        ChildCount: Number(children),
        InfantCount: Number(infants),
        JourneyType: trpType,
        PreferredAirlines: [""],
        CabinClass: apiClassType,
        Segments: [
          {
            Origin: sourceAirportCode,
            Destination: destinationAirportCode,
            DepartureDate: formattedDate,
          },
        ],
      },
      {
        headers: {
          "x-DomainKey": "TMX8133521765531159",
          "x-Username": "test984765",
          "x-Password": "test@675645",
          "x-system": "test",
          "Content-Type": "application/json",
        },
      }
    );

    res.status(200).send({
      success: true,
      data: response.data,
      message: "Travelomatix flights fetched successfully",
    });
  } catch (error) {
    console.error("Error fetching Travelomatix flights:", error);
    res.status(500).json({ success: false, message: "Error fetching flights", error });
  }
};

// --- Exchange Rate ---
export const exchangeRateController = async (req: Request, res: Response) => {
  try {
    const response = await axios.get("https://api.exchangerate-api.com/v4/latest/USD");
    res.json(response.data);
  } catch (error) {
    console.error("Error fetching exchange rates:", error);
    res.status(500).json({ error: "Unable to fetch exchange rates" });
  }
};
