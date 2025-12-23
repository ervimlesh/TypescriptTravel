import moment from 'moment';
import React from 'react';
import { useLocation } from 'react-router-dom';

export default function Searching() {
    const location = useLocation();

    // Define the parameter names you want to extract from query string
    const paramNames = ["adults", "infants", "children", "source", "destination", "date", "rtnDate", "trpType", "classes"];
    const params = new URLSearchParams(location?.search);

    // Extract values from query params
    const {
        adults: adultsParam,
        infants: infantsParam,
        children: childrenParam,
        source: sourceParam,
        destination: destinationParam,
        date: dateParam,
        trpType: trpTypeParam,
        rtnDate: rtnDateParam
    } = Object.fromEntries(paramNames.map((key) => [key, params.get(key) ?? ""]));

    // Type cast numbers for proper display
    const adults = Number(adultsParam);
    const infants = Number(infantsParam);
    const children = Number(childrenParam);

    // Split source and destination codes
    const source = sourceParam as string;
    const destination = destinationParam as string;
    const date = dateParam as string;
    const rtnDate = rtnDateParam as string;
    const trpType = trpTypeParam as string;

    const originCode = source.split('-')[0];
    const originAirport = source.substring(source.indexOf('-') + 1);

    const destCode = destination.split('-')[0];
    const destAirport = destination.substring(destination.indexOf('-') + 1);

    return (
        <>
            <section className="container-fluid container-xl ">
                <div className="row common_padding">
                    <div className="col-12 col-xl-8 text-center m-auto bg_search_cheap mt-0">
                        <h4 className='search_tt'>Searching Cheapest Flights for you...</h4>

                        <div className="search_contt flex_prop justify-content-between">
                            <div className='search_bb'>
                                <p className='search_code'>{originCode}</p>
                                <p className='search_airport'>{originAirport}</p>
                            </div>
                            <span className="loader"></span>
                            <div className='search_bb'>
                                <p className='search_code'>{destCode}</p>
                                <p className='search_airport'>{destAirport}</p>
                            </div>
                        </div>

                        <div className="mt-3">
                            <p className='dates_all'>
                                Departure: {moment(new Date(date)).format("MMM-DD-YYYY")}  
                                {trpType === "roundtrip" && (
                                    <> , Return Date: {moment(new Date(rtnDate)).format("MMM-DD-YYYY")}</>
                                )}, {adults}:Adults, {infants}:Infants, {children}:Children
                            </p>
                        </div>

                        <div className="mt-4">
                            <a className="num_n flex_props justify-content-center gap-2" href="tel:+44 800 520 0069">
                                <img src="/imgs/ph-i.png" alt="Phone Icon"/>
                                <div>
                                    Call Only Deals |  +44 800 520 0069
                                </div>
                            </a>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
