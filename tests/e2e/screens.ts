export interface ScreenEntry {
  sId: string;
  name: string;
  route: string;
}

export const screens: ScreenEntry[] = [
  { sId: "S1", name: "Landing page", route: "/" },
  { sId: "S2", name: "Login", route: "/login" },
  { sId: "S2", name: "Sign-up", route: "/signup" },
  { sId: "S4", name: "Chat / Dashboard", route: "/dashboard" },
  { sId: "no PRD screen", name: "Not built yet", route: "/not-built-yet" },
  { sId: "no PRD screen", name: "Pricing", route: "/pricing" },
  { sId: "no PRD screen", name: "Testimonials", route: "/testimonials" },
  { sId: "no PRD screen", name: "About", route: "/about" },
  { sId: "no PRD screen", name: "FAQ", route: "/faq" },
];
