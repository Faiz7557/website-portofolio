"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

const navLinks = [
  { name: "Home", path: "/" },
  { name: "Profile", path: "/profile" },
  { name: "Experience", path: "/experience" },
  { name: "Projects", path: "/projects" },
  { name: "Contact", path: "/contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-page/90 backdrop-blur-md border-b border-hairline">
      <nav
        aria-label="Primary"
        className="max-w-6xl mx-auto h-full px-6 md:px-10 flex items-center justify-between gap-4"
      >
        {/* Brand Wordmark */}
        <Link
          href="/"
          onClick={() => setIsMobileMenuOpen(false)}
          className="inline-flex items-center gap-2.5 text-[16px] font-medium tracking-[-0.01em] text-ink whitespace-nowrap"
        >
          <span
            aria-hidden="true"
            className="w-2 h-2 rounded-full bg-accent shrink-0"
          />
          <span>Faiz Iqbal</span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive =
              pathname === link.path ||
              (link.path === "/projects" && pathname.startsWith("/projects/"));
            return (
              <Link
                key={link.path}
                href={link.path}
                className={`h-9 px-3.5 rounded-[8px] inline-flex items-center text-[14px] transition-colors duration-150 ${
                  isActive
                    ? "bg-raised text-ink font-medium border border-hairline"
                    : "text-secondary hover:text-ink hover:bg-raised/60"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <a
            href="/cv-faiz-iqbal.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[8px] border border-strong bg-card text-[13px] font-medium text-ink hover:bg-raised transition-colors duration-150"
          >
            <span>Resume</span>
            <ArrowUpRight size={14} strokeWidth={1.5} className="text-muted" />
          </a>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            title={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            className="w-9 h-9 rounded-[8px] border border-hairline bg-card hover:bg-raised text-secondary hover:text-ink transition-colors duration-150 inline-flex items-center justify-center cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun size={16} strokeWidth={1.5} />
            ) : (
              <Moon size={16} strokeWidth={1.5} />
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileMenuOpen}
            className="md:hidden w-9 h-9 rounded-[8px] border border-hairline bg-card hover:bg-raised text-ink transition-colors duration-150 inline-flex items-center justify-center cursor-pointer"
          >
            {isMobileMenuOpen ? (
              <X size={18} strokeWidth={1.5} />
            ) : (
              <Menu size={18} strokeWidth={1.5} />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Panel (opacity + transform only, no height animation) */}
      <div
        className={`md:hidden fixed inset-x-0 top-16 bg-page border-b border-hairline px-6 py-4 transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isMobileMenuOpen
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-2 pointer-events-none"
        }`}
      >
        <div className="flex flex-col gap-1">
          {navLinks.map((link) => {
            const isActive =
              pathname === link.path ||
              (link.path === "/projects" && pathname.startsWith("/projects/"));
            return (
              <Link
                key={link.path}
                href={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`h-10 px-3 rounded-[8px] flex items-center justify-between text-[15px] transition-colors duration-150 ${
                  isActive
                    ? "bg-raised text-ink font-medium"
                    : "text-secondary hover:text-ink hover:bg-raised/60"
                }`}
              >
                <span>{link.name}</span>
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                )}
              </Link>
            );
          })}
          <a
            href="/cv-faiz-iqbal.pdf"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setIsMobileMenuOpen(false)}
            className="mt-2 h-10 px-3 rounded-[8px] border border-strong bg-card text-[14px] font-medium text-ink inline-flex items-center justify-between"
          >
            <span>Download Resume</span>
            <ArrowUpRight size={15} strokeWidth={1.5} className="text-muted" />
          </a>
        </div>
      </div>
    </header>
  );
}
