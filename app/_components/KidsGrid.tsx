"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import Icon from "./Icon";
import { parentCountLabel, type Kid } from "../data/kids";

/** Tint for the allergy badge, e.g. "MANÍ" / "LACTOSA". */
const ALLERGY_BADGE = { background: "#FBD8CC", ink: "#D9684A" };
/** Tint for the "VINCULAR" badge shown on kids without linked parents. */
const LINK_BADGE = { background: "#F9D2DE", ink: "#C56486" };

function KidCard({ kid }: { kid: Kid }) {
  const badge = kid.allergy
    ? { ...ALLERGY_BADGE, label: kid.allergy.badge }
    : kid.parents.length === 0
      ? { ...LINK_BADGE, label: "VINCULAR" }
      : null;

  return (
    <Link
      href={`/kids/${kid.id}`}
      className="flex min-w-0 items-center gap-3.5 rounded-[18px] border border-card-border bg-card p-4 shadow-kid transition duration-150 hover:border-[#F2A78E] hover:-translate-y-0.5"
    >
      <span
        style={{
          backgroundColor: kid.avatar.background,
          color: kid.avatar.ink,
        }}
        className="flex size-12 shrink-0 items-center justify-center rounded-full font-display text-[19px] font-semibold"
      >
        {kid.initial}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-[16px] font-semibold text-ink">
          {kid.name}
        </span>
        <span className="block text-[13px] text-muted">
          {kid.ageYears} años · {parentCountLabel(kid.parents)}
        </span>
      </span>
      {badge ? (
        <span
          style={{ backgroundColor: badge.background, color: badge.ink }}
          className="shrink-0 rounded-full px-[9px] py-[5px] text-[11px] font-extrabold"
        >
          {badge.label}
        </span>
      ) : (
        <Icon className="size-[18px] shrink-0 text-[#CBB89F]" strokeWidth={2.2}>
          <path d="m9 18 6-6-6-6" />
        </Icon>
      )}
    </Link>
  );
}

/**
 * Search input plus the filtered kid cards. `children` is rendered between
 * the input and the grid so the page can place the room divider there,
 * matching the mockup order.
 */
export default function KidsGrid({
  kids,
  children,
}: {
  kids: Kid[];
  children?: ReactNode;
}) {
  const [query, setQuery] = useState("");

  const normalizedQuery = query.trim().toLowerCase();
  const filteredKids = normalizedQuery
    ? kids.filter((kid) => kid.name.toLowerCase().includes(normalizedQuery))
    : kids;

  return (
    <>
      <div className="mb-[22px] flex items-center gap-[11px] rounded-[14px] border border-card-border bg-card px-4 py-3">
        <Icon className="size-[18px] text-photo-ink">
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.3-4.3" />
        </Icon>
        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar niño…"
          className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-[#B6A99B]"
        />
      </div>

      {children}

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
        {filteredKids.map((kid) => (
          <KidCard key={kid.id} kid={kid} />
        ))}
      </div>
    </>
  );
}
