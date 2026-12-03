// Single source for brand name, links and legal text.
// The brand spelling is still an open decision: change BRAND here and every page follows.
export const BRAND = "Access-X";

export const TAGLINE = ["Access.", "Connect.", "Transact."] as const;

export const DESCRIPTION =
  "Relationship Capital Management and arranged meetings, within your network and across a network of networks.";

// Parent brand. Visionary formed Access-X and provides optional high-touch enablement.
// Call it a consultancy or enablement partner, never "advisory" on its own.
export const PARENT = { name: "Visionary", url: "https://visionary.is" };

// Visionary page linked from the optional-consultancy note (RCM enablement).
export const PARENT_PAGES = {
  rcm: "https://visionary.is/rcm.html",
};

export const NAV = [
  { href: "/how-it-works", label: "How It Works" },
  { href: "/the-network", label: "The Network" },
  { href: "https://trustgraph.access-x.com", label: "Trust Graph" }, // standalone site (trust-graph-site/)
  { href: "/attribution-compliance", label: "Attribution & Compliance" },
  { href: "/about", label: "About" },
];

// Placeholders until the open decisions are made. "#" renders as a pending link.
export const LINKS = {
  linkedin: "#",
  contactEmail: "", // e.g. hello@access-x.com, not yet confirmed
  survey: "#", // brief mentions an existing survey; destination not yet approved for this site
  booking: "#", // calendar booking for discovery calls
  formEndpoint: "https://formspree.io/f/xyeeejeo", // Formspree; swap for the CRM once chosen
};

// Draft from the brief. Replace only with counsel-approved wording.
export const DISCLAIMER = `${BRAND} is a relationship capital management platform and membership network. ${BRAND} is not a registered broker-dealer or investment adviser and does not offer, sell or recommend securities. Any securities transactions are conducted solely through properly licensed third parties. Nothing on this site is an offer to sell or a solicitation of an offer to buy any security.`;
