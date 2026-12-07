"use client";

import React, { FC, useEffect, useState } from "react";
import { motion } from "framer-motion";

/**
 * Props for the PharmaLink Intro Animation component.
 *
 * Replaces the failing video splash screen with a lightweight,
 * interactive framer-motion animation that follows the same
 * session-tracking pattern (pharmalink_intro_played in sessionStorage).
 *
 * Runs once per browser tab session.
 */
interface IntroAnimationProps {
  /** Optional custom text to display in the animation */
  customText?: string;
  /** Optional callback when animation completes */
  onComplete?: () => void;
}

/**
 * PharmaLink Intro Animation
 *
 * Replaces the failing video splash screen with a lightweight,
 * interactive framer-motion animation that follows the same
 * session-tracking pattern (pharmalink_intro_played in sessionStorage).
 *
 * Runs once per browser tab session.
 */
export const IntroAnimation: FC<IntroAnimationProps> = ({
  customText,
  onComplete,
}) => {
  // Session tracking: intro runs once per browser tab session
  const [showIntro, setShowIntro] = useState(() => {
    try {
      return !sessionStorage.getItem("pharmalink_intro_played");
    } catch {
      return false;
    }
  });

  const dismissIntro = useCallback(() => {
    setShowIntro(false);
    try {
      sessionStorage.setItem("pharmalink_intro_played", "true");
    } catch {}
    onComplete?.();
  }, [onComplete]);

  useEffect(() => {
    if (showIntro) {
      const timer = setTimeout(() => {
        dismissIntro();
      }, 5200);
      return () => clearTimeout(timer);
    }
  }, [showIntro, dismissIntro]);

  // If intro has already been played or is dismissed, render nothing
  if (!showIntro) {
    return null;
  }

  // Add keyframe styles once (only on first mount)
  useEffect(() => {
    const styleEl = document.createElement("style");
    styleEl.textContent `
      @keyframes bgShift {
        0% { background: linear-gradient(135deg, #1e293b 0%, #0f172a 50%, #1e293b 100%); }
        50% { background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%); }
        100% { background: linear-gradient(135deg, #1e293b 0%, #0f172a 50%, #1e293b 100%); }
      }
      @keyframes pulse {
        0%, 100% { transform: scale(1); opacity: 1; }
        50% { transform: scale(1.3); opacity: 0.8; }
      }
    `;
    document.head.appendChild(styleEl);
  }, []);

  // Animate key PharmaLink value propositions using staggered words
  const valueWords = customText?.split(" ") || [
    "Ghana-first",
    "digital",
    "pharmacy",
    "availability",
    "ordering",
    "platform",
    "MVP",
  ];

  return (
    <div
      className="splash-screen"
      role="status"
      aria-label="PharmaLink Intro Animation"
      style={{
        // Match the existing splash screen full-viewport styling
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        background: "var(--splash-bg, #0f172a)",
        color: "var(--splash-fg, #f8fafc)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        zIndex: 9999,
      }}
    >
      {/* Animated background gradient */}
      <motion.div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          background:
            "linear-gradient(135deg, #1e293b 0%, #0f172a 50%, #1e293b 100%)",
          animation: "bgShift 15s ease infinite",
        }}
        animate={{
          backgroundPosition: ["0% 50%", "100% 50%"],
        }}
        transition={{
          duration: 15,
          easing: "ease-in-out",
        }}
      />

      {/* Pill capsule centerpiece */}
      <motion.div
        style={{
          width: 120,
          height: 120,
          borderRadius: 30,
          background:
            "linear-gradient(135deg, #10b981, #059669)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: "2rem",
          boxShadow: "0 4px 20px rgba(16, 185, 129, 0.4)",
        }}
        animate={{
          scale: [1, 1.1, 1],
          transition: {
            duration: 2,
            repeat: Infinity,
            ease: "ease-in-out",
          },
        }}
      >
        <motion.span
          style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            background: "rgba(255, 255, 255, 0.3)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "2rem",
            color: "white",
          }}
          animate={{
            rotate: [0, 360],
            transition: {
              duration: 3,
              repeat: Infinity,
              ease: "linear",
            },
          }}
        >
          💊
        </motion.span>
      </motion.div>

      {/* Staggered value proposition text */}
      <motion.h1
        className="intro-heading"
        style={{
          fontFamily: "'Outfit', sans-serif",
          fontWeight: 800,
          fontSize: "2.5rem",
          textAlign: "center",
          marginBottom: "1rem",
          letterSpacing: "0.15em",
        }}
        animate={{
          opacity: [0, 1],
          transition: {
            duration: 0.8,
            delay: 0.3,
          },
        }}
      >
        {valueWords.map((word, i) => (
          <motion.span
            key={i}
            style={{
              display: "inline-block",
              opacity: [0, 1],
            }}
            animate={{
              opacity: 1,
              transition: {
                duration: 0.6,
                delay: 0.2 + i * 0.15,
                ease: [0.25, 0.1, 0.25, 1.0],
              },
            }}
          >
            {word}{" "}
          </motion.span>
        ))}
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: "1.1rem",
          color: "var(--text-muted, #64748b)",
          textAlign: "center",
          margin: "0.5rem 0 1.5rem",
          maxWidth: "400px",
        }}
        animate={{
          opacity: [0, 1],
          transition: {
            duration: 0.6,
            delay: 0.8,
          },
        }}
      >
        "Connect patients with verified medicine availability across Ghana."
      </motion.p>

      {/* Skip button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        style={{
          position: "absolute",
          top: "1.5rem",
          right: "1.5rem",
          background: "rgba(255, 255, 255, 0.1)",
          border: "1px solid rgba(255, 255, 255, 0.3)",
          color: "var(--text-muted, #cbd5e1)",
          padding: "0.5rem 1rem",
          borderRadius: "4px",
          fontFamily: "'Outfit', sans-serif",
          fontSize: "0.875rem",
          cursor: "pointer",
          zIndex: 10000,
        }}
        onClick={dismissIntro}
        aria-label="Skip Intro Animation"
      >
        Skip ➔
      </motion.button>

      {/* Live dot indicator */}
      <div
        className="splash-live-dot"
        style={{
          width: "8px",
          height: "8px",
          background: "#10b981",
          borderRadius: "50%",
          animation: "pulse 2s ease infinite",
        }}
      />
    </div>
  );
};

export { IntroAnimation };