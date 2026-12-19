
"use client";

import { useState } from "react";

interface NavbarProps {
  onOpenAuth: () => void;
}

const navLinks = [
  { label: "Nav 1", href: "#nav-1" },
  { label: "Nav 2", href: "#nav-2" },
  { label: "Nav 3", href: "#nav-3" },
  { label: "Nav 4", href: "#nav-4" },
];

export default function Navbar({ onOpenAuth }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="navbar">
      <a href="/" className="navbar-logo" aria-label="Home">
        PurpleMerit
      </a>

      <button
        className="menu-toggle"
        aria-label="Toggle navigation"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen(!menuOpen)}
      >
        <span />
        <span />
        <span />
      </button>

      <nav className={`nav-links ${menuOpen ? "active" : ""}`}>
        {navLinks.map((link) => (
          <a
            key={link.label}
            href={link.href}
            onClick={() => setMenuOpen(false)}
          >
            {link.label}
          </a>
        ))}
      </nav>

      <div className="navbar-actions">
        <button
          className="signin-link"
          onClick={() => {
            setMenuOpen(false);
            onOpenAuth();
          }}
        >
          Sign In
        </button>

        <button
          className="creator-button"
          onClick={() => {
            setMenuOpen(false);
            onOpenAuth();
          }}
        >
          Join as a Creator
        </button>
      </div>
    </header>
  );
}
