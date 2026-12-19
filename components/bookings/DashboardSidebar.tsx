
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menuGroups = [
  {
    title: "OVERVIEW",
    items: [
      { icon: "⌂", label: "Home", href: "/dashboard" },
      { icon: "▦", label: "Bookings", href: "/dashboard/bookings" },
      { icon: "◉", label: "Messages", href: "/dashboard/messages" },
      { icon: "▥", label: "Analytics", href: "/dashboard/analytics" },
    ],
  },
  {
    title: "MAIN",
    items: [
      { icon: "♧", label: "Brands & Work", href: "#" },
      { icon: "ϟ", label: "DM Automation", href: "#" },
      { icon: "▧", label: "Scheduling Posts", href: "#" },
    ],
  },
  {
    title: "MORE",
    items: [
      { icon: "▱", label: "Wallet & Earnings", href: "#" },
      { icon: "◫", label: "Learn & Earn", href: "#" },
    ],
  },
];

export default function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="booking-sidebar">
      <div className="sidebar-brand">
        <span className="brand-icon">C</span>
        <strong>Creators.app</strong>
      </div>

      <div className="website-section">
        <span className="sidebar-caption">YOUR WEBSITE</span>

        <button className="website-card">
          <span className="avatar-small">AK</span>
          <span>creators.app/aanya</span>
          <span className="website-arrow">›</span>
        </button>
      </div>

      <nav className="sidebar-navigation">
        {menuGroups.map((group) => (
          <div className="menu-group" key={group.title}>
            <p className="menu-heading">{group.title}</p>

            {group.items.map((item) => {
              const isActive =
                item.href === "/dashboard"
                  ? pathname === "/dashboard"
                  : item.href !== "#" &&
                    (pathname === item.href ||
                      pathname.startsWith(item.href + "/"));

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`sidebar-link ${
                    isActive ? "active" : ""
                  }`}
                  aria-current={isActive ? "page" : undefined}
                  onClick={(event) => {
                    if (item.href === "#") {
                      event.preventDefault();
                    }
                  }}
                >
                  <span className="menu-icon">{item.icon}</span>
                  <span>{item.label}</span>

                  {item.label === "Brands & Work" && (
                    <span className="notification">3</span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <button className="sidebar-user">
        <span className="avatar-small">KD</span>

        <span className="user-details">
          <strong>Karina Dang</strong>
          <small>karinad...design@gmail.com</small>
        </span>

        <span>⌃</span>
      </button>
    </aside>
  );
}
