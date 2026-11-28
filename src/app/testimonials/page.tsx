import type { Metadata } from "next";
import { Header } from "@/components/Header/Header";
import { marketingContent } from "@/content/marketing";
import styles from "../marketing.module.css";

export const metadata: Metadata = {
  title: marketingContent.testimonials.title,
};

export default function TestimonialsPage() {
  return (
    <>
      <Header />
      <main className={styles.container}>
        <div className={styles.content}>
          <h1 className={styles.heading}>
            {marketingContent.testimonials.heading}
          </h1>
          <p className={styles.description}>
            {marketingContent.testimonials.description}
          </p>
          <div className={styles.placeholderCard}>
            <p className={styles.cardNote}>
              {marketingContent.testimonials.note}
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
