import type { Metadata } from "next";
import Link from "next/link";
import Icon from "../../_components/Icon";
import ConsentCheckbox from "../_components/ConsentCheckbox";

export const metadata: Metadata = {
  title: "Activar cuenta · OpenDayCare",
};

export default function ActivatePage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-auth-bg p-6 leading-[normal] md:p-10">
      <div className="w-full max-w-[440px]">
        <div className="mb-[22px] flex size-[58px] items-center justify-center rounded-[18px] bg-linear-[155deg] from-logo-from to-accent shadow-auth-icon">
          <Icon className="size-[30px]" stroke="#fff" strokeWidth={2.2}>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </Icon>
        </div>
        <h1 className="mb-[8px] font-display text-[32px] leading-[1.15] font-semibold text-ink">
          Bienvenida a OpenDayCare
        </h1>
        <p className="mb-[26px] text-[15.5px] leading-[1.55] text-muted-dark">
          Te invitaron a seguir el día de tu hijo. Creá tu contraseña para
          activar la cuenta.
        </p>

        <div className="mb-[22px] flex items-center gap-[14px] rounded-[16px] border-[1.5px] border-input-border bg-white px-4 py-[14px]">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-child font-display text-[19px] font-semibold text-child-ink">
            M
          </span>
          <div>
            <div className="text-[13px] text-muted-dark">
              Te invitaron a seguir a
            </div>
            <div className="font-display text-[17px] font-semibold text-ink">
              Mateo · Sala Soles
            </div>
          </div>
        </div>

        <label
          htmlFor="code"
          className="mb-2 block text-[12px] font-bold tracking-[0.7px] text-muted-dark"
        >
          CÓDIGO DE INVITACIÓN
        </label>
        <input
          id="code"
          defaultValue="7K4P9"
          className="mb-[18px] w-full rounded-[14px] border-[1.5px] border-input-border bg-white px-4 py-[14px] font-display text-[18px] font-bold tracking-[3px] text-ink outline-none"
        />

        <label
          htmlFor="email"
          className="mb-2 block text-[12px] font-bold tracking-[0.7px] text-muted-dark"
        >
          EMAIL
        </label>
        <input
          id="email"
          type="email"
          defaultValue="lucia.fernandez@gmail.com"
          className="mb-[18px] w-full rounded-[14px] border-[1.5px] border-input-border bg-white px-4 py-[14px] text-[15px] text-ink outline-none"
        />

        <label
          htmlFor="password"
          className="mb-2 block text-[12px] font-bold tracking-[0.7px] text-muted-dark"
        >
          CREAR CONTRASEÑA
        </label>
        <input
          id="password"
          type="password"
          defaultValue="contraseña"
          className="mb-[18px] w-full rounded-[14px] border-[1.5px] border-input-border-active bg-white px-4 py-[14px] text-[15px] text-ink outline-none"
        />

        <ConsentCheckbox />

        <Link
          href="/"
          className="block w-full rounded-[15px] bg-linear-to-b from-cta-from to-cta-to px-[15px] py-[15px] text-center text-[16px] font-extrabold text-white shadow-auth-cta"
        >
          Activar mi cuenta
        </Link>

        <p className="mt-[22px] text-center text-[14.5px] text-muted-dark">
          ¿Ya tenés cuenta?{" "}
          <Link href="/auth/login" className="font-extrabold text-coral-dark">
            Iniciar sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
