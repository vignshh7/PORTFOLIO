import { ArrowUpRight } from "lucide-react";
import { getContactIcon } from "../lib/icons";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

const getHandle = (href) => {
  try {
    const url = new URL(href);
    const parts = url.pathname.split("/").filter(Boolean);
    return parts.length ? `@${parts[parts.length - 1]}` : url.hostname;
  } catch {
    return "";
  }
};

export default function Contact({ contact, emailAddress }) {
  const emailItem = contact.items.find(
    (item) =>
      item.type === "email" ||
      String(item.label || "").toLowerCase() === "email"
  );
  const socialItems = contact.items.filter(
    (item) =>
      item.href &&
      item !== emailItem &&
      item.type !== "location" &&
      !String(item.label || "").toLowerCase().includes("email")
  );

  return (
    <section className="section contact" id="contact">
      <div className="container">
        <Reveal className="contact-panel">
          <span className="contact-panel__glow" aria-hidden="true" />
          <span className="contact-panel__grid" aria-hidden="true" />

          <div className="contact-panel__copy">
            <SectionHeading
              index="06"
              kicker="Contact"
              title={contact.title}
              subtitle={contact.subtitle}
            />

            <p className="contact-panel__text">
              Have a project, a role, or an idea worth exploring? My inbox is
              always open — let&apos;s turn it into something real.
            </p>

            {emailItem?.href ? (
              <a
                className="contact-email"
                href={emailItem.href}
                target="_blank"
                rel="noreferrer"
              >
                <span>
                  <small>Email me at</small>
                  {emailAddress || emailItem.label}
                </span>
                <span className="contact-email__arrow">
                  <ArrowUpRight size={22} strokeWidth={1.9} aria-hidden="true" />
                </span>
              </a>
            ) : null}

            <div className="contact-panel__meta">
              <span className="availability">
                <span className="availability__dot" />
                Open to opportunities
              </span>
            </div>
          </div>

          <div className="contact-links">
            {socialItems.map((item) => {
              const Icon = getContactIcon(item);
              const handle = getHandle(item.href);

              return (
                <a
                  key={item.label}
                  className="contact-link"
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="contact-link__icon">
                    <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <span className="contact-link__copy">
                    <span>{item.label}</span>
                    {handle ? <small>{handle}</small> : null}
                  </span>
                  <ArrowUpRight
                    className="contact-link__arrow"
                    size={17}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </a>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
