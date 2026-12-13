"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  BarChart2,
  Briefcase,
  Camera,
  Check,
  Code2,
  Copy,
  Mail,
  MessageCircle,
} from "lucide-react";
import { PROFILE } from "@/data/profile";

const ICON_MAP = {
  Email: Mail,
  LinkedIn: Briefcase,
  GitHub: Code2,
  Kaggle: BarChart2,
  WhatsApp: MessageCircle,
  Instagram: Camera,
} as const;

export default function Contact() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored if clipboard permission is unavailable.
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-6 md:px-10 py-12 md:py-20 space-y-10 animate-enter">
      {/* Header */}
      <header className="space-y-4">
        <span className="font-mono text-[12px] text-muted block">
          04 / Contact
        </span>
        <h1 className="font-serif text-[36px] md:text-[52px] font-medium leading-[1.08] tracking-[-0.025em] text-ink">
          Get in touch
        </h1>
        <p className="text-[16px] leading-[1.6] text-secondary max-w-xl">
          Open to Data Scientist, Applied ML, and AI Engineering opportunities
          (graduating {PROFILE.expectedGraduation}), research collaborations,
          and technical inquiries.
        </p>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${PROFILE.email}`}
            className="h-11 px-5 rounded-[10px] bg-ink text-page text-[14px] font-medium inline-flex items-center gap-2 hover:opacity-90 transition-opacity duration-150"
          >
            <Mail size={15} strokeWidth={1.5} />
            <span>Send email</span>
          </a>
          <button
            type="button"
            onClick={handleCopyEmail}
            className="h-11 px-4 rounded-[10px] bg-card border border-strong text-ink text-[14px] font-medium inline-flex items-center gap-2 hover:bg-raised transition-colors duration-150 cursor-pointer"
          >
            {copied ? (
              <>
                <Check size={15} strokeWidth={1.5} className="text-positive" />
                <span>Email copied</span>
              </>
            ) : (
              <>
                <Copy size={15} strokeWidth={1.5} className="text-muted" />
                <span>Copy address</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Channels Directory */}
      <section
        aria-label="Contact channels"
        className="grid grid-cols-1 sm:grid-cols-2 gap-3.5"
      >
        {PROFILE.channels.map((item) => {
          const Icon =
            ICON_MAP[item.name as keyof typeof ICON_MAP] ?? Mail;
          return (
            <a
              key={item.name}
              href={item.url}
              target={item.external ? "_blank" : undefined}
              rel={item.external ? "noopener noreferrer" : undefined}
              className="group rounded-[14px] bg-card border border-hairline hover:border-strong p-4 flex items-center justify-between gap-4 transition-colors duration-150"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-9 h-9 rounded-[8px] bg-raised border border-hairline text-secondary group-hover:text-ink inline-flex items-center justify-center shrink-0 transition-colors duration-150">
                  <Icon size={16} strokeWidth={1.5} />
                </span>
                <div className="min-w-0">
                  <p className="text-[15px] font-medium text-ink">
                    {item.name}
                  </p>
                  <p className="font-mono text-[12px] text-muted truncate">
                    {item.handle}
                  </p>
                </div>
              </div>
              <ArrowUpRight
                size={16}
                strokeWidth={1.5}
                className="text-muted group-hover:text-ink shrink-0 transition-colors duration-150"
              />
            </a>
          );
        })}
      </section>
    </div>
  );
}
