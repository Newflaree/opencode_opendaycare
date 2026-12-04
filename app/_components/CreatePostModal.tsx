"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { Kid } from "../data/kids";
import type { Post, PostType } from "../data/posts";
import Icon from "./Icon";

/** Post assembled by the modal; the provider adds the id. */
export type NewPost = Omit<Post, "id">;

const LABEL_CLASS =
  "mb-2.5 block text-[12px] font-extrabold tracking-[0.7px] text-muted-dark";
const KID_CHIP_CLASS =
  "flex items-center gap-2 rounded-full border-[1.5px] py-1.5 pr-3.5 pl-1.5 text-[14px] font-bold";
const ROOM_CHIP_CLASS =
  "rounded-full border-[1.5px] px-4 py-1.5 text-[14px] font-bold";

type TypeChip = {
  type: PostType;
  label: string;
  background: string;
  color: string;
};

/** Chip colors from the TIPO section of crear-publicacion.dc.html. */
const TYPE_CHIPS: TypeChip[] = [
  { type: "meal", label: "Comida", background: "#9A7B1E", color: "#FFFFFF" },
  { type: "nap", label: "Siesta", background: "#E7DCF6", color: "#7B5FC0" },
  { type: "activity", label: "Actividad", background: "#2E89A6", color: "#FFFFFF" },
  { type: "achievement", label: "Logro", background: "#CFEBD8", color: "#3E9B6C" },
  { type: "mood", label: "Ánimo", background: "#F9D2DE", color: "#C56486" },
  { type: "photo", label: "Foto", background: "#FBD8CC", color: "#D9684A" },
  { type: "announcement", label: "Anuncio", background: "#CCD8F4", color: "#4E72C8" },
];

function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? fullName;
}

function audienceLabel(selectedKids: Kid[]): string {
  const names = selectedKids.map((kid) => firstName(kid.name));
  if (names.length === 0) return "toda la sala";
  if (names.length === 1) return `familia de ${names[0]}`;
  return `familia de ${names.slice(0, -1).join(", ")} y ${names[names.length - 1]}`;
}

type CreatePostModalProps = {
  open: boolean;
  kids: Kid[];
  onClose: () => void;
  onPublish: (post: NewPost) => void;
};

/**
 * "Nueva publicación" modal, faithful to
 * references/pantallas/crear-publicacion.dc.html.
 * Closing through Cancelar, the backdrop or Escape discards the draft.
 */
export default function CreatePostModal({
  open,
  kids,
  onClose,
  onPublish,
}: CreatePostModalProps) {
  const defaultKidId =
    kids.find((kid) => kid.id === "mateo-fernandez")?.id ?? kids[0]?.id;

  const [selectedKidIds, setSelectedKidIds] = useState<string[]>(
    defaultKidId ? [defaultKidId] : [],
  );
  const [allRoom, setAllRoom] = useState(false);
  const [type, setType] = useState<PostType>("meal");
  const [body, setBody] = useState("");

  const reset = useCallback(() => {
    setSelectedKidIds(defaultKidId ? [defaultKidId] : []);
    setAllRoom(false);
    setType("meal");
    setBody("");
  }, [defaultKidId]);

  const close = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, close]);

  if (!open) return null;

  const canPublish = body.trim().length > 0;

  function toggleKid(kidId: string) {
    if (allRoom) {
      setAllRoom(false);
      setSelectedKidIds([kidId]);
      return;
    }

    setSelectedKidIds((current) => {
      if (!current.includes(kidId)) return [...current, kidId];
      // Keep at least one recipient selected.
      return current.length === 1
        ? current
        : current.filter((id) => id !== kidId);
    });
  }

  function selectAllRoom() {
    setAllRoom(true);
    setSelectedKidIds([]);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canPublish) return;

    const selectedKids = selectedKidIds
      .map((id) => kids.find((kid) => kid.id === id))
      .filter((kid): kid is Kid => Boolean(kid));
    const [firstKid] = selectedKids;

    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes(),
    ).padStart(2, "0")}`;

    onPublish({
      type,
      author:
        !allRoom && firstKid
          ? { name: firstName(firstKid.name), initial: firstKid.initial }
          : { name: "Anuncio general", initial: "" },
      time,
      audience: allRoom ? "toda la sala" : audienceLabel(selectedKids),
      body: body.trim(),
      likes: 0,
      comments: 0,
    });
    close();
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-ink/45">
      <div
        className="flex min-h-full items-center justify-center p-6"
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <form
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-post-title"
          onSubmit={handleSubmit}
          className="my-10 w-full max-w-[580px] overflow-hidden rounded-[24px] border border-card-border bg-auth-bg shadow-[0_20px_50px_-24px_rgba(63,54,46,0.35)]"
        >
          <div className="flex items-center justify-between gap-4 border-b border-card-border px-[26px] py-5">
            <button
              type="button"
              onClick={close}
              className="text-[15px] font-bold text-muted-dark transition-colors hover:text-ink"
            >
              Cancelar
            </button>
            <h2
              id="create-post-title"
              className="font-display text-[18px] font-semibold text-ink"
            >
              Nueva publicación
            </h2>
            <button
              type="submit"
              disabled={!canPublish}
              className="text-[15px] font-extrabold text-coral transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
            >
              Publicar
            </button>
          </div>

          <div className="px-[26px] py-6">
            <span className={LABEL_CLASS}>PARA</span>
            <div className="mb-[22px] flex flex-wrap gap-[9px]">
              {kids.map((kid) => {
                const active = !allRoom && selectedKidIds.includes(kid.id);
                return (
                  <button
                    key={kid.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleKid(kid.id)}
                    style={{
                      borderColor: active ? "#3F362E" : "#ECE0D0",
                      backgroundColor: active ? "#3F362E" : "#FFFDF9",
                      color: active ? "#FFFFFF" : "#6E6359",
                    }}
                    className={KID_CHIP_CLASS}
                  >
                    <span
                      style={{
                        backgroundColor: kid.avatar.background,
                        color: kid.avatar.ink,
                      }}
                      className="flex size-[26px] shrink-0 items-center justify-center rounded-full font-display text-[13px] font-semibold"
                    >
                      {kid.initial}
                    </span>
                    {firstName(kid.name)}
                  </button>
                );
              })}
              <button
                type="button"
                aria-pressed={allRoom}
                onClick={selectAllRoom}
                style={{
                  borderColor: allRoom ? "#3F362E" : "#ECE0D0",
                  backgroundColor: allRoom ? "#3F362E" : "#FFFDF9",
                  color: allRoom ? "#FFFFFF" : "#6E6359",
                }}
                className={ROOM_CHIP_CLASS}
              >
                Toda la sala
              </button>
            </div>

            <span className={LABEL_CLASS}>TIPO</span>
            <div className="mb-[22px] flex flex-wrap gap-[9px]">
              {TYPE_CHIPS.map((chip) => {
                const active = type === chip.type;
                return (
                  <button
                    key={chip.type}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setType(chip.type)}
                    style={{
                      backgroundColor: chip.background,
                      color: chip.color,
                      opacity: active ? 1 : 0.55,
                    }}
                    className="rounded-full px-4 py-2 text-[13.5px] font-extrabold"
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            <label htmlFor="post-description" className={LABEL_CLASS}>
              DESCRIPCIÓN
            </label>
            <textarea
              id="post-description"
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder="Contá cómo le fue hoy…"
              className="mb-[22px] min-h-[120px] w-full resize-y rounded-[14px] border-[1.5px] border-input-border bg-white px-4 py-[14px] text-[15px] leading-[1.5] text-ink outline-none placeholder:text-placeholder focus:border-input-border-active"
            />

            <span className={LABEL_CLASS}>FOTOS</span>
            <div className="flex gap-3">
              <div className="flex size-24 items-center justify-center rounded-[14px] border border-card-border bg-[#F4ECE1] text-[#CBB89F]">
                <Icon className="size-[26px]" strokeWidth={1.7}>
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="9" cy="9" r="2" />
                  <path d="m21 15-3.6-3.6a2 2 0 0 0-2.8 0L6 21" />
                </Icon>
              </div>
              <div className="flex size-24 flex-col items-center justify-center gap-1.5 rounded-[14px] border-[1.5px] border-dashed border-photo-border bg-[#F4ECE1] text-photo-ink">
                <Icon className="size-[22px]" stroke="#C5503A">
                  <path d="M12 5v14M5 12h14" />
                </Icon>
                <span className="text-[12px]">Agregar</span>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
