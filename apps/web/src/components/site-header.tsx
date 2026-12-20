"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Brand } from "./brand";

const links = [
  { href: "#what-changes", label: "The difference" },
  { href: "#built-for-ghana", label: "For Ghanaian schools" },
];

export function SiteHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Brand />
        <nav aria-label="Main navigation" className="desktop-nav">
          {links.map((link) => (
            <Link href={link.href} key={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <Link className="login-link" href="/login">
            Log in
          </Link>
          <Link className="button button--nav" href="/onboarding">
            Get started <ArrowUpRight aria-hidden="true" size={16} />
          </Link>
        </div>
        <div className="mobile-menu">
          <button
            aria-controls="mobile-menu-panel"
            aria-expanded={mobileMenuOpen}
            aria-label={
              mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            className="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen((open) => !open)}
            type="button"
          >
            {mobileMenuOpen ? (
              <X aria-hidden="true" size={21} />
            ) : (
              <Menu aria-hidden="true" size={22} />
            )}
          </button>
          {mobileMenuOpen && (
            <nav
              aria-label="Mobile navigation"
              className="mobile-menu-panel"
              id="mobile-menu-panel"
            >
              {links.map((link) => (
                <Link
                  href={link.href}
                  key={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                Log in
              </Link>
              <Link href="/onboarding" onClick={() => setMobileMenuOpen(false)}>
                Get started
              </Link>
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}
