"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
} from "lucide-react";
import { EducationArt, type ArtKind } from "./education-art";

const steps: {
  art: ArtKind;
  eyebrow: string;
  title: string;
  description: string;
}[] = [
  {
    art: "backpack",
    eyebrow: "One school, one shared picture",
    title: "A calmer way to run the school day.",
    description:
      "Bring everyday school details together, so the people who care for learners can spend more time on what matters.",
  },
  {
    art: "learning",
    eyebrow: "Made for the whole community",
    title: "Keep people and learning in step.",
    description:
      "Create a more connected experience for school teams, teachers, families, and learners — each with the right view.",
  },
  {
    art: "pencil",
    eyebrow: "Rooted in Ghanaian school life",
    title: "A school journey that grows with every learner.",
    description:
      "From KG through JHS, shape the academic calendar and school experience around the way your community learns.",
  },
];

export function OnboardingExperience() {
  const [activeStep, setActiveStep] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const direction = useRef(1);
  const shouldReduceMotion = useReducedMotion();
  const step = steps[activeStep];

  if (!step) {
    throw new Error(`Unknown onboarding step: ${activeStep}`);
  }

  function moveToStep(nextStep: number) {
    direction.current = nextStep >= activeStep ? 1 : -1;
    setActiveStep(nextStep);
  }

  function finishTour() {
    setIsComplete(true);
  }

  function restartTour() {
    direction.current = -1;
    setActiveStep(0);
    setIsComplete(false);
  }

  function goNext() {
    if (activeStep === steps.length - 1) {
      finishTour();
      return;
    }
    moveToStep(activeStep + 1);
  }

  return (
    <main className="onboarding-page min-h-screen">
      <section aria-label="SMIS guided introduction" className="tour-shell">
        <div className="tour-topline">
          <Link className="tour-back-home" href="/">
            <span aria-hidden="true" className="tour-back-mark">
              <Compass size={17} />
            </span>
            <span>Back to SMIS</span>
          </Link>
          {!isComplete && (
            <span className="tour-step-count">
              {String(activeStep + 1).padStart(2, "0")}
              <i aria-hidden="true">/</i>
              {String(steps.length).padStart(2, "0")}
            </span>
          )}
        </div>

        <div className={`tour-card${isComplete ? " tour-card--complete" : ""}`}>
          <AnimatePresence mode="wait" initial={false}>
            {isComplete ? (
              <motion.div
                animate={{ opacity: 1, y: 0 }}
                className="tour-completion"
                exit={{ opacity: 0, y: -12 }}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                key="complete"
                transition={{ duration: 0.32, ease: "easeOut" }}
              >
                <div className="completion-mark">
                  <Check aria-hidden="true" size={30} strokeWidth={2.4} />
                </div>
                <p className="eyebrow eyebrow--center">That’s the first look</p>
                <h1>You’re ready to explore.</h1>
                <p className="completion-description">
                  This guided introduction is a prototype. School registration
                  and account setup will be part of a later release.
                </p>
                <div className="completion-actions">
                  <Link className="button button--primary" href="/">
                    Return to SMIS <ArrowRight aria-hidden="true" size={17} />
                  </Link>
                  <button
                    className="button button--quiet"
                    onClick={restartTour}
                    type="button"
                  >
                    Explore the tour again
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                animate={{ opacity: 1, x: 0 }}
                className="tour-slide"
                exit={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, x: direction.current * -28 }
                }
                initial={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, x: direction.current * 28 }
                }
                key={activeStep}
                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="tour-art-panel">
                  <div className="tour-art-label">
                    <span aria-hidden="true" className="eyebrow-dot" />A
                    thoughtful school experience
                  </div>
                  <EducationArt kind={step.art} />
                  <div className="tour-art-footnote">
                    <span aria-hidden="true" className="footnote-line" />
                    <span>Designed for real school days</span>
                  </div>
                </div>
                <div
                  aria-atomic="true"
                  aria-live="polite"
                  className="tour-copy"
                >
                  <p className="eyebrow">{step.eyebrow}</p>
                  <h1>{step.title}</h1>
                  <p className="tour-description">{step.description}</p>
                  <div
                    aria-label="Introduction progress"
                    className="tour-progress"
                  >
                    {steps.map((item, index) => (
                      <button
                        aria-current={index === activeStep ? "step" : undefined}
                        aria-label={`Go to step ${index + 1}: ${item.eyebrow}`}
                        className={`progress-step${
                          index === activeStep ? " is-active" : ""
                        }${index < activeStep ? " is-done" : ""}`}
                        key={item.eyebrow}
                        onClick={() => moveToStep(index)}
                        type="button"
                      >
                        <span className="progress-step-dot" />
                      </button>
                    ))}
                    <span className="progress-caption">
                      Step {activeStep + 1} of {steps.length}
                    </span>
                  </div>
                  <div className="tour-controls">
                    <button
                      aria-label="Previous introduction step"
                      className="tour-control tour-control--back"
                      disabled={activeStep === 0}
                      onClick={() => moveToStep(activeStep - 1)}
                      type="button"
                    >
                      <ChevronLeft aria-hidden="true" size={18} />
                      <span>Back</span>
                    </button>
                    <button
                      className="button button--primary tour-next"
                      onClick={goNext}
                      type="button"
                    >
                      {activeStep === steps.length - 1
                        ? "Finish tour"
                        : "Continue"}
                      {activeStep === steps.length - 1 ? (
                        <Check aria-hidden="true" size={17} />
                      ) : (
                        <ChevronRight aria-hidden="true" size={18} />
                      )}
                    </button>
                  </div>
                  {activeStep < steps.length - 1 && (
                    <button
                      className="tour-skip"
                      onClick={finishTour}
                      type="button"
                    >
                      Skip the introduction
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <p className="tour-privacy-note">
          A short introduction to the SMIS experience. No account is created.
        </p>
      </section>
    </main>
  );
}
