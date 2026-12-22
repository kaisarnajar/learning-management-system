import Link from "next/link";
import { CookieSettingsButton } from "@/components/site/CookieSettingsButton";
import { SiteLogo } from "@/components/site/SiteLogo";
import {
  EmailIcon,
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  WhatsAppIcon,
  YouTubeIcon,
} from "@/components/site/SocialIcons";
import {
  buildWhatsAppHref,
  formatWhatsAppForDisplay,
  getConfiguredSocialNetworkLinks,
  getSocialLinksSettings,
} from "@/services/social-links";
import { BRAND_CONFIG } from "@/config/brand";
import { CREDITS_CONFIG, shouldShowDeveloperCredits } from "@/config/credits";

const exploreLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/courses", label: "Courses" },
  { href: "/teachers", label: "Teachers" },
  { href: "/contact", label: "Contact" },
];

const resourceLinks = [
  { href: "/fatwa", label: "Fatwa" },
  { href: "/library", label: "Library" },
  { href: "/bookstore", label: "Bookstore" },
  { href: "/blog", label: "Blog" },
  { href: "/announcements", label: "Announcements" },
  { href: "/learn", label: "What You Can Learn" },
  { href: "/faq", label: "FAQ" },
];

const developerWhatsAppHref = buildWhatsAppHref(CREDITS_CONFIG.developer.whatsapp);
const developerWhatsAppDisplay = formatWhatsAppForDisplay(CREDITS_CONFIG.developer.whatsapp);

const supporterWhatsAppHref = buildWhatsAppHref(CREDITS_CONFIG.supporter.whatsapp);
const supporterWhatsAppDisplay = formatWhatsAppForDisplay(CREDITS_CONFIG.supporter.whatsapp);

type FooterCreditBlockProps = {
  title: string;
  name: string;
  email: string;
  emailHref: string;
  whatsappHref: string;
  whatsappLabel: string;
  linkedInHref: string;
};

const footerIconLinkClassName =
  "inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/70 transition-colors hover:border-gold-light hover:text-gold-light";

function FooterCreditBlock({
  title,
  name,
  email,
  emailHref,
  whatsappHref,
  whatsappLabel,
  linkedInHref,
}: FooterCreditBlockProps) {
  return (
    <div>
      <p className="text-white/65">{title}</p>
      <p className="mt-1 font-semibold text-gold-light">{name}</p>
      <div className="mt-3 flex items-center gap-2">
        <a href={emailHref} className={footerIconLinkClassName} aria-label={`Email ${email}`}>
          <EmailIcon className="h-4 w-4" />
        </a>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className={footerIconLinkClassName}
          aria-label={`WhatsApp ${whatsappLabel}`}
        >
          <WhatsAppIcon className="h-4 w-4" />
        </a>
        <a
          href={linkedInHref}
          target="_blank"
          rel="noopener noreferrer"
          className={footerIconLinkClassName}
          aria-label="LinkedIn profile"
        >
          <LinkedInIcon className="h-4 w-4" />
        </a>
      </div>
    </div>
  );
}

function FooterLinkList({ links }: { links: Array<{ href: string; label: string }> }) {
  return (
    <ul className="mt-5 space-y-3">
      {links.map((link) => (
        <li key={link.href}>
          <Link
            href={link.href}
            className="text-sm text-white/65 transition-colors hover:text-gold-light"
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export async function Footer() {
  const settings = await getSocialLinksSettings();
  const whatsappHref = buildWhatsAppHref(settings.whatsappNumber, settings.whatsappDefaultMessage);
  const whatsappDisplay = formatWhatsAppForDisplay(settings.whatsappNumber);
  const socialLinks = getConfiguredSocialNetworkLinks(settings);

  return (
    <footer className="relative mt-auto overflow-hidden bg-[#073d2d] text-white/75">
      <div className="pattern-islamic pointer-events-none absolute inset-0 opacity-[0.06]" aria-hidden />
      <div
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-bright/80 to-transparent"
        aria-hidden
      />

      <div className="page-shell relative py-14 sm:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.75fr_0.85fr_1.15fr] lg:gap-12">
          <div>
            <div className="inline-flex rounded-xl bg-white p-2 shadow-sm">
              <SiteLogo href="/" className="h-12 sm:h-14" />
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/65">
              {BRAND_CONFIG.footer.description}
            </p>
            <p className="mt-4 text-xs font-medium uppercase tracking-[0.14em] text-gold-light/80">
              {BRAND_CONFIG.footer.text}
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-gold-light">
              Explore
            </h2>
            <FooterLinkList links={exploreLinks} />
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-gold-light">
              Resources
            </h2>
            <FooterLinkList links={resourceLinks} />
          </div>

          <div id="contact">
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-gold-light">
              Contact
            </h2>
            <ul className="mt-5 space-y-4 text-sm">
              <li>
                <Link
                  href="/contact"
                  className="inline-flex min-h-11 items-center rounded-full border border-gold-light/50 px-5 font-semibold text-gold-light transition-colors hover:bg-gold-light hover:text-[#073d2d]"
                >
                  Send us a message
                </Link>
              </li>
              {settings.contactEmail ? (
                <li>
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="inline-flex items-center gap-3 text-white/65 transition-colors hover:text-gold-light"
                    aria-label={`Email ${settings.contactEmail}`}
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-gold-light">
                      <EmailIcon className="h-4 w-4" />
                    </span>
                    <span className="break-all">{settings.contactEmail}</span>
                  </a>
                </li>
              ) : null}
              {settings.whatsappNumber ? (
                <li>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-3 text-white/65 transition-colors hover:text-gold-light"
                    aria-label={`WhatsApp ${whatsappDisplay}`}
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-gold-light">
                      <WhatsAppIcon className="h-4 w-4" />
                    </span>
                    <span>{whatsappDisplay}</span>
                  </a>
                </li>
              ) : null}
            </ul>

            {socialLinks.length > 0 ? (
              <div className="mt-6 flex flex-wrap gap-2">
                {socialLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 px-3 text-xs font-medium text-white/70 transition-colors hover:border-gold-light hover:text-gold-light"
                  >
                    {link.label === "Facebook" ? <FacebookIcon className="h-3.5 w-3.5" /> : null}
                    {link.label === "Instagram" ? <InstagramIcon className="h-3.5 w-3.5" /> : null}
                    {link.label === "YouTube" ? <YouTubeIcon className="h-3.5 w-3.5" /> : null}
                    {link.label}
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="relative border-t border-white/10 bg-[#042a1f]">
        <div className="page-shell py-8">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-xs text-white/55">{BRAND_CONFIG.footer.copyrightText}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-white/65">
                <Link href="/terms-and-conditions" className="font-medium transition-colors hover:text-gold-light">
                  Terms &amp; Conditions
                </Link>
                <span className="opacity-40" aria-hidden>
                  •
                </span>
                <Link href="/privacy-policy" className="font-medium transition-colors hover:text-gold-light">
                  Privacy Policy
                </Link>
                {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ? (
                  <>
                    <span className="opacity-40" aria-hidden>
                      •
                    </span>
                    <CookieSettingsButton className="font-medium transition-colors hover:text-gold-light" />
                  </>
                ) : null}
              </div>
            </div>

            {shouldShowDeveloperCredits() ? (
              <div className="grid gap-8 text-xs sm:grid-cols-2 sm:gap-12">
                <FooterCreditBlock
                  title={CREDITS_CONFIG.developer.role}
                  name={CREDITS_CONFIG.developer.name}
                  email={CREDITS_CONFIG.developer.email}
                  emailHref={`mailto:${CREDITS_CONFIG.developer.email}`}
                  whatsappHref={developerWhatsAppHref}
                  whatsappLabel={developerWhatsAppDisplay}
                  linkedInHref={CREDITS_CONFIG.developer.linkedIn}
                />
                <FooterCreditBlock
                  title={CREDITS_CONFIG.supporter.role}
                  name={CREDITS_CONFIG.supporter.name}
                  email={CREDITS_CONFIG.supporter.email}
                  emailHref={`mailto:${CREDITS_CONFIG.supporter.email}`}
                  whatsappHref={supporterWhatsAppHref}
                  whatsappLabel={supporterWhatsAppDisplay}
                  linkedInHref={CREDITS_CONFIG.supporter.linkedIn}
                />
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </footer>
  );
}