/**
 * Static feed data, verbatim from references/pantallas/feed.dc.html.
 * Ready to be swapped for a database source in a future spec.
 */

export const POST_TYPES = [
  "meal",
  "nap",
  "activity",
  "achievement",
  "mood",
  "photo",
  "announcement",
] as const;
export type PostType = (typeof POST_TYPES)[number];

export type Post = {
  id: string;
  type: PostType;
  /** Announcements render an icon instead of the initial. */
  author: { name: string; initial: string };
  /** Display-only time label, e.g. "14:20". */
  time: string;
  /** Audience shown after "Para:", e.g. "familia de Mateo". */
  audience: string;
  body: string;
  likes: number;
  comments: number;
  /** Only posts with a photo placeholder set this. */
  photoLabel?: string;
};

/** Visible badge label per post type. */
export const POST_TYPE_LABELS: Record<PostType, string> = {
  meal: "COMIDA",
  nap: "SIESTA",
  activity: "ACTIVIDAD",
  achievement: "LOGRO",
  mood: "ÁNIMO",
  photo: "FOTO",
  announcement: "ANUNCIO",
};

const CHILD_AVATAR = { background: "#A9D9E8", ink: "#1F7A93" };

export type PostTypeStyle = {
  /** Badge text and dot color. */
  color: string;
  /** Badge background. */
  tint: string;
  /** Header avatar colors. */
  avatar: { background: string; ink: string };
};

/** Badge and avatar colors per post type, from the mockup. */
export const POST_TYPE_STYLES: Record<PostType, PostTypeStyle> = {
  meal: {
    color: "#9A7B1E",
    tint: "#F7E7A6",
    avatar: CHILD_AVATAR,
  },
  nap: {
    color: "#7B5FC0",
    tint: "#E7DCF6",
    avatar: CHILD_AVATAR,
  },
  activity: {
    color: "#2E89A6",
    tint: "#C7E7F1",
    avatar: CHILD_AVATAR,
  },
  achievement: {
    color: "#3E9B6C",
    tint: "#CFEBD8",
    avatar: CHILD_AVATAR,
  },
  mood: {
    color: "#C56486",
    tint: "#F9D2DE",
    avatar: CHILD_AVATAR,
  },
  photo: {
    color: "#D9684A",
    tint: "#FBD8CC",
    avatar: CHILD_AVATAR,
  },
  announcement: {
    color: "#4E72C8",
    tint: "#CCD8F4",
    avatar: { background: "#CCD8F4", ink: "#4E72C8" },
  },
};

export const posts: Post[] = [
  {
    id: "achievement-first-potty",
    type: "achievement",
    author: { name: "Mateo", initial: "M" },
    time: "14:20",
    audience: "familia de Mateo",
    body: "¡Usó el orinal solito por primera vez! Estaba feliz de contárselo a todos. Un gran paso.",
    likes: 3,
    comments: 1,
  },
  {
    id: "activity-tempera-painting",
    type: "activity",
    author: { name: "Mateo", initial: "M" },
    time: "09:40",
    audience: "familia de Mateo",
    body: "Pintamos con témperas esta mañana. Mateo eligió el azul para todo y se concentró un montón mezclando colores.",
    likes: 5,
    comments: 2,
    photoLabel: "pintando con témperas",
  },
  {
    id: "announcement-park-outing",
    type: "announcement",
    author: { name: "Anuncio general", initial: "" },
    time: "07:50",
    audience: "toda la sala",
    body: "El viernes salimos al parque por la mañana. Recuerden mandar gorra y una botellita de agua.",
    likes: 8,
    comments: 0,
  },
];
