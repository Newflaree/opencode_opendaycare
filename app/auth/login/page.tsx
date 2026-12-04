import type { Metadata } from "next";
import Link from "next/link";
import Icon from "../../_components/Icon";

export const metadata: Metadata = {
  title: "Iniciar sesión · OpenDayCare",
};

export default function LoginPage() {
  return (
    <div className="grid min-h-screen grid-cols-1 bg-auth-bg leading-[normal] md:grid-cols-[1.05fr_1fr]">
      {/* Branding panel (hidden on mobile) */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-linear-[155deg,var(--color-brand-from)_0%,var(--color-brand-mid)_45%,var(--color-brand-to)_100%] px-[60px] py-[56px] text-white md:flex">
        {/* Decorative circles */}
        <div className="absolute -top-[140px] -right-[120px] size-[420px] rounded-full bg-white/12" />
        <div className="absolute -bottom-[110px] -left-[80px] size-[300px] rounded-full bg-white/10" />

        <div className="relative flex items-center gap-[13px]">
          <div className="flex size-[46px] items-center justify-center rounded-[14px] bg-white/22">
            <Icon className="size-[26px]" stroke="#fff" strokeWidth={2.2}>
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </Icon>
          </div>
          <span className="font-display text-[21px] font-semibold tracking-[0.5px]">
            OpenDayCare
          </span>
        </div>

        <div className="relative">
          <h1 className="mb-[18px] font-display text-[42px] leading-[1.12] font-semibold">
            El día de cada niño,{" "}
            <span className="block">compartido con su familia.</span>
          </h1>
          <p className="max-w-[430px] text-[17px] leading-[1.6] text-white/92">
            Publicá momentos, gestioná las salas y mantené a las familias
            cerca, desde un solo lugar.
          </p>
        </div>

        <div className="relative text-[14px] text-white/90">
          🌿 Guardería Sala Soles
        </div>
      </div>

      {/* Login form */}
      <div className="flex items-center justify-center p-10">
        <div className="w-full max-w-[392px]">
          <h2 className="mb-[6px] font-display text-[30px] font-semibold text-ink">
            Iniciar sesión
          </h2>
          <p className="mb-[28px] text-[15px] text-muted-dark">
            Ingresá para ver el día de hoy.
          </p>

          <label
            htmlFor="email"
            className="mb-2 block text-[12px] font-bold tracking-[0.7px] text-muted-dark"
          >
            EMAIL
          </label>
          <input
            id="email"
            type="email"
            defaultValue="caro@opendaycare.com"
            className="mb-[18px] w-full rounded-[14px] border-[1.5px] border-input-border bg-white px-4 py-[14px] text-[15px] text-ink outline-none"
          />

          <label
            htmlFor="password"
            className="mb-2 block text-[12px] font-bold tracking-[0.7px] text-muted-dark"
          >
            CONTRASEÑA
          </label>
          <input
            id="password"
            type="password"
            placeholder="••••••••"
            className="mb-[10px] w-full rounded-[14px] border-[1.5px] border-input-border bg-white px-4 py-[14px] text-[15px] text-ink outline-none placeholder:text-placeholder"
          />

          <div className="mb-[20px] text-right">
            <span className="cursor-pointer text-[13.5px] font-bold text-coral-dark">
              ¿Olvidaste tu contraseña?
            </span>
          </div>

          <Link
            href="/"
            className="block w-full rounded-[15px] bg-linear-to-b from-cta-from to-cta-to px-[15px] py-[15px] text-center text-[16px] font-extrabold text-white shadow-auth-cta"
          >
            Iniciar sesión
          </Link>

          <p className="mt-[24px] text-center text-[14.5px] text-muted-dark">
            ¿Te invitó la guardería?{" "}
            <Link
              href="/auth/activate"
              className="font-extrabold text-coral-dark"
            >
              Activá tu cuenta
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
