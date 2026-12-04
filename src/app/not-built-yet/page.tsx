import type { Metadata } from "next";
import Link from "next/link";
import { dashboardContent } from "@/content/dashboard";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: dashboardContent.notBuiltMetaTitle,
};

export default function NotBuiltYetPage() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <section className={styles.card}>
          <h1 className={styles.heading}>{dashboardContent.notBuiltHeading}</h1>
          <p className={styles.body}>{dashboardContent.notBuiltBody}</p>
          <Link href="/dashboard" className={styles.backLink}>
            {dashboardContent.backToDashboard}
          </Link>
        </section>
      </main>
    </div>
  );
}
