import React from "react";

/* ================================
   Type Definitions
================================ */
interface Step {
  id: string;
  img: string;
  title: string;
  description: string;
}

/* ================================
   Data
================================ */
const steps: Step[] = [
  {
    id: "01",
    img: "/imgs/deals-i.png",
    title: "Exclusive Deals & Packages",
    description:
      "Connect to our customer service for dedicated 24/7 support."
  },
  {
    id: "02",
    img: "/imgs/package-i.png",
    title: "Tailor-made travel packages",
    description:
      "Book your tickets today and enjoy your journey with tailor."
  },
  {
    id: "03",
    img: "/imgs/instant-icon.png",
    title: "Instant booking confirmations",
    description:
      "We are known for our instant and effective booking options."
  },
  {
    id: "04",
    img: "/imgs/secure-i.png",
    title: "Flexible & secure payment options",
    description:
      "Travelers can enjoy seamless, flexible and secure payment."
  }
];

/* ================================
   Component
================================ */
const Steps = () => {
  return (
    <section className="container-fluid container-xl mt-4">
      <div className="row justify-content-center align-items-center common_padding">
        <div className="col-12">
          <div className="proo_grid">
            {steps.map((step) => (
              <div className="proo_container" key={step.id}>
                <div className="proo_img">
                  <img src={step.img} alt={step.title} />
                </div>
                <div>
                  <p className="proo_t">{step.title}</p>
                  <p className="mt-2 proo_tt">{step.description}</p>
                </div>
                <div className="num_prr">{step.id}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Steps;
