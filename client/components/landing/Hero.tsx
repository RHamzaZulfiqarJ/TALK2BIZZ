"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
} from "lucide-react";

const slides = [
  {
    image:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=2000&q=85",
    eyebrow: "BUSINESS CONNECTIONS, REIMAGINED",
    title: "Find the right businesses.",
    highlight: "Make it happen.",
    description:
      "Discover potential customers, understand business opportunities, and manage sales conversations — all in one place.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=2000&q=85",
    eyebrow: "SMARTER BUSINESS DEVELOPMENT",
    title: "Turn opportunities",
    highlight: "into connections.",
    description:
      "Bring business discovery, intelligent analysis, and sales communication together in one platform.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=2000&q=85",
    eyebrow: "A BETTER WAY TO GROW",
    title: "Make every business",
    highlight: "conversation count.",
    description:
      "Simplify your sales process with AI-powered automation and human-supervised decisions.",
  },
];

export default function Hero() {
  const [activeSlide, setActiveSlide] = useState(0);

  const nextSlide = () => {
    setActiveSlide((current) => (current + 1) % slides.length);
  };

  const previousSlide = () => {
    setActiveSlide(
      (current) => (current - 1 + slides.length) % slides.length
    );
  };

  // Automatic slide change every 6 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative isolate min-h-[620px] overflow-hidden bg-[#FAF8F5] md:min-h-[700px]">

      {/* Background Images */}
      {slides.map((slide, index) => (
        <div
          key={slide.image}
          className={`absolute inset-0 -z-20 bg-cover bg-center transition-all duration-[1500ms] ease-in-out ${
            activeSlide === index
              ? "scale-100 opacity-100"
              : "scale-[1.05] opacity-0"
          }`}
          style={{ backgroundImage: `url("${slide.image}")` }}
        />
      ))}

      {/* Warm Brown Transparent Overlay */}
      <div className="absolute inset-0 -z-10 bg-[#443832]/45" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#443832]/60 via-[#443832]/30 to-transparent" />

      {/* Hero Content */}
      <div className="mx-auto flex min-h-[620px] max-w-[1440px] flex-col justify-center px-6 pb-10 pt-20 md:min-h-[700px] md:px-12 md:pt-24">

        <div
          key={activeSlide}
          className="max-w-4xl animate-[heroContentIn_800ms_ease-out_both]"
        >
          {/* Eyebrow */}
          <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-white/20 bg-white/10 px-4 py-2 backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-[#C18B68]" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white sm:text-xs">
              {slides[activeSlide].eyebrow}
            </p>
          </div>

          {/* Heading */}
          <h1 className="max-w-4xl text-[43px] font-semibold leading-[1.08] tracking-[-0.055em] text-white sm:text-6xl md:text-7xl lg:text-[84px]">
            {slides[activeSlide].title}
            <br />
            <span className="font-serif font-normal italic text-[#D8B99F]">
              {slides[activeSlide].highlight}
            </span>
          </h1>

          {/* Description */}
          <p className="mt-7 max-w-xl text-sm leading-7 text-white/90 sm:text-base sm:leading-8 md:text-lg">
            {slides[activeSlide].description}
          </p>

          {/* Buttons */}
          <div className="mt-9 flex flex-wrap items-center gap-4 sm:gap-6">
            <Link
              href="/register"
              className="group inline-flex items-center gap-3 rounded-full bg-[#8B624B] px-7 py-4 text-sm font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:bg-[#C18B68] hover:shadow-lg"
            >
              Get Started
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>

            <Link
              href="#about"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-white transition-colors hover:text-[#C18B68]"
            >
              Explore TALK2BIZZ
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
            </Link>
          </div>
        </div>

        {/* Slider Controls */}
        <div className="mt-16 flex items-center justify-between border-t border-white/20 pt-6 sm:mt-20">

          <div className="flex items-center gap-2 sm:gap-3">
            {slides.map((slide, index) => (
              <button
                key={slide.image}
                onClick={() => setActiveSlide(index)}
                aria-label={`Go to slide ${index + 1}`}
                aria-current={activeSlide === index ? "true" : undefined}
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  activeSlide === index
                    ? "w-10 bg-[#C18B68] sm:w-12"
                    : "w-5 bg-white/40 hover:bg-[#C18B68]/80"
                }`}
              />
            ))}

            <span className="ml-2 text-[11px] font-medium tracking-wider text-white sm:ml-4 sm:text-xs">
              0{activeSlide + 1}{" "}
              <span className="mx-1 text-[#C18B68]">/</span> 0{slides.length}
            </span>
          </div>

          <div className="flex gap-2 sm:gap-3">
            <button
              onClick={previousSlide}
              aria-label="Previous slide"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 text-white transition-all duration-300 hover:border-[#8B624B] hover:bg-[#8B624B] hover:text-white sm:h-12 sm:w-12"
            >
              <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>

            <button
              onClick={nextSlide}
              aria-label="Next slide"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 text-white transition-all duration-300 hover:border-[#8B624B] hover:bg-[#8B624B] hover:text-white sm:h-12 sm:w-12"
            >
              <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Content Animation */}
      <style jsx>{`
        @keyframes heroContentIn {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </section>
  );
}