
"use client";

import { useState } from "react";

import Navbar from "./Navbar";
import HeroSection from "./HeroSection";
import AuthModal from "../auth/AuthModal";

export default function LandingPage() {
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const openAuth = () => {
    setIsAuthOpen(true);
  };

  const closeAuth = () => {
    setIsAuthOpen(false);
  };

  return (
    <div className="landing-page">
      <Navbar onOpenAuth={openAuth} />

      <HeroSection onOpenAuth={openAuth} />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={closeAuth}
      />
    </div>
  );
}
