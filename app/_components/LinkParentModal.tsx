"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Icon from "./Icon";

export const RELATIONS = ["Mamá", "Papá", "Tutor/a"] as const;
export type Relation = (typeof RELATIONS)[number];

/** Raw values collected by the form; LinkedParentsCard derives the Parent from them. */
export type LinkParentValues = {
  name: string;
  email: string;
  relation: Relation;
};

const LABEL_CLASS =
  "mb-2 block text-[12px] font-extrabold tracking-[0.7px] text-[#94887B]";
const INPUT_CLASS =
  "w-full rounded-[14px] border-[1.5px] border-input-border bg-white px-4 py-[13px] text-[15px] text-ink outline-none placeholder:text-placeholder focus:border-input-border-active";

const INVITE_CODE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

function generateInviteCode(): string {
  let code = "";
  for (let index = 0; index < 5; index += 1) {
    code += INVITE_CODE_CHARS[Math.floor(Math.random() * INVITE_CODE_CHARS.length)];
  }
  return code;
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? fullName;
}

type LinkParentModalProps = {
  open: boolean;
  kidName: string;
  onClose: () => void;
  onSend: (values: LinkParentValues) => void;
};

/**
 * "Vincular padre" modal, faithful to references/pantallas/vincular-padre.dc.html.
 * Closing through the X button, the backdrop or Escape discards the draft.
 */
export default function LinkParentModal({
  open,
  kidName,
  onClose,
  onSend,
}: LinkParentModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [relation, setRelation] = useState<Relation>("Mamá");
  const [code, setCode] = useState("");

  const reset = useCallback(() => {
    setName("");
    setEmail("");
    setRelation("Mamá");
    setCode("");
  }, []);

  const close = useCallback(() => {
    reset();
    onClose();
  }, [onClose, reset]);

  useEffect(() => {
    if (!open) return;
    setCode(generateInviteCode());
  }, [open]);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, close]);

  if (!open) return null;

  const canSend = name.trim().length > 0 && isValidEmail(email);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSend) return;

    onSend({
      name: name.trim(),
      email: email.trim(),
      relation,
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
          aria-labelledby="invite-parent-title"
          onSubmit={handleSubmit}
          className="my-10 w-full max-w-[480px] overflow-hidden rounded-[24px] border border-card-border bg-auth-bg shadow-[0_20px_50px_-24px_rgba(63,54,46,0.35)]"
        >
          <div className="flex items-center justify-between border-b border-card-border px-[26px] py-5">
            <div>
              <h2
                id="invite-parent-title"
                className="font-display text-[18px] font-semibold text-ink"
              >
                Vincular padre
              </h2>
              <p className="text-[13px] text-muted">a {kidName}</p>
            </div>
            <button
              type="button"
              aria-label="Cerrar"
              onClick={close}
              className="flex size-[34px] items-center justify-center rounded-[10px] bg-card-border-soft text-muted-dark transition-colors hover:text-ink"
            >
              <Icon className="size-[18px]" strokeWidth={2.2}>
                <path d="M18 6 6 18M6 6l12 12" />
              </Icon>
            </button>
          </div>

          <div className="px-[26px] py-[22px]">
            <div className="mb-5 flex gap-[11px] rounded-[14px] bg-[#E3ECFB] px-4 py-[13px]">
              <Icon
                className="mt-px size-5 shrink-0"
                stroke="#4E72C8"
                strokeWidth={2}
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4M12 8h.01" />
              </Icon>
              <p className="text-[13.5px] leading-[1.45] text-[#3F5694]">
                Le enviaremos un correo con un código para que active su cuenta.
                Solo verá el feed de {firstName(kidName)}.
              </p>
            </div>

            <label htmlFor="parent-name" className={LABEL_CLASS}>
              NOMBRE DEL PADRE/MADRE
            </label>
            <input
              id="parent-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ej. Diego Fernández"
              className={`${INPUT_CLASS} mb-[18px]`}
            />

            <label htmlFor="parent-email" className={LABEL_CLASS}>
              EMAIL
            </label>
            <input
              id="parent-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="correo@ejemplo.com"
              className={`${INPUT_CLASS} mb-[18px]`}
            />

            <div className="mb-[10px] block text-[12px] font-extrabold tracking-[0.7px] text-[#94887B]">
              PARENTESCO
            </div>
            <div className="mb-5 flex gap-[9px]">
              {RELATIONS.map((option) => {
                const active = option === relation;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setRelation(option)}
                    className={`flex-1 rounded-full border-[1.5px] px-3 py-[11px] text-[14px] font-extrabold transition-colors ${
                      active
                        ? "border-[#9FB8EC] bg-[#CCD8F4] text-[#4E72C8]"
                        : "border-card-border bg-card text-[#6E6359]"
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            <div className="mb-5 rounded-[16px] border-[1.5px] border-dashed border-[#E6D08A] bg-consent-bg px-[18px] py-[18px] text-center">
              <div className="mb-2 text-[12px] font-extrabold tracking-[0.7px] text-[#A88526]">
                CÓDIGO DE INVITACIÓN
              </div>
              <div className="font-display text-[34px] font-semibold tracking-[7px] text-consent-ink">
                {code}
              </div>
              <div className="mt-[6px] text-[13px] text-[#A88526]">
                Vence en 7 días
              </div>
            </div>

            <button
              type="submit"
              disabled={!canSend}
              className="flex w-full items-center justify-center gap-[9px] rounded-[14px] bg-gradient-to-b from-cta-from to-cta-to px-4 py-[14px] text-[15.5px] font-extrabold text-white shadow-auth-cta transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Icon className="size-[19px]" stroke="#fff" strokeWidth={2}>
                <path d="m22 2-7 20-4-9-9-4z" />
                <path d="M22 2 11 13" />
              </Icon>
              Enviar invitación
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
