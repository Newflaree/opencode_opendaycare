import Link from "next/link";
import { POST_TYPE_LABELS, POST_TYPE_STYLES, type Post } from "../data/posts";
import Icon from "./Icon";

export default function PostCard({ post }: { post: Post }) {
  const typeStyle = POST_TYPE_STYLES[post.type];

  return (
    <article className="rounded-[20px] border border-card-border bg-card px-[22px] py-5 shadow-card">
      <header className="mb-3.5 flex items-center gap-3">
        <span
          style={{
            backgroundColor: typeStyle.avatar.background,
            color: typeStyle.avatar.ink,
          }}
          className="flex size-11 shrink-0 items-center justify-center rounded-full font-display text-[17px] font-semibold"
        >
          {post.type === "announcement" ? (
            <Icon className="size-5">
              <path d="m3 11 18-5v12L3 14v-3zM11.6 16.8a3 3 0 1 1-5.8-1.6" />
            </Icon>
          ) : (
            post.author.initial
          )}
        </span>
        <div className="min-w-0 flex-1">
          <div className="font-display text-[16.5px] font-semibold text-ink">
            {post.author.name}
          </div>
          <div className="text-[12.5px] text-muted">
            {post.time} · publicado por vos
          </div>
        </div>
        <span
          style={{ backgroundColor: typeStyle.tint }}
          className="flex items-center gap-[7px] rounded-full px-3 py-1.5"
        >
          <span
            style={{ backgroundColor: typeStyle.color }}
            className="size-2 rounded-full"
          />
          <span
            style={{ color: typeStyle.color }}
            className="text-xs font-extrabold tracking-[0.5px]"
          >
            {POST_TYPE_LABELS[post.type]}
          </span>
        </span>
      </header>

      <p className="mb-2.5 text-[12.5px] text-muted">Para: {post.audience}</p>
      <p className="text-[15.5px] leading-[1.55] text-ink-soft">{post.body}</p>

      {post.photoLabel && (
        <Link
          href="/detalle-publicacion"
          className="mt-3.5 flex h-[200px] flex-col items-center justify-center gap-2 rounded-[16px] border-[1.5px] border-dashed border-photo-border bg-photo text-photo-ink"
        >
          <Icon className="size-[30px]" strokeWidth={1.7}>
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="9" cy="9" r="2" />
            <path d="m21 15-3.6-3.6a2 2 0 0 0-2.8 0L6 21" />
          </Icon>
          <span className="text-[13.5px]">Foto · {post.photoLabel}</span>
        </Link>
      )}

      <footer className="mt-4 flex items-center gap-[18px] border-t border-card-border-soft pt-3.5">
        <span className="flex items-center gap-[7px] text-sm font-bold text-coral-soft">
          <Icon className="size-[19px]" fill="currentColor">
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21.2l7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z" />
          </Icon>
          {post.likes}
        </span>
        <Link
          href="/detalle-publicacion"
          className="flex items-center gap-[7px] text-sm font-bold text-muted-dark"
        >
          <Icon className="size-[18px]">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z" />
          </Icon>
          {post.comments}
        </Link>
        <span className="flex-1" />
        <Link
          href="/crear-publicacion"
          className="text-sm font-extrabold text-coral-dark"
        >
          Editar
        </Link>
      </footer>
    </article>
  );
}
