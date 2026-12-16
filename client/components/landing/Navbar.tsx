
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Menu,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "What We Do", href: "#features" },
  { label: "How It Works", href: "#workflow" },
  { label: "About", href: "#about" },
];

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E8DCD1] bg-[#FAF8F5]/90 shadow-sm shadow-[#443832]/[0.02] backdrop-blur-xl">
      <nav className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-6 md:px-12">

        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2"
          onClick={() => setIsMenuOpen(false)}
        >
          <span className="text-[23px] font-black tracking-[-1.5px] text-[#443832]">
            TALK2BIZZ<span className="text-[#C18B68]">.</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-10 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="relative py-2 text-[13px] font-medium tracking-wide text-[#79685D] transition-colors duration-300 hover:text-[#8B624B]"
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 sm:flex">
          <Link href="/login">
            <Button
              variant="ghost"
              className="rounded-full px-5 font-medium text-[#443832] transition-colors hover:bg-[#F1E6DC] hover:text-[#8B624B]"
            >
              Log in
            </Button>
          </Link>

          <Link href="/register">
            <Button className="rounded-full bg-[#8B624B] px-6 font-semibold text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#C18B68] hover:shadow-md">
              Get Started
              <ArrowUpRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          aria-label={isMenuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="rounded-full p-2 text-[#443832] transition-colors hover:bg-[#F1E6DC] md:hidden"
        >
          {isMenuOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </button>
      </nav>

      {/* Mobile Navigation */}
      <div
        id="mobile-navigation"
        className={`overflow-hidden border-t border-[#E8DCD1] bg-[#FAF8F5] transition-all duration-300 md:hidden ${
          isMenuOpen
            ? "max-h-[400px] opacity-100"
            : "max-h-0 border-transparent opacity-0"
        }`}
      >
        <div className="flex flex-col px-6 py-5">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={() => setIsMenuOpen(false)}
              className="border-b border-[#E8DCD1] py-4 text-sm font-medium text-[#79685D] transition-colors hover:text-[#8B624B]"
            >
              {link.label}
            </Link>
          ))}

          <div className="mt-5 flex flex-col gap-3">
            <Link href="/login" onClick={() => setIsMenuOpen(false)}>
              <Button
                variant="outline"
                className="w-full rounded-full border-[#8B624B]/30 text-[#443832]"
              >
                Log in
              </Button>
            </Link>

            <Link href="/register" onClick={() => setIsMenuOpen(false)}>
              <Button className="w-full rounded-full bg-[#8B624B] text-white hover:bg-[#C18B68]">
                Get Started
                <ArrowUpRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
