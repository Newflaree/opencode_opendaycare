"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Icon from "./Icon";

export const ROOMS = ["Soles", "Lunas", "Estrellas"] as const;
export type Room = (typeof ROOMS)[number];

/** Raw values collected by the form; KidsView derives the AddedKid from them. */
export type AddKidValues = {
  name: string;
  /** Native date input value, `yyyy-mm-dd`. */
  birthDate: string;
  room: Room;
  /** Comma-separated labels, e.g. "Maní, Lactosa". */
  allergies: string;
  notes: string;
};

const LABEL_CLASS =
  "mb-2 block text-[12px] font-extrabold tracking-[0.7px] text-muted-dark";
const INPUT_CLASS =
  "w-full rounded-[14px] border-[1.5px] border-input-border bg-white px-4 py-[13px] text-[15px] text-ink outline-none placeholder:text-placeholder focus:border-input-border-active";

type AddKidModalProps = {
  open: boolean;
  onClose: () => void;
  onSave: (values: AddKidValues) => void;
};

/**
 * "Agregar niño" modal, faithful to references/pantallas/agregar-nino.dc.html.
 * Closing through Cancelar, the backdrop or Escape discards the draft.
 */
export default function AddKidModal({
  open,
  onClose,
  onSave,
}: AddKidModalProps) {
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [room, setRoom] = useState<Room>("Soles");
  const [allergies, setAllergies] = useState("");
  const [notes, setNotes] = useState("");

  const close = useCallback(() => {
    setName("");
    setBirthDate("");
    setRoom("Soles");
    setAllergies("");
    setNotes("");
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, close]);

  if (!open) return null;

  const canSave = name.trim().length > 0 && birthDate.length > 0;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSave) return;

    onSave({
      name: name.trim(),
      birthDate,
      room,
      allergies: allergies.trim(),
      notes: notes.trim(),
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
          aria-labelledby="add-kid-title"
          onSubmit={handleSubmit}
          className="my-10 w-full max-w-[520px] overflow-hidden rounded-[24px] border border-card-border bg-auth-bg shadow-[0_20px_50px_-24px_rgba(63,54,46,0.35)]"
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
              id="add-kid-title"
              className="font-display text-[18px] font-semibold text-ink"
            >
              Agregar niño
            </h2>
            <button
              type="submit"
              disabled={!canSave}
              className="text-[15px] font-extrabold text-coral transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
            >
              Guardar
            </button>
          </div>

          <div className="px-[26px] py-6">
            <label htmlFor="kid-name" className={LABEL_CLASS}>
              NOMBRE COMPLETO
            </label>
            <input
              id="kid-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ej. Martina López"
              className={`${INPUT_CLASS} mb-[18px]`}
            />

            <div className="mb-[18px] grid grid-cols-1 gap-[14px] sm:grid-cols-2">
              <div className="min-w-0">
                <label htmlFor="kid-birth-date" className={LABEL_CLASS}>
                  FECHA DE NACIMIENTO
                </label>
                <input
                  id="kid-birth-date"
                  type="date"
                  value={birthDate}
                  onChange={(event) => setBirthDate(event.target.value)}
                  className={`${INPUT_CLASS} [color-scheme:light]`}
                />
              </div>
              <div className="min-w-0">
                <label htmlFor="kid-room" className={LABEL_CLASS}>
                  SALA
                </label>
                <div className="relative">
                  <select
                    id="kid-room"
                    value={room}
                    onChange={(event) => setRoom(event.target.value as Room)}
                    className={`${INPUT_CLASS} appearance-none pr-10 font-bold`}
                  >
                    {ROOMS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  <Icon
                    className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-photo-ink"
                    strokeWidth={2.2}
                  >
                    <path d="m6 9 6 6 6-6" />
                  </Icon>
                </div>
              </div>
            </div>

            <label htmlFor="kid-allergies" className={LABEL_CLASS}>
              ALERGIAS (ETIQUETAS)
            </label>
            <input
              id="kid-allergies"
              type="text"
              value={allergies}
              onChange={(event) => setAllergies(event.target.value)}
              placeholder="Ej. Maní, Lactosa"
              className={`${INPUT_CLASS} mb-[18px]`}
            />

            <label htmlFor="kid-notes" className={LABEL_CLASS}>
              NOTAS MÉDICAS
            </label>
            <textarea
              id="kid-notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Indicaciones, medicación, contactos…"
              className={`${INPUT_CLASS} min-h-[90px] resize-y leading-[1.5]`}
            />
          </div>
        </form>
      </div>
    </div>
  );
}
