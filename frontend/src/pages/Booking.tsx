import React, { useContext, useEffect, useState, ChangeEvent, FormEvent } from 'react';
import Layout from '../components/Layout';

import { useLocation, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';


interface FlightRoute {
  local_departure: string;
  local_arrival: string;
  durationInMinutes?: number;
}

interface Flight {
  route?: Record<string, FlightRoute>;
  cityFrom?: string;
  cityTo?: string;
  countryFrom?: { code: string };
  countryTo?: { code: string };
  flightarray?: { flight_no: string[] };
  price_dropdown?: {
    base_fare: number;
    fees?: number;
  };
  [key: string]: any;
}

interface FormData {
  firstName: string;
  middleName: string;
  lastName: string;
  email: string;
  mobile: string;
  dob: string;
  cardHolderName: string;
  cardNumber: string;
  cardDetails: string;
  address: string;
  country: string;
  state: string;
  city: string;
  postalCode: string;
  [key: string]: any;
}

interface Params {
  id?: string;
}

function Booking() {
  const [bookingPop, setBookingPop] = useState<boolean>(false);
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);
  const { currency, convertPrice } = useContext(CurrencyContext);
  const [formData, setFormData] = useState<FormData>({
    firstName: "",
    middleName: "",
    lastName: "",
    email: "",
    mobile: "",
    dob: "",
    cardHolderName: "",
    cardNumber: "",
    cardDetails: "",
    address: "",
    country: "",
    state: "",
    city: "",
    postalCode: "",
  });
  const [step, setStep] = useState<number>(1);
  const [popup, setPopup] = useState<boolean>(false);

  const { id } = useParams<Params>();
  const navigate = useNavigate();
  const location = useLocation();
  const flight: Flight = location.state?.flight || {};

  const paramNames = ["adults", "infants", "children", "source", "destination"];
  const params = new URLSearchParams(location?.state?.location?.search);

  const { adults: adtStr, infants: iftStr, children: chdStr, source: src, destination: dest } = Object.fromEntries(
    paramNames.map((key) => [key, params.get(key)])
  );

  const adt = Number(adtStr) || 0;
  const ift = Number(iftStr) || 0;
  const chd = Number(chdStr) || 0;

  const originCode = src?.split('-')[0];
  const originAirport = src?.substring(src?.indexOf('-') + 1);

  const destCode = dest?.split('-')[0];
  const destAirport = dest?.substring(dest?.indexOf('-') + 1);

  useEffect(() => {}, []);

  const grandTotal = Number(convertPrice(flight?.price_dropdown?.base_fare * adt, currency))
    + Number(convertPrice(flight?.price_dropdown?.base_fare * ift, currency))
    + Number(convertPrice(flight?.price_dropdown?.base_fare * chd, currency));

  const serviceFee = Number(convertPrice(15, currency));
  const totalAmount = grandTotal + serviceFee;

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { id, value } = e.target;
    setFormData({ ...formData, [id]: value });
  };

  const validateForm = (): boolean => {
    const { email, cardNumber, cardDetails, cardHolderName } = formData;

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      toast.error("Please enter a valid email address.");
      return false;
    }

    if (!/^\d{16}$/.test(cardNumber)) {
      toast.error("Card number must be 16 digits.");
      return false;
    }

    if (!/^\d{3}$/.test(cardDetails)) {
      toast.error("Security code must be 3 digits.");
      return false;
    }

    if (!cardHolderName.trim()) {
      toast.error("Cardholder name is required.");
      return false;
    }

    return true;
  };

  const finalData = { ...formData, flight, totalAmount, adt, ift, chd, currency };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    try {
      if (validateForm()) {
        const { data } = await axios.post('/api/v1/flights/travel/getbill', finalData);
        console.log(data);
        toast.success(data.message || "Form submitted successfully!");
        navigate("/thankyou", { state: { billData: data } });
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      toast.error("Failed to submit the form. Please try again.");
    }
  };

  const getTimeAndDate = (dateTimeString: string) => {
    const date = new Date(dateTimeString);
    return {
      time: date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      date: date.toLocaleDateString(),
    };
  };

  const showFlightDetails = (flight: Flight) => {
    setSelectedFlight(flight);
    setBookingPop(true);
  };

  const closePopup = () => {
    setBookingPop(false);
    setSelectedFlight(null);
  };

  return (
    <Layout title="Faresgallery" description="welcome to Faresgallery">
      <form className='listing_body' onSubmit={handleSubmit}>
        {/* Banner */}
        <section className="banner_booking">
          <div className="container-fluid container-xl">
            <div className="row">
              <div className="col-12 flex_me">
                <div>
                  <p className='bagde_cust flex_prop justify-content-center'>
                    <div className="badge_icon">
                      <img src="/imgs/right-chevron.png" />
                    </div>
                    Payment and booking
                  </p>
                </div>
                <div className='price_summ'>
                  <p className='total_prr'>Total Price Summary</p>
                  <p className='price_tit'>
                    <img src="/imgs/down-ar.png" />
                    900.00 <span className='color_redd'>USD</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Booking Details */}
        <section className="booking_cont container-fluid container-xl py-4 py-sm-5">
          <div className="row justify-content-center common_padding">
            <div className="col-12 col-lg-9 col-xl-8 pe-0 pe-lg-3">
              {/* Personal Details */}
              <div className="boking_header">
                <div className="booking_main">
                  <p className='booking_title'>
                    <div className="book_semi1">
                      <img src="/imgs/personal-icon.png" />
                      Personal Details
                    </div>
                    <span>(Fill the below information)</span>
                  </p>
                  <div className="mt-4 booking_main_m">
                    <div className="row form_booking_f">
                      <div className="col-6">
                        <div className="form_booking">
                          <label htmlFor="">First name <span>*</span></label>
                          <div className="form_input">
                            <input type="text" id="firstName" value={formData.firstName} onChange={handleInputChange} required placeholder='Enter Your Name' className='form-control' />
                          </div>
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="form_booking">
                          <label htmlFor="">Last name <span>*</span></label>
                          <div className="form_input">
                            <input type="text" id="lastName" value={formData.lastName} onChange={handleInputChange} required placeholder='Enter Your Name' className='form-control' />
                          </div>
                        </div>
                      </div>
                      <div className="col-12 col-sm-6">
                        <div className="row form_booking">
                          <div className="col-12">
                            <label htmlFor="">Date of birth <span>*</span></label>
                          </div>
                          <div className="col-12 form_input_minus_m">
                            <div className="row">
                              <div className="col-12 col-sm-12">
                                <div className="form_input form_input_minus">
                                  <input type="date" id="dob" value={formData.dob} onChange={handleInputChange} required className='form-control' />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="col-12 col-sm-6">
                        <div className="form_booking">
                          <label htmlFor="">Title <span>*</span></label>
                          <div className="form_input">
                            <select id="middleName" value={formData.middleName} onChange={handleInputChange} required className='form-select form-control'>
                              <option value="mr">Mr.</option>
                              <option value="mrs. /miss /ms.">Mrs. / Miss / Ms.</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Contact Details */}
                <div className="booking_main booking_main1">
                  <p className='booking_title'>
                    <div className="book_semi1">
                      <img src="/imgs/adult-icon.png" />
                      Contact Details
                    </div>
                    <span>(Enter your email and phone number and we will send you a booking confirmation with all the details)</span>
                  </p>
                  <div className="mt-4 booking_main_m">
                    <div className="row form_booking_f">
                      <div className="col-6">
                        <div className="form_booking">
                          <label htmlFor="">E-mail <span>*</span></label>
                          <div className="form_input">
                            <input type="text" id="email" value={formData.email} onChange={handleInputChange} required placeholder='Enter Your Email' className='form-control' />
                          </div>
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="form_booking">
                          <label htmlFor="">Phone number <span>*</span></label>
                          <div className="form_input">
                            <input type="number" id="mobile" value={formData.mobile} onChange={handleInputChange} required placeholder="Enter Your Number" className='form-control' pattern="\d*" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Payment & Billing Details */}
                <div className="booking_main booking_main1">
                  <p className='booking_title'>
                    <div className="book_semi1">
                      <img src="/imgs/pay-icon.png" />
                      Payment Details
                    </div>
                    <span>(lorem ipsum dolor sit, amet consectetur adipisicing elit. Cum tempore nemo obcaecati)</span>
                  </p>
                  <div className="mt-4 booking_main_m">
                    <div className="row form_booking_f">
                      <div className="col-12">
                        <div className="form_booking">
                          <label htmlFor="">Card Number <span>*</span></label>
                          <div className="form_input">
                            <input type="number" id="cardNumber" value={formData.cardNumber} onChange={handleInputChange} required className='form-control' maxLength={16} />
                          </div>
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="form_booking">
                          <label htmlFor="">Expiry date <span>*</span></label>
                          <div className="form_input">
                            <input type="date" id="expiryDate" className='form-control' />
                          </div>
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="form_booking">
                          <label htmlFor="">Security code <span>*</span></label>
                          <div className="form_input">
                            <input type="text" id="cardDetails" value={formData.cardDetails} onChange={handleInputChange} required className='form-control' maxLength={3} />
                          </div>
                        </div>
                      </div>
                      <div className="col-12">
                        <div className="form_booking">
                          <label htmlFor="">Card Holder Name <span>*</span></label>
                          <div className="form_input">
                            <input type="text" id="cardHolderName" value={formData.cardHolderName} onChange={handleInputChange} required className='form-control' />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Billing Info */}
                <div className="booking_main booking_main1">
                  <p className='booking_title'>
                    <div className="book_semi1">
                      <img src="/imgs/bill-payment.png" />
                      Billing Details
                    </div>
                    <span>(lorem ipsum dolor sit, amet consectetur adipisicing elit. Cum tempore nemo obcaecati)</span>
                  </p>
                  <div className="mt-4 booking_main_m">
                    <div className="row form_booking_f">
                      <div className="col-12 col-sm-9">
                        <div className="form_booking">
                          <label htmlFor="">Country <span>*</span></label>
                          <div className="form_input">
                            <input type="text" id="country" value={formData.country} onChange={handleInputChange} required className='form-control' />
                          </div>
                        </div>
                      </div>
                      <div className="col-12 col-sm-3">
                        <div className="form_booking">
                          <label htmlFor="">ZIP/Postal code <span>*</span></label>
                          <div className="form_input">
                            <input type="text" id="postalCode" value={formData.postalCode} onChange={handleInputChange} required className='form-control' />
                          </div>
                        </div>
                      </div>
                      <div className="col-12 col-sm-9">
                        <div className="form_booking">
                          <label htmlFor="">City <span>*</span></label>
                          <div className="form_input">
                            <input type="text" id="city" value={formData.city} onChange={handleInputChange} required className='form-control' />
                          </div>
                        </div>
                      </div>
                      <div className="col-12 col-sm-3">
                        <div className="form_booking">
                          <label htmlFor="">State <span>*</span></label>
                          <div className="form_input">
                            <input type="text" id="state" value={formData.state} onChange={handleInputChange} required className='form-control' />
                          </div>
                        </div>
                      </div>
                      <div className="col-12">
                        <div className="form_booking">
                          <label htmlFor="">Street <span>*</span></label>
                          <div className="form_input">
                            <input type="text" id="address" value={formData.address} onChange={handleInputChange} required className='form-control' />
                          </div>
                        </div>
                      </div>
                      <div className="col-12">
                        <div className="form_booking">
                          <label htmlFor="">House / apartment no.</label>
                          <div className="form_input">
                            <input type="text" id="apartment" className='form-control' />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="row align-items-center">
                  <div className="col-12 col-md-8 col-lg-9">
                    <p className="secure_tit flex_props gap-2">
                      <img src="/imgs/protect.png" />
                      Secure payment Highest standards of security for card payments
                    </p>
                  </div>
                  <div className="col-12 col-md-4 col-lg-3">
                    <button type="submit" className="book_btn_booking">Book Ticket Now <i className="fa-solid fa-arrow-right-to-bracket"></i></button>
                  </div>
                </div>
              </div>
            </div>

            {/* Price Summary */}
            <div className="col-12 col-lg-3 ps-0 ps-lg-3 price_bg">
              <button className="close_price_sum"><i className="fa-solid fa-xmark"></i> Travel Details</button>
              <div className="pass_detail_price p-0">
                <div className="pass_de_cont p-0 pass_de_cont_h relative flex_props">
                  <h4 className='price_s'>Flight information</h4>
                </div>

                <div className="hei_pop pop_time_all">
                  {Object.values(flight?.route || {})?.[0] && (() => {
                    const firstRoute = Object.values(flight.route)[0];
                    const departure = getTimeAndDate(firstRoute.local_departure);
                    return (
                      <div>
                        <p className="num_de">{departure.time}</p>
                        <p className="num_de num_de1">{departure.date}</p>
                      </div>
                    );
                  })()}

                  {Object.values(flight?.route || {})?.[Object.values(flight?.route || {}).length - 1] && (() => {
                    const lastRoute = Object.values(flight.route)[Object.values(flight.route).length - 1];
                    const arrival = getTimeAndDate(lastRoute.local_arrival);
                    return (
                      <div>
                        <p className="num_de">{arrival.time}</p>
                        <p className="num_de num_de1">{arrival.date}</p>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Price Summary Details */}
              <div className="pass_detail_price p-0 mt-4">
                <div className="pass_de_cont mb-2 p-0">
                  <h4 className='price_s'>Price Summary</h4>
                </div>
                <div className="pass_de_cont">
                  <ul>
                    <li>Adult x {adt} - {currency} {convertPrice(flight?.price_dropdown?.base_fare * adt, currency)}</li>
                    <li>Child x {chd} - {currency} {convertPrice(flight?.price_dropdown?.base_fare * chd, currency)}</li>
                    <li>Infant x {ift} - {currency} {convertPrice(flight?.price_dropdown?.base_fare * ift, currency)}</li>
                  </ul>
                </div>
                <div className="pass_de_cont grand_totat mt-2">
                  <p>Grand Total</p>
                  <p>{currency} {totalAmount.toFixed(2)}</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </form>

      
    </Layout>
  );
}

export default Booking;
