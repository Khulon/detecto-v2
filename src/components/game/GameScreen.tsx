"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AdBreakModal } from "@/components/modals/AdBreakModal";
import { CreditsModal } from "@/components/modals/CreditsModal";
import { HowToPlayModal } from "@/components/modals/HowToPlayModal";
import { StatisticsModal } from "@/components/modals/StatisticsModal";
import { PromptModal } from "@/components/ui/Modal";
import { hasStartedSession, isFirstTimeUser, markUserAsPlayed } from "@/lib/client/storage";
import { useBrowserValue } from "@/lib/client/hooks";
import { preloadTurnstile } from "@/lib/client/turnstile";
import { nextClueCard, revealableCard, shouldOfferMoreQuestions } from "@/lib/game/rules";
import { Footer } from "./Footer";
import { Header, type HeaderHandle } from "./Header";
import { HowToPlayCard } from "./HowToPlayCard";
import { OnboardingProvider, OnboardingTip, useOnboarding } from "./Onboarding";
import { launchParticles } from "./particles";
import { PointsSection } from "./PointsSection";
import { PuzzleProvider, usePuzzles } from "./PuzzleProvider";
import { PuzzleRating } from "./PuzzleRating";
import { QuestionInput } from "./QuestionInput";
import { QuestionList } from "./QuestionList";
import { CompletionBanner, ResultModal } from "./Results";
import { ScenarioBox } from "./ScenarioBox";
import { TopNav } from "./TopNav";
import { useGame } from "./useGame";
import styles from "./GameScreen.module.css";

/** Entry point for "/": sends first-time visitors in a session to the landing page. */
export function GameScreen() {
  const router = useRouter();
  const allowed = useBrowserValue(hasStartedSession, false);
  const hydrated = useBrowserValue(() => true, false);
  useEffect(() => {
    if (hydrated && !allowed) router.replace("/landing");
  }, [hydrated, allowed, router]);
  if (!allowed) return <div className={styles.page} />;
  return (
    <PuzzleProvider>
      <OnboardingProvider>
        <Game />
      </OnboardingProvider>
    </PuzzleProvider>
  );
}

type Dialog = null | "stats" | "howto" | "credits" | "giveup" | "giveup-last" | "more" | "reveal";

function Game() {
  const { puzzle, date, loadError, showNewPuzzlePrompt, acceptNewPuzzle, dismissNewPuzzle } = usePuzzles();
  const { state, keypoints, cardCount, ask, finish, unlockHint, reveal } = useGame(puzzle);
  const onboarding = useOnboarding();
  const [dialog, setDialog] = useState<Dialog>(null);
  const [resultFor, setResultFor] = useState<string | null>(null);
  const resultOpen = resultFor !== null && resultFor === date;
  const [pendingReveal, setPendingReveal] = useState<number | null>(null);
  const headerRef = useRef<HeaderHandle>(null);
  const clueBarRef = useRef<HTMLDivElement>(null);
  const newestDialRef = useRef<HTMLButtonElement>(null);
  const prevStatus = useRef<{ id: string; status: string } | null>(null);

  const isGameOver = state.gameStatus !== "playing";
  const ready = state.loaded && !!puzzle && state.puzzleId === puzzle.date;

  useEffect(() => {
    preloadTurnstile();
    if (isFirstTimeUser()) {
      onboarding.start();
      markUserAsPlayed();
    }
    // Runs once on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Show the result pop-up only when a game ends now, not when reopening a finished one.
  useEffect(() => {
    if (!ready) return;
    const prev = prevStatus.current;
    prevStatus.current = { id: state.puzzleId, status: state.gameStatus };
    if (prev && prev.id === state.puzzleId && prev.status === "playing" && isGameOver) {
      const id = requestAnimationFrame(() => setResultFor(state.puzzleId));
      return () => cancelAnimationFrame(id);
    }
  }, [ready, state.puzzleId, state.gameStatus, isGameOver]);

  const onAsk = useCallback(
    async (question: string) => {
      const res = await ask(question);
      if ("error" in res) return res.error;
      const count = state.questions.length + 1;
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          const allUnlocked = nextClueCard(state.answeredPoints, state.unlockedHintPoints, cardCount) === null;
          if (!res.won && !allUnlocked && newestDialRef.current && clueBarRef.current) {
            launchParticles(newestDialRef.current, clueBarRef.current, res.score);
          }
        }),
      );
      if (res.won) {
        finish("won");
        setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 100);
      } else if (shouldOfferMoreQuestions(count)) {
        setTimeout(() => setDialog("more"), 100);
      }
      return null;
    },
    [ask, finish, state.questions.length, state.answeredPoints, state.unlockedHintPoints, cardCount],
  );

  const onRevealButton = () => {
    const index = revealableCard(state.answeredPoints, cardCount);
    if (index === null) return setDialog("giveup-last");
    setPendingReveal(index);
    setDialog("reveal");
  };

  const giveUp = () => {
    setDialog(null);
    finish("gave_up");
  };

  const finishedProps =
    puzzle && isGameOver
      ? {
          status: state.gameStatus as "won" | "gave_up",
          puzzleNo: puzzle.number,
          scenario: puzzle.scenario,
          questions: state.questions,
          elapsedTime: state.elapsedTime,
          reveals: state.pointReveals,
          difficulty: puzzle.difficulty,
        }
      : null;

  return (
    <div className={styles.page}>
      <TopNav
        isGameOver={isGameOver}
        onHowToPlay={() => setDialog("howto")}
        onCredits={() => setDialog("credits")}
        onGiveUp={() => setDialog("giveup")}
        onCalendar={() => headerRef.current?.openPicker()}
        onStatistics={() => setDialog("stats")}
      />
      {!isGameOver && <OnboardingTip step={5} arrow="top" fixed style={{ top: 50, left: "calc(100% - 350px)" }} />}

      <main className={styles.main}>
        <Header ref={headerRef} />

        {loadError && !puzzle && (
          <p className={styles.error}>We couldn&apos;t load the puzzle. Check your connection and refresh the page.</p>
        )}

        {finishedProps && date && (
          <>
            <CompletionBanner {...finishedProps} />
            <PuzzleRating key={date} date={date} />
          </>
        )}

        <div className={styles.card}>
          <ScenarioBox
            scenario={puzzle?.scenario ?? null}
            difficulty={puzzle?.difficulty ?? null}
            solution={state.texts.solution}
            showAnswer={ready && isGameOver}
          />
          {ready && (
            <PointsSection
              key={puzzle!.date}
              puzzleKey={puzzle!.date}
              keypoints={keypoints}
              answered={state.answeredPoints}
              unlocked={state.unlockedHintPoints}
              texts={state.texts}
              total={state.totalClosenessScore}
              isGameOver={isGameOver}
              onUnlock={unlockHint}
              onReveal={onRevealButton}
              clueBarRef={clueBarRef}
            />
          )}
          {!isGameOver && <QuestionInput disabled={!ready} onAsk={onAsk} />}
          {state.questions.length > 0 && <QuestionList questions={state.questions} newestDialRef={newestDialRef} />}
        </div>

        {ready && state.questions.length === 0 && !isGameOver && <HowToPlayCard />}
        {isGameOver || state.questions.length === 0 ? <Footer /> : <div style={{ height: 100 }} />}
      </main>

      {finishedProps && <ResultModal {...finishedProps} open={resultOpen} onClose={() => setResultFor(null)} />}

      <PromptModal
        open={showNewPuzzlePrompt}
        title="New Puzzle Available!"
        message="Would you like to navigate to the latest puzzle?"
        confirmText="Try latest puzzle"
        cancelText="Stay"
        onConfirm={acceptNewPuzzle}
        onCancel={dismissNewPuzzle}
      />
      <PromptModal
        open={dialog === "giveup" || dialog === "giveup-last"}
        title="Give Up?"
        message={
          dialog === "giveup-last"
            ? "The next reveal will uncover the full mystery. The answer will be revealed and the puzzle will be marked as incomplete."
            : "Are you sure you want to give up? The answer will be revealed and the puzzle will be marked as incomplete."
        }
        confirmText="Give Up"
        confirmTone="red"
        onConfirm={giveUp}
        onCancel={() => setDialog(null)}
      />
      <AdBreakModal
        open={dialog === "more" && !isGameOver}
        header="Out of questions?"
        text="Watch a quick ad to get 10 more questions! Thanks for helping us keep Detecto free!"
        cancelText="Give Up"
        onContinue={() => setDialog(null)}
        onCancel={giveUp}
      />
      <AdBreakModal
        open={dialog === "reveal"}
        header="Unlock a point?"
        text="Watch a quick ad to unlock a point! Thanks for helping us keep Detecto free."
        cancelText="Cancel"
        onContinue={() => {
          setDialog(null);
          if (pendingReveal !== null) reveal(pendingReveal);
          setPendingReveal(null);
        }}
        onCancel={() => {
          setDialog(null);
          setPendingReveal(null);
        }}
      />
      <StatisticsModal open={dialog === "stats"} onClose={() => setDialog(null)} onCleared={() => window.location.reload()} />
      <HowToPlayModal open={dialog === "howto"} onClose={() => setDialog(null)} />
      <CreditsModal open={dialog === "credits"} onClose={() => setDialog(null)} />
    </div>
  );
}
