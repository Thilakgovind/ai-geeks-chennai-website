import { siteConfig } from "@/site.config";

export type Cta = { available: true; href: string; label: string; external: boolean };

export function ticketCta(): Cta {
  return {
    available: true,
    href: siteConfig.ticketing.href,
    label: siteConfig.ticketing.availableLabel,
    external: false,
  };
}

export function speakerCta(): Cta {
  const href = siteConfig.cfp.formUrl;
  return {
    available: true,
    href,
    label: "Submit a talk",
    external: href.startsWith("http"),
  };
}

export function volunteerCta(): Cta {
  const href = siteConfig.volunteer.formUrl;
  return {
    available: true,
    href,
    label: "Projects",
    external: href.startsWith("http"),
  };
}
