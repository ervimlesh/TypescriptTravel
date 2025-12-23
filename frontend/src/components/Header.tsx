
import { useState } from "react";
import CurrencySelector from "./CurrencySelector";

const Header = () => {
  const [menu, setMenu] = useState<boolean>(false);

  return (
    <header className="hed-c">
      <nav className="nav-cuss">
        <div className="container-fluid container-xl d-flex justify-content-between align-items-center common_padding">
          
          {/* Logo */}
          <div className="nav-logo">
            <a href="/">
              <img src="/imgs/logo-2.png" alt="Faresgallery Logo" />
            </a>
          </div>

          {/* Navigation Links */}
          <div
            className={
              menu
                ? "nav-links-custt flex_props gap-3 nav-links-custt_active"
                : "nav-links-custt flex_props gap-3"
            }
          >
            <ul>
              <li>
                <a href="/">
                  Home <img src="/imgs/next.png" alt="" />
                </a>
              </li>
              <li>
                <a href="/about">
                  About Us <img src="/imgs/next.png" alt="" />
                </a>
              </li>
              <li>
                <a href="/themes">
                  Travel By Theme <img src="/imgs/next.png" alt="" />
                </a>
              </li>
              <li>
                <a href="/how-to-book">
                  How To Book <img src="/imgs/next.png" alt="" />
                </a>
              </li>
              <li>
                <a href="/destinations">
                  Popular Destinations <img src="/imgs/next.png" alt="" />
                </a>
              </li>
              <li>
                <a href="/contact">
                  Contact Us <img src="/imgs/next.png" alt="" />
                </a>
              </li>
              <li>
                <span>
                  <CurrencySelector /> <img src="/imgs/next.png" alt="" />
                </span>
              </li>
            </ul>

            {/* Phone CTA */}
            <a href="tel:+448005200069" className="ph_p">
              <img src="/imgs/ph-i.png" alt="Phone Icon" />
              <div>
                <p>+44 800 520 0069</p>
                <p className="font_9">Book cheap flights</p>
              </div>
            </a>

            {/* Close Button */}
            <button
              className="close_btt"
              onClick={() => setMenu(false)}
              aria-label="Close Menu"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="nav_links_hh">
            <button
              className="menu_linnkk"
              onClick={() => setMenu(true)}
              aria-label="Open Menu"
            >
              <img src="/imgs/menu-i.png" alt="Menu Icon" />
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header;
