export type NavItem = { label: string; href: string };

/** Menu buttons shown in the header on every page, in order. */
export const navItems: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects/" },
  { label: "Photography", href: "/photography/" },
  { label: "Contact", href: "/contact/" },
];
