import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  CalendarDays,
  GraduationCap,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { EducationArt } from "./education-art";

const benefits = [
  {
    icon: BookOpenCheck,
    title: "A clearer school day",
    description:
      "Bring learning, attendance, and everyday school operations into one calmer picture.",
  },
  {
    icon: HeartHandshake,
    title: "Better-connected people",
    description:
      "Give school teams, families, and learners a shared place to stay in step.",
  },
  {
    icon: ShieldCheck,
    title: "Care by design",
    description:
      "Thoughtful access and privacy foundations for the information schools are trusted with.",
  },
];

export function WelcomeExperience() {
  return (
    <main className="welcome-page min-h-screen" id="top">
      <section aria-labelledby="welcome-title" className="hero-section">
        <div className="hero-inner mx-auto grid w-full max-w-[80rem]">
          <div className="hero-copy">
            <p className="eyebrow">
              <span aria-hidden="true" className="eyebrow-dot" />A school day,
              in good flow
            </p>
            <h1 id="welcome-title">
              The school day,
              <br />
              <span>beautifully in sync.</span>
            </h1>
            <p className="hero-description">
              One thoughtful workspace to connect school leadership, teachers,
              families, and learners — from KG through JHS.
            </p>
            <div className="hero-actions">
              <Link className="button button--primary" href="/onboarding">
                Get started <ArrowRight aria-hidden="true" size={18} />
              </Link>
              <Link className="button button--quiet" href="#what-changes">
                Discover SMIS <ArrowUpRight aria-hidden="true" size={17} />
              </Link>
            </div>
            <div
              aria-label="Designed for Ghanaian basic schools"
              className="school-levels"
            >
              <span className="school-levels-label">Made for</span>
              <span>KG</span>
              <i aria-hidden="true" />
              <span>Primary</span>
              <i aria-hidden="true" />
              <span>JHS</span>
            </div>
          </div>

          <div className="hero-art-wrap">
            <div aria-hidden="true" className="hero-art-backdrop" />
            <div className="hero-art-note hero-art-note--top">
              <span className="note-icon note-icon--sky">
                <CalendarDays aria-hidden="true" size={17} />
              </span>
              <span>
                <strong>Every day, connected</strong>
                <small>People · learning · school life</small>
              </span>
            </div>
            <EducationArt className="hero-backpack-art" kind="backpack" />
            <div className="hero-art-note hero-art-note--bottom">
              <span className="note-icon note-icon--sand">
                <Sparkles aria-hidden="true" size={17} />
              </span>
              <span>
                <strong>More room to teach</strong>
                <small>Less time chasing details</small>
              </span>
            </div>
            <span aria-hidden="true" className="hero-art-caption">
              A brighter way to run school
            </span>
          </div>
        </div>
        <div aria-hidden="true" className="hero-wave" />
      </section>

      <section
        aria-label="SMIS platform benefits"
        className="promise-strip"
        id="what-changes"
      >
        <div className="promise-inner mx-auto w-full max-w-[80rem]">
          <p>Good school days are built together.</p>
          <div className="promise-tags">
            <span>
              <ShieldCheck aria-hidden="true" size={16} /> Thoughtful by design
            </span>
            <span>
              <HeartHandshake aria-hidden="true" size={16} /> Made for people
            </span>
            <span>
              <GraduationCap aria-hidden="true" size={17} /> Ready to grow
            </span>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="difference-title"
        className="difference-section"
      >
        <div className="section-heading">
          <p className="eyebrow eyebrow--center">A little more clarity</p>
          <h2 id="difference-title">
            School management that
            <br />
            <span>feels more human.</span>
          </h2>
          <p>
            The best school tools do more than organise information. They give
            people the confidence and time to focus on learning.
          </p>
        </div>
        <div className="benefit-grid mx-auto grid w-full max-w-[80rem]">
          {benefits.map(({ icon: Icon, title, description }, index) => (
            <article className="benefit-card" key={title}>
              <div className={`benefit-icon benefit-icon--${index + 1}`}>
                <Icon aria-hidden="true" size={22} strokeWidth={1.8} />
              </div>
              <span className="benefit-index">0{index + 1}</span>
              <h3>{title}</h3>
              <p>{description}</p>
              <span aria-hidden="true" className="benefit-rule" />
            </article>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="ghana-title"
        className="ghana-section"
        id="built-for-ghana"
      >
        <div className="ghana-inner mx-auto grid w-full max-w-[80rem]">
          <div className="ghana-copy">
            <p className="eyebrow">Rooted here. Ready for what’s next.</p>
            <h2 id="ghana-title">
              Built around the
              <br />
              <span>way Ghana learns.</span>
            </h2>
            <p>
              From KG 1 and KG 2 to Primary and Junior High, SMIS is being
              shaped around the rhythms, relationships, and three-term calendar
              of Ghanaian basic schools.
            </p>
            <Link className="text-link" href="/onboarding">
              Take the guided tour <ArrowRight aria-hidden="true" size={17} />
            </Link>
          </div>
          <div aria-label="School levels supported" className="learning-path">
            <div className="learning-path-heading">
              <span className="path-icon">
                <GraduationCap aria-hidden="true" size={21} />
              </span>
              <span>
                <strong>A learning journey</strong>
                <small>One connected school community</small>
              </span>
            </div>
            <div className="learning-path-stages">
              <div>
                <span className="stage-number">01</span>
                <strong>Kindergarten</strong>
                <small>KG 1 · KG 2</small>
              </div>
              <span aria-hidden="true" className="stage-connector" />
              <div>
                <span className="stage-number">02</span>
                <strong>Primary</strong>
                <small>Primary 1–6</small>
              </div>
              <span aria-hidden="true" className="stage-connector" />
              <div>
                <span className="stage-number">03</span>
                <strong>Junior High</strong>
                <small>JHS 1–3</small>
              </div>
            </div>
            <div className="learning-path-footer">
              <CalendarDays aria-hidden="true" size={16} />
              <span>Three terms by default. Your calendar, your way.</span>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="start-title" className="closing-section">
        <div className="closing-card">
          <div aria-hidden="true" className="closing-orb closing-orb--one" />
          <div aria-hidden="true" className="closing-orb closing-orb--two" />
          <p className="eyebrow eyebrow--light">
            Your next school day starts here
          </p>
          <h2 id="start-title">
            A more connected school
            <br />
            starts with a conversation.
          </h2>
          <p>Take a short tour and see the care behind the platform.</p>
          <Link className="button button--white" href="/onboarding">
            Take the guided tour <ArrowRight aria-hidden="true" size={18} />
          </Link>
        </div>
      </section>
    </main>
  );
}
