"use client";

import Link from "next/link";
import { useState } from "react";
import AddKidModal, { type AddKidValues, type Room } from "./AddKidModal";
import Icon from "./Icon";
import { parentCountLabel, type Kid } from "../data/kids";

export type { Room };

export type AddedKid = {
  name: string;
  initial: string;
  avatar: { background: string; ink: string };
  ageYears: number;
  room: Room;
  /** "MANÍ" — first allergy in uppercase. */
  allergyBadge?: string;
  notes?: string;
};

/** Tint for the allergy badge, e.g. "MANÍ" / "LACTOSA". */
const ALLERGY_BADGE = { background: "#FBD8CC", ink: "#D9684A" };
/** Tint for the "VINCULAR" badge shown on kids without linked parents. */
const LINK_BADGE = { background: "#F9D2DE", ink: "#C56486" };

/** Avatar palette for added kids, cycled by insertion order. */
const AVATAR_PALETTE = [
  { background: "#A9D9E8", ink: "#1F7A93" },
  { background: "#F4B8CC", ink: "#C44A7A" },
  { background: "#B9DEC4", ink: "#3E8B62" },
  { background: "#F4DC8E", ink: "#9A7B1E" },
  { background: "#C9B6E8", ink: "#7B5FC0" },
];

const SECTION_ROOMS: Room[] = ["Soles", "Lunas", "Estrellas"];

/** Completed years between an `yyyy-mm-dd` date and today. */
function yearsSince(isoDate: string): number {
  const birth = new Date(`${isoDate}T00:00:00`);
  const today = new Date();

  let age = today.getFullYear() - birth.getFullYear();
  const monthDelta = today.getMonth() - birth.getMonth();
  if (monthDelta < 0 || (monthDelta === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }

  return Math.max(age, 0);
}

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

/** In-memory kid: same card, no link (there is no detail route for it). */
function AddedKidCard({ kid }: { kid: AddedKid }) {
  return (
    <div className="flex min-w-0 items-center gap-3.5 rounded-[18px] border border-card-border bg-card p-4 shadow-kid">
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
          {kid.ageYears} años · sin padres vinculados
        </span>
      </span>
      {kid.allergyBadge ? (
        <span
          style={{
            backgroundColor: ALLERGY_BADGE.background,
            color: ALLERGY_BADGE.ink,
          }}
          className="shrink-0 rounded-full px-[9px] py-[5px] text-[11px] font-extrabold"
        >
          {kid.allergyBadge}
        </span>
      ) : (
        <Icon className="size-[18px] shrink-0 text-[#CBB89F]" strokeWidth={2.2}>
          <path d="m9 18 6-6-6-6" />
        </Icon>
      )}
    </div>
  );
}

/**
 * `/kids` client view: header, search, one section per room and the
 * "Agregar niño" modal. Added kids live only in React state.
 */
export default function KidsView({ kids }: { kids: Kid[] }) {
  const [query, setQuery] = useState("");
  const [addedKids, setAddedKids] = useState<AddedKid[]>([]);
  const [modalOpen, setModalOpen] = useState(false);

  const normalizedQuery = query.trim().toLowerCase();
  const matchesQuery = (name: string) =>
    !normalizedQuery || name.toLowerCase().includes(normalizedQuery);

  const sections = SECTION_ROOMS.map((room) => {
    const staticKids = kids.filter(
      (kid) => kid.room === room && matchesQuery(kid.name),
    );
    const roomKids = addedKids.filter(
      (kid) => kid.room === room && matchesQuery(kid.name),
    );

    return { room, staticKids, roomKids, total: staticKids.length + roomKids.length };
  }).filter(
    ({ room, total }) => (room === "Soles" && !normalizedQuery) || total > 0,
  );

  function handleSave(values: AddKidValues) {
    const firstAllergy = values.allergies
      .split(",")
      .map((label) => label.trim())
      .filter(Boolean)[0];
    const avatar = AVATAR_PALETTE[addedKids.length % AVATAR_PALETTE.length];

    setAddedKids((current) => [
      ...current,
      {
        name: values.name,
        initial: values.name.charAt(0).toUpperCase(),
        avatar,
        ageYears: yearsSince(values.birthDate),
        room: values.room,
        allergyBadge: firstAllergy ? firstAllergy.toUpperCase() : undefined,
        notes: values.notes || undefined,
      },
    ]);
    setModalOpen(false);
  }

  return (
    <>
      <div className="mb-[22px] flex items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-[12.5px] font-extrabold tracking-[0.8px] text-coral">
            GESTIÓN
          </p>
          <h1 className="font-display text-[30px] font-semibold text-ink">
            Niños
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 rounded-[14px] bg-linear-to-b from-cta-from to-cta-to px-[18px] py-[11px] text-[14.5px] font-extrabold text-white shadow-cta"
        >
          <Icon className="size-[17px]" stroke="#fff" strokeWidth={2.4}>
            <path d="M12 5v14M5 12h14" />
          </Icon>
          Agregar niño
        </button>
      </div>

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

      {sections.map((section) => (
        <section key={section.room} className="mb-[22px] last:mb-0">
          <div className="mb-3.5 flex items-center gap-3">
            <span className="text-[12.5px] font-extrabold tracking-[0.8px] text-ink">
              SALA {section.room.toUpperCase()}
            </span>
            <span className="text-[13px] text-muted">{section.total} niños</span>
            <span className="h-px flex-1 bg-divider" />
          </div>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {section.staticKids.map((kid) => (
              <KidCard key={kid.id} kid={kid} />
            ))}
            {section.roomKids.map((kid, index) => (
              <AddedKidCard key={`added-${kid.name}-${index}`} kid={kid} />
            ))}
          </div>
        </section>
      ))}

      <AddKidModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      />
    </>
  );
}
