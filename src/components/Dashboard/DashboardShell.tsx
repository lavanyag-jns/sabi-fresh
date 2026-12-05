"use client";

import Link from "next/link";
import { useState } from "react";
import { logoutAction } from "@/app/dashboard/actions";
import { dashboardContent } from "@/content/dashboard";
import { DashboardChat } from "./DashboardChat";
import styles from "./DashboardShell.module.css";

const NAV_ITEMS = [
  { href: "/dashboard", label: dashboardContent.navNewChat, active: true },
  { href: "/not-built-yet", label: dashboardContent.navHistory, active: false },
  {
    href: "/not-built-yet",
    label: dashboardContent.navStudyMode,
    active: false,
  },
  {
    href: "/not-built-yet",
    label: dashboardContent.navSettings,
    active: false,
  },
];

function Sidebar({ isOpen }: { isOpen: boolean }) {
  const sidebarClass = isOpen
    ? `${styles.sidebar} ${styles.sidebarOpen}`
    : styles.sidebar;
  return (
    <aside id="dashboard-sidebar" className={sidebarClass}>
      <Link
        href="/"
        className={`${styles.brandLink} ${styles.desktopBrand}`}
        aria-label={dashboardContent.backHomeAria}
      >
        {dashboardContent.brandLogo}
      </Link>
      <nav aria-label={dashboardContent.sidebarAria}>
        <ul className={styles.navList}>
          {NAV_ITEMS.map((item) => (
            <li key={item.label}>
              <Link
                href={item.href}
                className={
                  item.active
                    ? `${styles.navLink} ${styles.navLinkActive}`
                    : styles.navLink
                }
                aria-current={item.active ? "page" : undefined}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <form action={logoutAction} className={styles.logoutForm}>
        <button type="submit" className={styles.logoutBtn}>
          {dashboardContent.logoutButton}
        </button>
      </form>
    </aside>
  );
}

export function DashboardShell() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className={styles.shell}>
      <header className={styles.mobileBar}>
        <Link
          href="/"
          className={styles.brandLink}
          aria-label={dashboardContent.backHomeAria}
        >
          {dashboardContent.brandLogo}
        </Link>
        <button
          type="button"
          className={styles.menuBtn}
          aria-expanded={menuOpen}
          aria-controls="dashboard-sidebar"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen
            ? dashboardContent.menuCloseLabel
            : dashboardContent.menuOpenLabel}
        </button>
      </header>
      <Sidebar isOpen={menuOpen} />
      <main className={styles.main}>
        <DashboardChat />
      </main>
    </div>
  );
}
