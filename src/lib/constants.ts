export const APP_NAME = "WorksDelight";

export const NAV_ITEMS = [
  { label: "Home", href: "/home", icon: "home" },
  { label: "Attendance", href: "/attendance", icon: "clock" },
  { label: "Leaves", href: "/leaves", icon: "calendar" },
  { label: "People", href: "/people", icon: "users", adminOnly: true },
  { label: "Admin", href: "/admin", icon: "shield", adminOnly: true },
];

export const PUBLIC_ROUTES = ["/", "/login", "/signup"];
export const PROTECTED_ROUTES = ["/home", "/attendance", "/dashboard", "/admin", "/leaves", "/people", "/profile"];
