import React from "react";

import Layout from "../components/Layout";
import Hero from "../components/Hero";
import Steps from "../components/Steps";
import Destination from "../components/Destination";

/* Props interface (empty for now, future-proof) */
interface HomeProps {}

const Home = (props: HomeProps) => {
  return (
    <Layout title="Faresgallery" description="welcome to Faresgallery">
      <style>
        {`
          .hed-c {
            border: none;
            position: absolute;
            width: 100%;
            z-index: 9;
            background-color: transparent;
          }
        `}
      </style>

      {/* Existing UI Components */}
      <Hero />
      <Steps />
      <Destination />
    </Layout>
  );
};

export default Home;
