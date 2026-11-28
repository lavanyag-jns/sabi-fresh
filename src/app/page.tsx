import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header/Header";
import { homeContent } from "@/content/home";
import { metaContent } from "@/content/meta";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: metaContent.homeTitle,
};

export default function HomePage() {
  return (
    <>
      <Header />
      <main className={styles.hero}>
        <div className={styles.heroContent}>
          <h1 className={styles.headline}>{homeContent.headline}</h1>
          <p className={styles.subheadline}>{homeContent.subheadline}</p>
          <div className={styles.ctaGroup}>
            <Link href="/signup" className={styles.primaryBtn}>
              {homeContent.primaryCta}
            </Link>
            <Link href="/login" className={styles.secondaryBtn}>
              {homeContent.secondaryCta}
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
