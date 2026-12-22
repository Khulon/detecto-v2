import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { PlayButton } from "@/components/site/PlayButton";
import { SiteFooter } from "@/components/site/SiteFooter";
import styles from "./landing.module.css";

export const metadata: Metadata = {
  title: "Detecto – Daily Mystery Puzzle Game",
  alternates: { canonical: "/landing" },
};

const FEATURES = [
  ["🔍", "Daily Mysteries", "Fresh puzzles every day to keep your mind sharp and engaged"],
  ["🧩", "Strategic Thinking", "Develop critical thinking skills through clever question formulation"],
  ["🎯", "Key Points System", "Discover essential clues to unlock the complete mystery solution"],
  ["🤝", "Share & Compete", "Compare your detective skills with friends and the community"],
];

export default function LandingPage() {
  return (
    <div className={styles.page}>
      <nav className={styles.nav} aria-label="Main">
        <Link href="/about">About</Link>
        <Link href="/how-to-play">How to Play</Link>
        <Link href="/blog">Blog</Link>
      </nav>

      <section className={styles.hero}>
        <div className={styles.iconRow}>
          <div className={styles.mascot}>
            <Image src="/mascot.webp" alt="Detecto's octopus detective" width={120} height={120} priority />
            <Link href="/blog" className={styles.bubble}>
              <span className={styles.bubbleTitle}>Check out our blog here!👆</span>
              <span className={styles.bubbleSub}>See latest updates &amp; tips</span>
            </Link>
          </div>
        </div>

        <h1 className={styles.title}>DETECTO</h1>
        <p className={styles.description}>
          Ask yes-or-no questions to uncover the mystery.
          <br />
          Find all key points and solve the puzzle!
        </p>

        <div className={styles.notes}>
          <h2 className={styles.notesTitle}>Important Notes</h2>
          <p className={styles.note}>
            <span className={styles.noteIcon}>🤖</span>
            <span>
              Detecto is an AI-powered mystery game. While we strive for accuracy, the AI can occasionally make mistakes or
              provide unexpected responses.
            </span>
          </p>
          <p className={styles.note}>
            <span className={styles.noteIcon}>💬</span>
            <span>Your feedback helps us improve! Feel free to share your thoughts and suggestions with us.</span>
          </p>
        </div>

        <div className={styles.buttons}>
          <PlayButton className={`press ${styles.play}`}>PLAY</PlayButton>
          <a
            className={`press ${styles.instagram}`}
            href="https://www.instagram.com/detecto_game/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Detecto on Instagram"
          >
            <Icon name="instagram-line" size={28} color="#ffffff" />
          </a>
        </div>
      </section>

      <section className={styles.seo}>
        <div className={styles.seoInner}>
          <h2 className={styles.seoTitle}>Master the Art of Deduction</h2>
          <p className={styles.seoText}>
            Detecto is a daily mystery puzzle game that challenges your detective skills and logical thinking. Each day
            brings a new mystery scenario where you must ask strategic yes-or-no questions to uncover hidden clues and solve
            complex puzzles.
          </p>
          <div className={styles.features}>
            {FEATURES.map(([icon, title, text]) => (
              <div key={title} className={styles.feature}>
                <span className={styles.featureIcon}>{icon}</span>
                <h3 className={styles.featureTitle}>{title}</h3>
                <p className={styles.featureText}>{text}</p>
              </div>
            ))}
          </div>
          <h2 className={styles.seoSubtitle}>How to Play Detecto</h2>
          <p className={styles.seoText}>
            Playing Detecto is simple but requires sharp thinking. Start by reading the mystery scenario, then ask
            yes-or-no questions to gather information. The AI detective responds to your queries, helping you piece
            together the puzzle. Your goal is to identify all key points - the crucial elements that solve the mystery. The
            fewer questions you need, the better your detective score!
          </p>
          <h2 className={styles.seoSubtitle}>Why Play Mystery Puzzle Games?</h2>
          <p className={styles.seoText}>
            Mystery puzzle games like Detecto offer more than just entertainment. They help improve logical reasoning,
            enhance problem-solving abilities, and provide a daily mental workout. Whether you&apos;re a fan of detective
            stories, escape rooms, or brain teasers, Detecto offers a unique blend of storytelling and strategic gameplay
            that keeps you coming back every day.
          </p>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
