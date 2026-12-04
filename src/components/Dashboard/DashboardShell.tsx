"use client";

import Link from "next/link";
import { useState } from "react";
import { logoutAction } from "@/app/dashboard/actions";
import { dashboardContent } from "@/content/dashboard";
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

const EXAMPLE_QUESTIONS = [
  dashboardContent.exampleOne,
  dashboardContent.exampleTwo,
  dashboardContent.exampleThree,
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

function EmptyChatState() {
  return (
    <section className={styles.emptyState}>
      <h1 className={styles.heading}>{dashboardContent.emptyHeading}</h1>
      <p className={styles.subtitle}>{dashboardContent.emptySubtitle}</p>
      <h2 className={styles.examplesTitle}>
        {dashboardContent.examplesHeading}
      </h2>
      <ul className={styles.exampleList}>
        {EXAMPLE_QUESTIONS.map((question) => (
          <li key={question} className={styles.exampleItem}>
            {question}
          </li>
        ))}
      </ul>
    </section>
  );
}

function ChatComposerShell() {
  return (
    <form
      className={styles.composer}
      aria-label={dashboardContent.composerFormAria}
      onSubmit={(e) => e.preventDefault()}
    >
      <label htmlFor="dashboard-prompt" className={styles.composerLabel}>
        {dashboardContent.composerLabel}
      </label>
      <div className={styles.composerRow}>
        <input
          id="dashboard-prompt"
          type="text"
          className={styles.composerInput}
          disabled
        />
        <button type="submit" className={styles.sendBtn} disabled>
          {dashboardContent.sendButton}
        </button>
      </div>
      <p className={styles.composerNote}>{dashboardContent.composerNote}</p>
    </form>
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
        <EmptyChatState />
        <ChatComposerShell />
      </main>
    </div>
  );
}
