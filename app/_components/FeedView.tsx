"use client";

import Icon from "./Icon";
import PostCard from "./PostCard";
import { usePostComposer } from "./PostComposerProvider";
import type { Post } from "../data/posts";

type FeedViewProps = {
  posts: Post[];
};

/**
 * Feed page view, faithful to references/pantallas/feed.dc.html.
 * The composer opens the shared "Nueva publicación" modal and created
 * posts render above the static ones.
 */
export default function FeedView({ posts }: FeedViewProps) {
  const { openComposer, createdPosts } = usePostComposer();

  return (
    <div className="mx-auto w-full max-w-[760px] px-10 pt-[34px] pb-20">
      <div className="mb-6">
        <p className="mb-1 text-[12.5px] font-extrabold tracking-[0.8px] text-coral">
          GUARDERÍA · SALA SOLES
        </p>
        <h1 className="font-display text-[30px] font-semibold text-ink">
          Buenas, Caro
        </h1>
        <p className="mt-[5px] text-[14.5px] text-muted-dark">
          12 niños · martes 17 jun
        </p>
      </div>

      <button
        type="button"
        onClick={openComposer}
        className="mb-6 flex w-full items-center gap-3.5 rounded-[18px] border border-card-border bg-card px-[18px] py-3.5 text-left shadow-composer"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent font-display text-[16px] font-semibold text-white">
          C
        </span>
        <span className="flex-1 text-[15px] text-muted">Compartí un momento…</span>
        <span className="flex size-[38px] shrink-0 items-center justify-center rounded-[12px] bg-coral-tint text-coral-soft">
          <Icon className="size-[19px]">
            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
            <circle cx="12" cy="13" r="4" />
          </Icon>
        </span>
      </button>

      <div className="mb-3.5 flex items-center gap-3.5">
        <span className="text-[12.5px] font-extrabold tracking-[0.8px] text-label">
          PUBLICADO HOY
        </span>
        <span className="h-px flex-1 bg-divider" />
      </div>

      <div className="flex flex-col gap-4">
        {createdPosts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}
