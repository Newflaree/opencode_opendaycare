/**
 * Static kids data, matching references/pantallas/ninos.dc.html and
 * references/pantallas/perfil-nino.dc.html. Mateo is verbatim from the
 * mockups; the other seven kids have coherent invented details.
 * Ready to be swapped for a database source in a future spec.
 */

export type ParentStatus = "active" | "pending";

export type Parent = {
  name: string; // "Lucía Fernández"
  initial: string; // "L"
  /** Visible label: "Mamá" · "Papá" */
  relation: string;
  status: ParentStatus;
  avatar: { background: string; ink: string };
};

export type Kid = {
  id: string; // "mateo-fernandez" → route /kids/[id]
  name: string;
  initial: string;
  avatar: { background: string; ink: string };
  ageYears: number;
  /** Visible label: "12 mar 2022" */
  birthDate: string;
  /** "Soles" */
  room: string;
  /** Visible label: "feb 2025" */
  enrolled: string;
  /** badge: "MANÍ" | "LACTOSA" */
  allergy?: { badge: string; notes: string };
  parents: Parent[];
};

/** Card line "3 años · 2 padres vinculados", derived from the data. */
export function parentCountLabel(parents: Parent[]): string {
  if (parents.length === 0) return "sin padres vinculados";
  if (parents.length === 1) return "1 padre vinculado";
  return `${parents.length} padres vinculados`;
}

/** Visible badge label per parent status. */
export const PARENT_STATUS_LABELS: Record<ParentStatus, string> = {
  active: "ACTIVA",
  pending: "PENDIENTE",
};

/** Sub-line note per parent status, shown after the relation. */
export const PARENT_STATUS_NOTES: Record<ParentStatus, string> = {
  active: "activa",
  pending: "invitación enviada",
};

export type ParentStatusStyle = {
  /** Badge colors. */
  badge: { background: string; ink: string };
};

/** Badge colors per parent status, from the mockup. */
export const PARENT_STATUS_STYLES: Record<ParentStatus, ParentStatusStyle> = {
  active: { badge: { background: "#CFEBD8", ink: "#3E9B6C" } },
  pending: { badge: { background: "#F7E7A6", ink: "#9A7B1E" } },
};

export const kids: Kid[] = [
  {
    id: "mateo-fernandez",
    name: "Mateo Fernández",
    initial: "M",
    avatar: { background: "#A9D9E8", ink: "#1F7A93" },
    ageYears: 3,
    birthDate: "12 mar 2022",
    room: "Soles",
    enrolled: "feb 2025",
    allergy: {
      badge: "MANÍ",
      notes: "Alergia al maní. Evitar frutos secos. Lleva inhalador en la mochila.",
    },
    parents: [
      {
        name: "Lucía Fernández",
        initial: "L",
        relation: "Mamá",
        status: "active",
        avatar: { background: "#C9B6E8", ink: "#FFFFFF" },
      },
      {
        name: "Diego Fernández",
        initial: "D",
        relation: "Papá",
        status: "pending",
        avatar: { background: "#A9C7E8", ink: "#FFFFFF" },
      },
    ],
  },
  {
    id: "sofia-mendez",
    name: "Sofía Méndez",
    initial: "S",
    avatar: { background: "#F4B8CC", ink: "#C44A7A" },
    ageYears: 2,
    birthDate: "3 jul 2023",
    room: "Soles",
    enrolled: "mar 2025",
    parents: [
      {
        name: "Carolina Méndez",
        initial: "C",
        relation: "Mamá",
        status: "active",
        avatar: { background: "#B9DEC4", ink: "#FFFFFF" },
      },
    ],
  },
  {
    id: "benjamin-ruiz",
    name: "Benjamín Ruiz",
    initial: "B",
    avatar: { background: "#B9DEC4", ink: "#3E8B62" },
    ageYears: 3,
    birthDate: "9 sep 2022",
    room: "Soles",
    enrolled: "feb 2025",
    parents: [
      {
        name: "Ana Ruiz",
        initial: "A",
        relation: "Mamá",
        status: "active",
        avatar: { background: "#F4DC8E", ink: "#FFFFFF" },
      },
      {
        name: "Javier Ruiz",
        initial: "J",
        relation: "Papá",
        status: "active",
        avatar: { background: "#A9C7E8", ink: "#FFFFFF" },
      },
    ],
  },
  {
    id: "valentina-soto",
    name: "Valentina Soto",
    initial: "V",
    avatar: { background: "#F4DC8E", ink: "#9A7B1E" },
    ageYears: 2,
    birthDate: "17 may 2023",
    room: "Soles",
    enrolled: "abr 2025",
    parents: [],
  },
  {
    id: "tomas-diaz",
    name: "Tomás Díaz",
    initial: "T",
    avatar: { background: "#C9B6E8", ink: "#7B5FC0" },
    ageYears: 3,
    birthDate: "24 nov 2022",
    room: "Soles",
    enrolled: "mar 2025",
    allergy: {
      badge: "LACTOSA",
      notes:
        "Alergia a la lactosa. Evitar lácteos; su leche de avena está en la heladera de la sala.",
    },
    parents: [
      {
        name: "Marina Díaz",
        initial: "M",
        relation: "Mamá",
        status: "active",
        avatar: { background: "#C9B6E8", ink: "#FFFFFF" },
      },
    ],
  },
  {
    id: "emma-castro",
    name: "Emma Castro",
    initial: "E",
    avatar: { background: "#F4B8CC", ink: "#C44A7A" },
    ageYears: 2,
    birthDate: "30 ago 2023",
    room: "Soles",
    enrolled: "abr 2025",
    parents: [
      {
        name: "Pablo Castro",
        initial: "P",
        relation: "Papá",
        status: "pending",
        avatar: { background: "#B9DEC4", ink: "#FFFFFF" },
      },
    ],
  },
  {
    id: "lucas-romero",
    name: "Lucas Romero",
    initial: "L",
    avatar: { background: "#A9D9E8", ink: "#1F7A93" },
    ageYears: 3,
    birthDate: "6 feb 2022",
    room: "Soles",
    enrolled: "feb 2025",
    parents: [
      {
        name: "Gabriel Romero",
        initial: "G",
        relation: "Papá",
        status: "active",
        avatar: { background: "#F4B8CC", ink: "#FFFFFF" },
      },
    ],
  },
  {
    id: "olivia-vega",
    name: "Olivia Vega",
    initial: "O",
    avatar: { background: "#B9DEC4", ink: "#3E8B62" },
    ageYears: 2,
    birthDate: "12 dic 2023",
    room: "Soles",
    enrolled: "mar 2025",
    parents: [
      {
        name: "Natalia Vega",
        initial: "N",
        relation: "Mamá",
        status: "active",
        avatar: { background: "#A9C7E8", ink: "#FFFFFF" },
      },
    ],
  },
];
