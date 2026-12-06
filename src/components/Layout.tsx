import { useContext } from "react";
import { Link, NavLink } from "react-router-dom";
import { EnvelopeSimple, InstagramLogo, X } from "@phosphor-icons/react";
import { social } from "../config/social";
import { Store } from "../Store";
export function Logo({ className = "" }: { className?: string }) {
  return (
    <img
      className={`logo ${className}`}
      src="/images/outaflow-logo.png"
      alt="outaflow emblem"
      width="236"
      height="236"
    />
  );
}
// Material Symbols "shopping_bag" (outlined), Google Fonts, Apache 2.0.
function CartIcon({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 -960 960 960"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M240-80q-33 0-56.5-23.5T160-160v-480q0-33 23.5-56.5T240-720h80q0-66 47-113t113-47q66 0 113 47t47 113h80q33 0 56.5 23.5T800-640v480q0 33-23.5 56.5T720-80H240Zm0-80h480v-480h-80v80q0 17-11.5 28.5T600-520q-17 0-28.5-11.5T560-560v-80H400v80q0 17-11.5 28.5T360-520q-17 0-28.5-11.5T320-560v-80h-80v480Zm160-560h160q0-33-23.5-56.5T480-800q-33 0-56.5 23.5T400-720ZM240-160v-480 480Z" />
    </svg>
  );
}
export function Header({ opening = false }: { opening?: boolean }) {
  const { drop } = useContext(Store);
  const announcement = drop ? "NEW DROP ONLINE NOW" : "NEXT DROP COMING SOON";
  return (
    <>
      <div className={`site-bar ${opening ? "site-bar-opening" : ""}`}>
        <header className={`header ${opening ? "header-opening" : ""}`}>
          <Link to="/" aria-label="outaflow home" className="wordmark">
            <Logo className="header-logo" />
          </Link>
          <nav aria-label="Main navigation">
            <NavLink to="/" end>
              HOME
            </NavLink>
            <NavLink to="/shop">SHOP</NavLink>
          </nav>
          <button
            className="cart-button"
            popoverTarget="header-cart"
            aria-label="Open cart"
          >
            <CartIcon size={24} />
          </button>
        </header>
        <div className="drop-announcement" aria-label={announcement}>
          <div className="announcement-track" aria-hidden="true">
            {[0, 1].map((group) => (
              <div className="announcement-group" key={group}>
                {Array.from({ length: 6 }, (_, i) => (
                  <span key={i}>{announcement}</span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div id="header-cart" className="cart-popover" popover="auto">
        <div className="cart-heading">
          <h2>Your cart</h2>
          <button
            className="cart-button"
            popoverTarget="header-cart"
            popoverTargetAction="hide"
            aria-label="Close cart"
          >
            <X size={20} />
          </button>
        </div>
        <p>Your cart is empty.</p>
        <p className="cart-help">
          {drop
            ? "Choose a piece and use Buy now to check out directly."
            : "The next drop is coming soon."}
        </p>
        {drop && (
          <Link
            className="text-button"
            to="/shop"
            onClick={() =>
              document.getElementById("header-cart")?.hidePopover()
            }
          >
            Explore the drop
          </Link>
        )}
      </div>
    </>
  );
}
export function Footer() {
  return (
    <footer className="footer">
      <span>© {new Date().getFullYear()} outaflow</span>
      <Link to="/" className="footer-logo" aria-label="outaflow home">
        <Logo />
      </Link>
      <span className="footer-social">
        <a
          href={social.instagram}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="outaflow on Instagram"
        >
          <InstagramLogo size={22} weight="bold" />
        </a>
        <a href={`mailto:${social.email}`} aria-label="Email outaflow">
          <EnvelopeSimple size={22} weight="bold" />
        </a>
      </span>
    </footer>
  );
}
