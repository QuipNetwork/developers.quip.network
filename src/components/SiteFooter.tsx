import clsx from "clsx";
import { QuipLogo } from "@/components/QuipLogo";

type QuipSite = "app" | "docs";

interface FooterLink {
  label: string;
  href: string;
  outbound?: boolean;
  site?: QuipSite;
}

const SITE_LINKS: FooterLink[] = [
  { label: "quip.network", href: "https://quip.network", outbound: true },
  {
    label: "App",
    href: "https://app.quip.network",
    outbound: true,
    site: "app",
  },
  {
    label: "Docs",
    href: "https://developers.quip.network",
    outbound: true,
    site: "docs",
  },
  { label: "GitHub", href: "https://github.com/quipnetwork" },
  { label: "Discord", href: "https://discord.gg/quipnetwork" },
  { label: "X (Twitter)", href: "https://x.com/quipnetwork" },
];

const LEGAL_LINKS: FooterLink[] = [
  { label: "Terms & Privacy", href: "https://quip.network/legal/" },
];

const LIST_CLASS =
  "m-0 flex list-none flex-wrap items-center gap-x-6 gap-y-2 p-0";

function FooterLinkItem({
  href,
  label,
  outbound,
  legal,
}: FooterLink & { legal?: boolean }) {
  const external = href.startsWith("https://")
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};
  return (
    <li>
      <a
        href={href}
        className={clsx(
          "flex cursor-pointer items-center whitespace-nowrap text-[#fafafa] no-underline transition-opacity duration-150 ease-[cubic-bezier(0.4,0,0.2,1)] hover:text-[#fafafa] hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff6467] max-md:min-h-11 max-md:min-w-11",
          legal && "opacity-50 focus-visible:opacity-100",
        )}
        {...external}
      >
        {outbound ? (
          <span>
            {label}
            <span aria-hidden="true"> ↗</span>
          </span>
        ) : (
          label
        )}
      </a>
    </li>
  );
}

export function SiteFooter({ currentSite }: { currentSite?: QuipSite }) {
  const siteLinks = SITE_LINKS.filter(
    (link) => !currentSite || link.site !== currentSite,
  );
  return (
    <footer className="flex flex-col gap-4 bg-[#18181b] dark:border-t dark:border-solid dark:border-[#27272a] dark:bg-fd-background px-[clamp(20px,5.44601vw-0.422535px,78px)] py-[clamp(40px,37.1831px+0.751174vw,48px)] text-left [font-family:'ABC_Favorit',system-ui,sans-serif] text-[14px] leading-[1.35] font-normal tracking-normal text-[#fafafa] antialiased [font-feature-settings:'case']">
      <nav aria-label="Quip Network">
        <ul role="list" className={LIST_CLASS}>
          {siteLinks.map((link) => (
            <FooterLinkItem key={link.href} {...link} />
          ))}
        </ul>
      </nav>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-solid border-[#3f3f46] pt-4 max-md:flex-col max-md:items-start">
        <div className="flex min-w-0 items-center gap-3 max-md:flex-col max-md:items-start">
          <QuipLogo className="text-[#fafafa]" />
          <p className="m-0 text-pretty opacity-50">
            © 2026 Quantum Unit Interlock Protocol. All rights reserved.
          </p>
        </div>
        <ul role="list" className={LIST_CLASS}>
          {LEGAL_LINKS.map((link) => (
            <FooterLinkItem key={link.href} {...link} legal />
          ))}
        </ul>
      </div>
    </footer>
  );
}
