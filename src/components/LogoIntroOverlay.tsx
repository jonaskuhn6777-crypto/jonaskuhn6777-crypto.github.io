"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import "./logo-intro.css";

const SESSION_STORAGE_KEY = "idf-intro-seen";
const REPLAY_EVENT_NAME = "idf:replay-intro";

// Standard sequence: ~1.87s hold + 480ms curtain exit = 2.35s total duration
const FULL_HOLD_MS = 1870;
const FULL_EXIT_MS = 480;

// Reduced-motion sequence: ~950ms hold + 250ms opacity fade-out = 1.2s total duration
const REDUCED_HOLD_MS = 950;
const REDUCED_EXIT_MS = 250;

type IntroPhase = "idle" | "playing" | "exiting";

function markIntroSeen(): void {
  try {
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, "1");
  } catch {
    // Ignore storage access errors in restricted browsing contexts.
  }
}

function hasSeenIntro(): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function LogoIntroOverlay() {
  const [phase, setPhase] = useState<IntroPhase>("idle");
  const [playCount, setPlayCount] = useState(0);

  const phaseRef = useRef<IntroPhase>("idle");
  const holdTimerRef = useRef<number | null>(null);
  const unmountTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (unmountTimerRef.current !== null) {
      window.clearTimeout(unmountTimerRef.current);
      unmountTimerRef.current = null;
    }
  }, []);

  const triggerExit = useCallback(() => {
    if (phaseRef.current !== "playing") return;

    clearTimers();
    markIntroSeen();
    phaseRef.current = "exiting";
    setPhase("exiting");

    const exitDuration = prefersReducedMotion()
      ? REDUCED_EXIT_MS
      : FULL_EXIT_MS;

    unmountTimerRef.current = window.setTimeout(() => {
      phaseRef.current = "idle";
      setPhase("idle");
      unmountTimerRef.current = null;
    }, exitDuration);
  }, [clearTimers]);

  const startIntro = useCallback(() => {
    clearTimers();
    markIntroSeen();

    phaseRef.current = "playing";
    setPlayCount((prev) => prev + 1);
    setPhase("playing");

    const holdDuration = prefersReducedMotion()
      ? REDUCED_HOLD_MS
      : FULL_HOLD_MS;

    holdTimerRef.current = window.setTimeout(() => {
      holdTimerRef.current = null;
      triggerExit();
    }, holdDuration);
  }, [clearTimers, triggerExit]);

  // First-load auto-play (only if unseen in this session) + replay event listener
  useEffect(() => {
    if (!hasSeenIntro()) {
      startIntro();
    }

    const handleReplay = () => {
      startIntro();
    };

    window.addEventListener(REPLAY_EVENT_NAME, handleReplay);
    return () => {
      window.removeEventListener(REPLAY_EVENT_NAME, handleReplay);
      clearTimers();
    };
  }, [startIntro, clearTimers]);

  // Keyboard dismissal while overlay is active
  useEffect(() => {
    if (phase !== "playing") return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === "Escape" ||
        event.key === "Enter" ||
        event.key === " "
      ) {
        if (event.key === " ") {
          event.preventDefault();
        }
        triggerExit();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [phase, triggerExit]);

  // Render null before mount or after exit so SSR HTML is never hidden
  if (phase === "idle") {
    return null;
  }

  return (
    <div
      key={playCount}
      role="dialog"
      aria-modal="true"
      aria-label="Amtssiegel-Intro: International Department of Files — Jonas Kûhn"
      data-state={phase}
      className="idf-intro-curtain"
      onClick={triggerExit}
    >
      {/* Inner 1px architectural hairline framing */}
      <div className="idf-intro-frame" aria-hidden="true">
        <span className="idf-intro-corner idf-intro-corner--tl" />
        <span className="idf-intro-corner idf-intro-corner--tr" />
        <span className="idf-intro-corner idf-intro-corner--bl" />
        <span className="idf-intro-corner idf-intro-corner--br" />
      </div>

      {/* Central seal & authoritative typographic lockup */}
      <div className="idf-intro-stage">
        <div className="idf-seal-wrap">
          <div className="idf-seal-clip">
            <img
              src="/brand/idf-seal.png"
              alt="Amtssiegel International Department of Files — Jonas Kûhn"
              className="idf-seal-img"
              width={172}
              height={172}
              decoding="async"
            />
            <span className="idf-seal-sheen" aria-hidden="true" />
          </div>

          <svg
            className="idf-seal-svg"
            viewBox="0 0 200 200"
            aria-hidden="true"
          >
            <circle className="idf-ring-outer" cx="100" cy="100" r="94" />
            <circle className="idf-ring-inner" cx="100" cy="100" r="86" />
            {/* 0° / 90° / 180° / 270° cardinal reticle ticks */}
            <line className="idf-reticle" x1="100" y1="0" x2="100" y2="8" />
            <line className="idf-reticle" x1="200" y1="100" x2="192" y2="100" />
            <line className="idf-reticle" x1="100" y1="200" x2="100" y2="192" />
            <line className="idf-reticle" x1="0" y1="100" x2="8" y2="100" />
          </svg>
        </div>

        <div className="idf-identity">
          <div className="idf-gold-bar" aria-hidden="true" />
          <div className="idf-wordmark">
            <span className="idf-wordmark-line idf-wordmark-line--1">
              International Department of
            </span>
            <span className="idf-wordmark-line idf-wordmark-line--2">
              FILES
            </span>
          </div>
          <p className="idf-subkicker">
            AKTENVERZEICHNIS · JONAS KÛHN · EST. 2026
          </p>
        </div>
      </div>

      <button
        type="button"
        className="idf-skip-btn"
        onClick={(event) => {
          event.stopPropagation();
          triggerExit();
        }}
      >
        Überspringen
      </button>
    </div>
  );
}

export default LogoIntroOverlay;
