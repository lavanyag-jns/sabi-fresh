"use client";

import { footerContent } from "@/content/footer";
import styles from "./Footer.module.css";

export type FooterView = "privacy" | "terms" | "refund";

interface FooterProps {
  activeView?: string;
  onSelectView?: (view: FooterView) => void;
}

const footerItems: Array<{ id: FooterView; label: string }> = [
  { id: "privacy", label: footerContent.privacy },
  { id: "terms", label: footerContent.terms },
  { id: "refund", label: footerContent.refund },
];

export function Footer({ activeView, onSelectView }: FooterProps = {}) {
  return (
    <footer className={styles.footer}>
      <p className={styles.copyright}>{footerContent.copyright}</p>
      <nav className={styles.nav} aria-label={footerContent.navAria}>
        {footerItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={
              activeView === item.id
                ? `${styles.linkBtn} ${styles.linkBtnActive}`
                : styles.linkBtn
            }
            onClick={() => onSelectView?.(item.id)}
            aria-current={activeView === item.id ? "page" : undefined}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </footer>
  );
}
