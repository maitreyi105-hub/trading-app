import React from "react";
import "./LandingPage.css";
import FeatureCarousel from "./FeatureCarousel";
import VideoCard from "../Pages/videoplaying"; 
import { useNavigate } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";

export default function HomePage() {
  const navigate = useNavigate();
  const { isSignedIn } = useUser();

  const handleStart = () => {
    if (isSignedIn) navigate("/main");
    else navigate("/login");
  };

  /* FAQ Toggle */
  const toggleFAQ = (e) => {
    e.currentTarget.classList.toggle("active");
  };

  return (
    <div className="home-wrapper">

      {/* HEADER */}
      <header className="header">
        <h2 className="site-title">Insight Memory Trader</h2>

        <nav className="nav-links">
          <a href="#about">About</a>
          <a href="#features">Features</a>
          <a href="#faq">FAQ</a>
        </nav>
      </header>

      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="hero-text">
          <h1 className="hero-statements">Hello Trader!</h1>
          <p className="hero-statement">Insight Memory Trader: Your AI-Powered Trading Companion</p>
          <p className="hero-description">
            IMT converts complex market movements into simple, actionable insights—making trading easier,
            smarter, and more intuitive for beginners and professionals.
          </p>


          <button className="google-btn" onClick={handleStart}>
            Get Started →
          </button>
        </div>

        <VideoCard />
      </section>

      {/* ABOUT SECTION */}
      <section id="about" className="about-section">
        <h2>About Insight Memory Trader</h2>
        <p>
          Insight Memory Trader (IMT) turns complex market data into clear,
          explainable trading insights. Built on a powerful multi-agent AI framework,
           IMT brings together specialized analysts for fundamentals, technicals, sentiment, news, 
           and risk to recreate a complete research desk inside one system. Each agent contributes 
           its own perspective, and IMT unifies them into a transparent decision pipeline that traces every 
           step of the reasoning. Instead of giving you a simple Buy, Sell, or Hold signal, 
           IMT shows why—making every recommendation easy to trust, easy to understand, 
           and backed by structured debate and historical awareness.
        </p>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="features-section">
        <h2>Features</h2>
        <FeatureCarousel />
        
      </section>

      {/* FAQ SECTION (overlapping cards) */}
      <section id="faq" className="faq-section">
        <h2 className="faq-heading">Frequently Asked Questions</h2>

        <div className="intro-faq-cards">

          <div className="intro-faq-card" onClick={toggleFAQ}>
            <h3 className="intro-faq-question">What is Insight Memory Trader</h3>
            <p className="intro-faq-answer">
              Insight Memory Trader is a platform that uses multi agent LLMs to analyze trends 
              sentiment and risk factors enabling smarter trading decisions
            </p>
          </div>

          <div className="intro-faq-card" onClick={toggleFAQ}>
            <h3 className="intro-faq-question">How do AI Agents Improve Accuracy</h3>
            <p className="intro-faq-answer">
              The system uses several specialized agents that cross verify predictions improving 
              accuracy reliability and reducing risk in trading analysis
            </p>
          </div>

          <div className="intro-faq-card" onClick={toggleFAQ}>
            <h3 className="intro-faq-question">Why Should You Use Insight Memory Trader</h3>
            <p className="intro-faq-answer">
              It simplifies complex data into actionable insights offering personalized alerts 
              strategies and guidance for safer decision making
            </p>
          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <p className="footer-title">Insight Memory Trader</p>
        <p className="footer-sub">Made for learning and trading practice</p>
        <p className="footer-copy">© 2025 Insight Memory Trader · All rights reserved</p>
      </footer>

    </div>
  );
}
