"use client";

import { useState } from "react";
import Icon from "./Icon";
import LinkParentModal, { type LinkParentValues } from "./LinkParentModal";
import {
  PARENT_STATUS_LABELS,
  PARENT_STATUS_NOTES,
  PARENT_STATUS_STYLES,
  type Parent,
} from "../data/kids";

const PARENT_AVATAR_COLORS = [
  "#C9B6E8",
  "#A9C7E8",
  "#B9DEC4",
  "#F4B8CC",
  "#F4DC8E",
] as const;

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

type LinkedParentsCardProps = {
  kidName: string;
  parents: Parent[];
};

export default function LinkedParentsCard({
  kidName,
  parents,
}: LinkedParentsCardProps) {
  const [linkedParents, setLinkedParents] = useState<Parent[]>(parents);
  const [modalOpen, setModalOpen] = useState(false);

  function handleSend(values: LinkParentValues) {
    const name = values.name.trim();
    const newParent: Parent = {
      name,
      initial: name.charAt(0).toUpperCase(),
      relation: values.relation,
      status: "pending",
      avatar: {
        background:
          PARENT_AVATAR_COLORS[linkedParents.length % PARENT_AVATAR_COLORS.length],
        ink: "#FFFFFF",
      },
    };

    setLinkedParents((current) => [...current, newParent]);
  }

  return (
    <>
      <div className="rounded-[16px] border border-card-border bg-card px-[18px] py-4">
        <div className="mb-3.5 text-[12.5px] font-extrabold tracking-[0.8px] text-label">
          PADRES VINCULADOS
        </div>
        <div className="flex flex-col gap-3.5">
          {linkedParents.map((parent, index) => (
            <ParentRow key={`${parent.name}-${index}`} parent={parent} />
          ))}
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="flex cursor-pointer items-center gap-3 pt-2"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full border-[1.5px] border-dashed border-[#D8CBBA] text-photo-ink">
              <Icon className="size-[18px]" strokeWidth={2.2}>
                <path d="M12 5v14M5 12h14" />
              </Icon>
            </span>
            <span className="text-[14.5px] font-extrabold text-coral-dark">
              Vincular otro padre
            </span>
          </button>
        </div>
      </div>

      {modalOpen && (
        <LinkParentModal
          open={modalOpen}
          kidName={kidName}
          onClose={() => setModalOpen(false)}
          onSend={handleSend}
        />
      )}
    </>
  );
}
