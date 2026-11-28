import type { Metadata } from "next";
import { Header } from "@/components/Header/Header";
import { marketingContent } from "@/content/marketing";
import styles from "../marketing.module.css";

export const metadata: Metadata = {
  title: marketingContent.faq.title,
};

export default function FaqPage() {
  return (
    <>
      <Header />
      <main className={styles.container}>
        <div className={styles.content}>
          <h1 className={styles.heading}>{marketingContent.faq.heading}</h1>
          <p className={styles.description}>
            {marketingContent.faq.description}
          </p>
          <div className={styles.placeholderCard}>
            <p className={styles.cardNote}>{marketingContent.faq.note}</p>
          </div>
        </div>
      </main>
    </>
  );
}
