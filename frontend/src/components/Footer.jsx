import { ArrowUp } from "lucide-react";
import { getContactIcon } from "../lib/icons";

export default function Footer({ footer, brand, contact, onNavigate }) {
  const socialItems = contact.items.filter(
    (item) => item.href && item.type !== "location"
  );

  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <a
            className="brand brand--footer"
            href="#hero"
            onClick={(event) => {
              event.preventDefault();
              onNavigate("hero");
            }}
            aria-label={`${brand} — back to top`}
          >
            <span className="brand-mark" aria-hidden="true">
              V<span className="brand-mark__dot">.</span>
            </span>
            <span className="brand-name">{brand}</span>
          </a>
          <p>{footer.text}</p>
        </div>

        <div className="footer__actions">
          <div className="footer__socials">
            {socialItems.slice(0, 4).map((item) => {
              const Icon = getContactIcon(item);
              return (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={item.label}
                >
                  <Icon size={15} strokeWidth={1.9} aria-hidden="true" />
                </a>
              );
            })}
          </div>

          <a
            className="footer__top"
            href="#hero"
            onClick={(event) => {
              event.preventDefault();
              onNavigate("hero");
            }}
          >
            Back to top
            <ArrowUp size={14} strokeWidth={2} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
