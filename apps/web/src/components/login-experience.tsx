"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import { ArrowLeft, ArrowRight, Eye, EyeOff, KeyRound } from "lucide-react";
import { EducationArt } from "./education-art";

export function LoginExperience() {
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [showRecoveryNote, setShowRecoveryNote] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(
      "This is a visual prototype. Sign-in is not connected and no account data was sent.",
    );
  }

  return (
    <main className="login-page min-h-screen">
      <div className="login-layout mx-auto grid w-full max-w-[80rem]">
        <section aria-label="Welcome to SMIS" className="login-visual">
          <Link
            aria-label="Return to SMIS home"
            className="login-brand"
            href="/"
          >
            <span aria-hidden="true" className="login-brand-mark">
              S
            </span>
            <span>SMIS</span>
          </Link>
          <div className="login-visual-copy">
            <p className="eyebrow eyebrow--light">A school day, in good flow</p>
            <h1>Good to have you back.</h1>
            <p>
              Your school community, learning, and everyday details — all in one
              thoughtful place.
            </p>
          </div>
          <EducationArt className="login-art" kind="learning" />
          <p className="login-visual-caption">
            Built around the people who make school matter.
          </p>
        </section>

        <section aria-labelledby="login-title" className="login-form-panel">
          <Link className="login-home-link" href="/">
            <ArrowLeft aria-hidden="true" size={16} /> Back to home
          </Link>
          <div className="login-form-content">
            <p className="eyebrow">Your school workspace</p>
            <h2 id="login-title">Welcome back</h2>
            <p className="login-subtitle">
              Sign-in is shown as a prototype and is not connected to accounts.
            </p>

            <form className="login-form" onSubmit={handleSubmit}>
              <label htmlFor="email">Email address</label>
              <input
                autoComplete="email"
                id="email"
                name="email"
                placeholder="you@school.edu.gh"
                required
                type="email"
              />

              <div className="password-label-row">
                <label htmlFor="password">Password</label>
                <button
                  className="forgot-link"
                  onClick={() => setShowRecoveryNote((visible) => !visible)}
                  type="button"
                >
                  Forgot password?
                </button>
              </div>
              <div className="password-field">
                <input
                  autoComplete="current-password"
                  id="password"
                  minLength={8}
                  name="password"
                  placeholder="Enter your password"
                  required
                  type={showPassword ? "text" : "password"}
                />
                <button
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="password-toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  type="button"
                >
                  {showPassword ? (
                    <EyeOff aria-hidden="true" size={18} />
                  ) : (
                    <Eye aria-hidden="true" size={18} />
                  )}
                </button>
              </div>

              <label className="remember-option">
                <input name="remember" type="checkbox" />
                <span>Remember me on this device</span>
              </label>

              {showRecoveryNote && (
                <p className="form-note" role="status">
                  Password recovery will be available when school accounts are
                  connected.
                </p>
              )}
              {message && (
                <p className="form-note form-note--info" role="status">
                  {message}
                </p>
              )}

              <button
                className="button button--primary login-submit"
                type="submit"
              >
                Continue to sign in <ArrowRight aria-hidden="true" size={17} />
              </button>
            </form>

            <div className="login-prototype-note">
              <KeyRound aria-hidden="true" size={16} />
              <span>Prototype only — no authentication is performed.</span>
            </div>
            <Link className="button button--quiet login-demo-entry" href="/app">
              Open the demonstration workspace
            </Link>
            <p className="login-create-note">
              New to SMIS?{" "}
              <Link href="/onboarding">Take the guided introduction</Link>
            </p>
          </div>
          <p className="login-footer-note">
            A thoughtful platform for Ghanaian learning communities.
          </p>
        </section>
      </div>
    </main>
  );
}
