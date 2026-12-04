import Link from "next/link";
import Icon from "../../_components/Icon";
import KidsGrid from "../../_components/KidsGrid";
import { kids } from "../../data/kids";

export default function KidsPage() {
  return (
    <div className="mx-auto w-full max-w-[880px] px-10 pt-[34px] pb-20">
      <div className="mb-[22px] flex items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-[12.5px] font-extrabold tracking-[0.8px] text-coral">
            GESTIÓN
          </p>
          <h1 className="font-display text-[30px] font-semibold text-ink">
            Niños
          </h1>
        </div>
        <Link
          href="/kids/new"
          className="flex items-center gap-2 rounded-[14px] bg-linear-to-b from-cta-from to-cta-to px-[18px] py-[11px] text-[14.5px] font-extrabold text-white shadow-cta"
        >
          <Icon className="size-[17px]" stroke="#fff" strokeWidth={2.4}>
            <path d="M12 5v14M5 12h14" />
          </Icon>
          Agregar niño
        </Link>
      </div>

      <KidsGrid kids={kids}>
        <div className="mb-3.5 flex items-center gap-3">
          <span className="text-[12.5px] font-extrabold tracking-[0.8px] text-ink">
            SALA SOLES
          </span>
          <span className="text-[13px] text-muted">{kids.length} niños</span>
          <span className="h-px flex-1 bg-divider" />
        </div>
      </KidsGrid>
    </div>
  );
}
