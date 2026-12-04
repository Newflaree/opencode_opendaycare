import Link from "next/link";
import { notFound } from "next/navigation";
import Icon from "../../../_components/Icon";
import {
  kids,
  PARENT_STATUS_LABELS,
  PARENT_STATUS_NOTES,
  PARENT_STATUS_STYLES,
  type Kid,
  type Parent,
} from "../../../data/kids";

export function generateStaticParams() {
  return kids.map((kid) => ({ id: kid.id }));
}

function AllergyCard({ allergy }: { allergy: NonNullable<Kid["allergy"]> }) {
  return (
    <div className="flex gap-3.5 rounded-[16px] bg-[#FBDAD6] px-[18px] py-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-[11px] bg-[#F4A8A0]">
        <Icon className="size-[22px]" stroke="#fff" strokeWidth={2.2}>
          <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
          <path d="M12 9v4M12 17h.01" />
        </Icon>
      </span>
      <div>
        <div className="mb-0.5 text-[15px] font-extrabold text-[#C5413A]">
          Alergias y notas
        </div>
        <div className="text-[14.5px] leading-[1.5] text-[#B25249]">
          {allergy.notes}
        </div>
      </div>
    </div>
  );
}

function InfoCard({ kid }: { kid: Kid }) {
  const rows = [
    { label: "Fecha de nacimiento", value: kid.birthDate },
    { label: "Sala", value: kid.room },
    { label: "Ingreso", value: kid.enrolled },
  ];

  return (
    <div className="overflow-hidden rounded-[16px] border border-card-border bg-card">
      {rows.map((row, index) => (
        <div
          key={row.label}
          className={`flex justify-between px-[18px] py-[15px] ${
            index < rows.length - 1 ? "border-b border-card-border-soft" : ""
          }`}
        >
          <span className="text-[14.5px] text-muted-dark">{row.label}</span>
          <span className="text-[14.5px] font-extrabold text-ink">
            {row.value}
          </span>
        </div>
      ))}
    </div>
  );
}

function ParentRow({ parent }: { parent: Parent }) {
  const statusStyle = PARENT_STATUS_STYLES[parent.status];

  return (
    <div className="flex items-center gap-3">
      <span
        style={{
          backgroundColor: parent.avatar.background,
          color: parent.avatar.ink,
        }}
        className="flex size-10 shrink-0 items-center justify-center rounded-full font-display text-[16px] font-semibold"
      >
        {parent.initial}
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[14.5px] font-extrabold text-ink">{parent.name}</div>
        <div className="text-[12.5px] text-muted">
          {parent.relation} · {PARENT_STATUS_NOTES[parent.status]}
        </div>
      </div>
      <span
        style={{
          backgroundColor: statusStyle.badge.background,
          color: statusStyle.badge.ink,
        }}
        className="shrink-0 rounded-full px-[9px] py-1 text-[10.5px] font-extrabold"
      >
        {PARENT_STATUS_LABELS[parent.status]}
      </span>
    </div>
  );
}

export const instant = false;

export default async function KidDetailPage({
  params,
}: PageProps<"/kids/[id]">) {
  const { id } = await params;
  const kid = kids.find((kid) => kid.id === id);
  if (!kid) notFound();

  return (
    <div className="mx-auto w-full max-w-[820px] px-10 pt-[34px] pb-20">
      <Link
        href="/kids"
        className="mb-5 flex items-center gap-[7px] text-sm font-bold text-muted-dark"
      >
        <Icon className="size-[18px]" strokeWidth={2.2}>
          <path d="m15 18-6-6 6-6" />
        </Icon>
        Volver a Niños
      </Link>

      <div className="flex flex-wrap items-start gap-[26px]">
        <div className="flex min-w-[300px] flex-1 flex-col gap-[18px]">
          <div className="flex items-center gap-[18px]">
            <span
              style={{
                backgroundColor: kid.avatar.background,
                color: kid.avatar.ink,
              }}
              className="flex size-[84px] shrink-0 items-center justify-center rounded-full font-display text-[34px] font-semibold"
            >
              {kid.initial}
            </span>
            <div className="flex-1">
              <h1 className="font-display text-[28px] font-semibold text-ink">
                {kid.name}
              </h1>
              <p className="mt-[3px] text-[15px] text-muted-dark">
                {kid.ageYears} años · Sala {kid.room}
              </p>
            </div>
            <Link
              href={`/kids/${kid.id}/edit`}
              className="rounded-[12px] border-[1.5px] border-card-border bg-card px-4 py-[9px] text-sm font-bold text-nav-inactive"
            >
              Editar
            </Link>
          </div>

          {kid.allergy && <AllergyCard allergy={kid.allergy} />}

          <InfoCard kid={kid} />
        </div>

        <div className="flex w-[300px] flex-none flex-col gap-3.5">
          <Link
            href={`/kids/${kid.id}/day-summary`}
            className="flex w-full items-center justify-center gap-[9px] rounded-[14px] bg-ink px-3 py-[13px] text-[15px] font-extrabold text-white"
          >
            <Icon className="size-[18px]" stroke="#fff">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </Icon>
            Resumen del día
          </Link>

          <div className="rounded-[16px] border border-card-border bg-card px-[18px] py-4">
            <div className="mb-3.5 text-[12.5px] font-extrabold tracking-[0.8px] text-label">
              PADRES VINCULADOS
            </div>
            <div className="flex flex-col gap-3.5">
              {kid.parents.map((parent) => (
                <ParentRow key={parent.name} parent={parent} />
              ))}
              <Link
                href={`/kids/${kid.id}/link-parent`}
                className="flex items-center gap-3 pt-2"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full border-[1.5px] border-dashed border-[#D8CBBA] text-photo-ink">
                  <Icon className="size-[18px]" strokeWidth={2.2}>
                    <path d="M12 5v14M5 12h14" />
                  </Icon>
                </span>
                <span className="text-[14.5px] font-extrabold text-coral-dark">
                  Vincular otro padre
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
