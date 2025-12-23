import React, { ReactNode } from "react";
import { Helmet } from "react-helmet";
import { Toaster } from "react-hot-toast";
import Header from "./Header";
import Footer from "./Footer";

/**
 * Layout Props Type
 */
interface LayoutProps {
  children: ReactNode;
  title?: string;
  description?: string;
  keywords?: string;
  author?: string;
}

const Layout = ({
  children,
  title = "Faresgallery",
  description = "welcome to Faresgallery",
  keywords = "search for the best results",
  author = "Faresgallery",
}: LayoutProps) => {
  return (
    <div>
      <Helmet>
        <meta charSet="utf-8" />
        <meta name="description" content={description} />
        <meta name="keywords" content={keywords} />
        <meta name="author" content={author} />
        <title>{title}</title>
      </Helmet>

       <Header />
      <Toaster />

      <main style={{ minHeight: "50vh" }}>
        {children}
      </main>

      <Footer />
    </div>
  );
};

export default Layout;
