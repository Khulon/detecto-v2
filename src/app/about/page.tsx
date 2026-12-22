import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import styles from "./about.module.css";

export const metadata: Metadata = {
  title: "About Detecto - Daily Mystery Game",
  alternates: { canonical: "/about" },
};

const BENEFITS = [
  ["Train Your Brain:", "Develop lateral thinking skills and creative problem-solving abilities"],
  ["Daily Challenge:", "Fresh mysteries every day keep the game engaging and unpredictable"],
  ["No Time Pressure:", "Solve at your own pace—mysteries are available to play anytime"],
  ["Accessible Archives:", "Missed a day? Navigate through past puzzles and play any mystery you want"],
  [
    "AI-Powered Gameplay:",
    "Our intelligent system understands natural language questions and rewards genuine understanding",
  ],
] as const;

const FEATURES = [
  [
    "🧩",
    "Daily Mysteries",
    "Every day brings a new mystery rated from 1-5 stars in difficulty. From bizarre scenarios to clever riddles, each puzzle is designed to make you think laterally.",
  ],
  [
    "💬",
    "Ask Questions",
    "Type any yes/no question to investigate the mystery. Our AI analyzes your question and reveals story fragments when you demonstrate understanding of key plot points.",
  ],
  [
    "🎯",
    "Unlock Points",
    "Each mystery contains regular points and golden keypoints. Uncover all keypoints to solve the mystery and complete your daily challenge.",
  ],
  [
    "🌡️",
    "Closeness Score",
    "Every question receives a closeness score from 1-10, showing how on-track your investigation is. High scores mean you're getting warmer!",
  ],
] as const;

const TEAM = [
  [
    "🎮",
    "Game Design & Development",
    "Our team brings years of experience in puzzle game mechanics, lateral thinking challenges, and AI-powered gameplay systems. We've spent countless hours studying what makes mystery puzzles engaging, from classic situation puzzles to modern interactive narratives.",
  ],
  [
    "✍️",
    "Mystery Curation & Writing",
    "Every mystery in Detecto is carefully researched, adapted, and refined to ensure it's fair, engaging, and satisfying to solve. We draw from classic puzzle collections, folklore, and original scenarios to create diverse challenges.",
  ],
] as const;

const SOURCES = [
  [
    "https://www.rd.com/article/lateral-thinking-puzzles/",
    "Reader's Digest - Lateral Thinking Puzzles",
    "www.rd.com/article/lateral-thinking-puzzles/",
  ],
  [
    "https://www.kith.org/jed/situation-puzzles/jeds-list-of-situation-puzzles/",
    "Jed Hartman's Situation Puzzles",
    "www.kith.org/jed/situation-puzzles/",
  ],
] as const;

function Card({ emoji, title, text, variant }: { emoji: string; title: string; text: string; variant: "team" | "feature" }) {
  return (
    <div className={styles.card}>
      <div className={variant === "team" ? styles.teamIcon : styles.featureIcon} aria-hidden="true">
        {emoji}
      </div>
      <div className={styles.cardBody}>
        <h3 className={variant === "team" ? styles.teamRole : styles.featureTitle}>{title}</h3>
        <p className={styles.cardText}>{text}</p>
      </div>
    </div>
  );
}

export default function AboutPage() {
  return (
    <main className={styles.page}>
      <div className={styles.content}>
        <header className={styles.header}>
          <Link href="/" className={styles.back} aria-label="Back to the game">
            <Icon name="arrow-left-line" color="#94a3b8" size={24} />
          </Link>
          <h1 className={styles.mainTitle}>About Detecto</h1>
          <span className={styles.spacer} />
        </header>

        <section className={styles.hero}>
          <div className={styles.heroIcon}>
            <Image src="/favicon.png" alt="" width={64} height={64} />
          </div>
          <h2 className={styles.heroTitle}>The Daily Mystery Game</h2>
          <p className={styles.heroSubtitle}>Unravel intricate puzzles through strategic yes/no questions</p>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>What is Detecto?</h2>
          <p className={styles.paragraph}>
            Detecto is a daily puzzle game where you uncover hidden mysteries by asking the right questions. We
            created it for people who love solving lateral-style puzzles, chasing twists and feeling that
            &quot;aha!&quot; moment.
          </p>
          <p className={styles.paragraph}>
            Every mystery is carefully curated and crafted. And if you ever scream &quot;OH COME ON&quot; at a
            reveal, don&apos;t worry, that means it&apos;s working. 😉
          </p>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Our Story</h2>
          <p className={styles.paragraph}>
            Hi there! We are Dopamint, a tiny team of two behind the mystery game Detecto. As big fans of puzzle
            games like Contexto and Wordle, we wondered if we could build a game that could captivate a global
            audience as well!
          </p>
          <p className={styles.paragraph}>
            That idea brought us back to a game we used to play with friends: someone shared the beginning of a
            mystery, and everyone else asked yes or no questions to uncover the truth. With the rise of LLMs, we
            realized that we could bring that same joy to everyone. And that&apos;s how Detecto was born.
          </p>
          <p className={styles.paragraph}>
            Detecto took shape as an MVP on <b>October 7, 2025.</b> After a successful alpha, we spent weeks
            refining the experience and opened a closed beta from <b>November 1-9, 2025</b>, inviting over 200
            friends to try it. Their feedback was invaluable and helped shape Detecto into what it is today.
          </p>
          <p className={styles.paragraph}>
            On <b>December 9, 2025</b>, Detecto officially launched, bringing daily mysteries to puzzle lovers around
            the world.
          </p>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Meet the Team</h2>
          <p className={styles.paragraph}>
            Dopamint is a two-person indie game studio passionate about creating engaging puzzle experiences that
            challenge the mind and spark joy.
          </p>
          {TEAM.map(([emoji, title, text]) => (
            <Card key={title} emoji={emoji} title={title} text={text} variant="team" />
          ))}
          <p className={styles.paragraph}>
            We&apos;re committed to building a sustainable game that respects your time and intelligence. Detecto is
            free to play with no paywalls, no energy systems, and no pressure—just pure puzzle-solving joy.
          </p>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Why Play Detecto?</h2>
          <ul className={styles.benefits}>
            {BENEFITS.map(([label, text]) => (
              <li key={label}>
                <b>{label}</b> {text}
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>How It Works</h2>
          {FEATURES.map(([emoji, title, text]) => (
            <Card key={title} emoji={emoji} title={title} text={text} variant="feature" />
          ))}
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Example Mystery</h2>
          <div className={styles.example}>
            <p className={styles.exampleLabel}>The Scenario:</p>
            <p className={styles.exampleText}>
              Just after sunrise, an employee rushes upstairs and tells his boss, &quot;Don&apos;t take your flight
              today! I had a dream last night that your plane will crash.&quot; The boss fires him immediately. Why?
            </p>
            <hr className={styles.divider} />
            <p className={styles.exampleLabel}>The Solution:</p>
            <p className={styles.exampleText}>
              He&apos;s the night security guard. By saying he &quot;had a dream last night,&quot; he admits he slept
              during his shift, so the boss fires him for sleeping on duty.
            </p>
            <div className={styles.exampleNote}>
              <Icon name="lightbulb-line" color="#fbbf24" size={16} />
              <span>This mystery would be broken into multiple story fragments for you to discover!</span>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Puzzle Sources &amp; Inspiration</h2>
          <p className={styles.paragraph}>
            Many of our mysteries are inspired by or adapted from classic lateral thinking puzzles found in puzzle
            communities and collections. We&apos;re grateful to these sources:
          </p>
          {SOURCES.map(([href, title, label]) => (
            <a key={href} href={href} target="_blank" rel="noopener noreferrer" className={styles.linkCard}>
              <Icon name="external-link-line" color="#60a5fa" size={20} />
              <span className={styles.linkBody}>
                <span className={styles.linkTitle}>{title}</span>
                <span className={styles.linkUrl}>{label}</span>
              </span>
            </a>
          ))}
        </section>

        <section className={styles.love}>
          <div className={styles.heart} aria-hidden="true">
            ❤️
          </div>
          <p className={styles.loveText}>
            Made with love by the <b className={styles.teamName}>dopamint</b> team
          </p>
          <p className={styles.loveSub}>Crafting daily mysteries for curious minds</p>
        </section>

        <Link href="/" className={`press ${styles.cta}`}>
          Start Solving Mysteries
          <Icon name="arrow-right-line" color="#ffffff" size={20} />
        </Link>
      </div>
    </main>
  );
}
