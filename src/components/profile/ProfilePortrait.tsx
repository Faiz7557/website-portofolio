"use client";

import Image from "next/image";
import { MapPin } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { PROFILE } from "@/data/profile";

export default function ProfilePortrait() {
  const { theme } = useTheme();
  const portraitSrc =
    theme === "dark" ? PROFILE.portraitDark : PROFILE.portraitLight;

  return (
    <div className="rounded-[16px] bg-card border border-hairline p-2">
      <div className="relative w-full aspect-[4/5] rounded-[8px] overflow-hidden bg-raised">
        <Image
          src={portraitSrc}
          alt={PROFILE.name}
          fill
          priority
          sizes="(max-width: 1024px) 380px, 380px"
          className="object-cover object-top"
        />
      </div>
      <div className="px-2.5 pt-3 pb-1.5 flex items-center justify-between gap-2 text-[13px]">
        <span className="font-medium text-ink">{PROFILE.name}</span>
        <span className="font-mono text-[12px] text-muted inline-flex items-center gap-1">
          <MapPin size={13} strokeWidth={1.5} />
          Surabaya, ID
        </span>
      </div>
    </div>
  );
}
