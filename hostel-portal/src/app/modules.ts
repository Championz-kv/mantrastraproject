// Navigation metadata only. Supabase policies enforce all data access.
export const modules = [
  {
    key: "gate",
    title: "Gate overview",
    aliases: ["/scan/:stamp"],
    route: "/",
    label: "Gate overview",
    icon: "gate",
    roles: ["warden", "chief_warden"],
    homeCards: ["scan", "daily", "recent"],
  },
  {
    key: "register",
    title: "Gate register",
    aliases: [],
    route: "/register",
    label: "Register",
    icon: "register",
    roles: ["warden", "chief_warden"],
    homeCards: ["recent"],
  },
] as const;
