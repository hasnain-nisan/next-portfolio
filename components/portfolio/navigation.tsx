import type { Portfolio } from "@/lib/schema";
import { ThemeSwitcher } from "./theme-switcher";

function BrandIcon({ name }: { name: string }) {
  const paths: Record<string, string> = {
    Facebook:
      "M34.1,47V33.3h4.6l0.7-5.3h-5.3v-3.4c0-1.5,0.4-2.6,2.6-2.6l2.8,0v-4.8c-0.5-0.1-2.2-0.2-4.1-0.2c-4.1,0-6.9,2.5-6.9,7V28H24v5.3h4.6V47H34.1z",
    LinkedIn:
      "M20.4,44h5.4V26.6h-5.4V44z M23.1,18c-1.7,0-3.1,1.4-3.1,3.1c0,1.7,1.4,3.1,3.1,3.1c1.7,0,3.1-1.4,3.1-3.1C26.2,19.4,24.8,18,23.1,18z M39.5,26.2c-2.6,0-4.4,1.4-5.1,2.8h-0.1v-2.4h-5.2V44h5.4v-8.6c0-2.3,0.4-4.5,3.2-4.5c2.8,0,2.8,2.6,2.8,4.6V44H46v-9.5C46,29.8,45,26.2,39.5,26.2z",
    GitHub:
      "M32,16c-8.8,0-16,7.2-16,16c0,7.1,4.6,13.1,10.9,15.2c0.8,0.1,1.1-0.3,1.1-0.8c0-0.4,0-1.4,0-2.7c-4.5,1-5.4-2.1-5.4-2.1c-0.7-1.8-1.8-2.3-1.8-2.3c-1.5-1,0.1-1,0.1-1c1.6,0.1,2.5,1.6,2.5,1.6c1.4,2.4,3.7,1.7,4.7,1.3c0.1-1,0.6-1.7,1-2.1c-3.6-0.4-7.3-1.8-7.3-7.9c0-1.7,0.6-3.2,1.6-4.3c-0.2-0.4-0.7-2,0.2-4.2c0,0,1.3-0.4,4.4,1.6c1.3-0.4,2.6-0.5,4-0.5c1.4,0,2.7,0.2,4,0.5c3.1-2.1,4.4-1.6,4.4-1.6c0.9,2.2,0.3,3.8,0.2,4.2c1,1.1,1.6,2.5,1.6,4.3c0,6.1-3.7,7.5-7.3,7.9c0.6,0.5,1.1,1.5,1.1,3c0,2.1,0,3.9,0,4.4c0,0.4,0.3,0.9,1.1,0.8C43.4,45.1,48,39.1,48,32C48,23.2,40.8,16,32,16z",
    Email: "M17,22v20h30V22H17z M41.1,25L32,32.1L22.9,25H41.1z M20,39V26.6l12,9.3l12-9.3V39H20z",
  };
  return (
    <svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
export function Navigation({ contact }: { contact: Portfolio["contact"] }) {
  return (
    <header className="original-header">
      <nav aria-label="Social links" className="original-socials">
        {[
          ["Facebook", contact.facebook],
          ["LinkedIn", contact.linkedin],
          ["GitHub", contact.github],
        ]
          .filter(([, href]) => href)
          .map(([name, href]) => (
            <a key={name} href={href} aria-label={name} target="_blank" rel="noopener noreferrer">
              <BrandIcon name={name} />
            </a>
          ))}
      </nav>
      <div className="original-header-actions">
        <ThemeSwitcher />
        <a className="original-get-in-touch" href="#contact">
          <BrandIcon name="Email" />
          <span>Get in touch</span>
        </a>
      </div>
    </header>
  );
}
