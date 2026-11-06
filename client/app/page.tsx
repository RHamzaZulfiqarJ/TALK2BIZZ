"use client";


import Navbar from "../components/landing/Navbar";
import Hero from "../components/landing/Hero";
import Introduction from "../components/landing/Introduction";
import Features from "../components/landing/Features";
import Workflow from "../components/landing/Workflow";
import Footer from "../components/landing/Footer";

export default function Home() {
  return (
    <main id="top">
      <Navbar />
      <Hero />
      <Introduction />
      <Features />
      <Workflow />
      <Footer />
    </main>
  );
}

