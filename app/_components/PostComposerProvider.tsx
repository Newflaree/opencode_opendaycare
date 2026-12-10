"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Kid } from "../data/kids";
import type { Post } from "../data/posts";
import CreatePostModal, { type NewPost } from "./CreatePostModal";

type PostComposerContextValue = {
  openComposer: () => void;
  closeComposer: () => void;
  publishPost: (post: NewPost) => void;
  createdPosts: Post[];
};

const PostComposerContext = createContext<PostComposerContextValue | null>(null);

/** Access to the shared in-memory post store and the composer modal. */
export function usePostComposer(): PostComposerContextValue {
  const context = useContext(PostComposerContext);
  if (!context) {
    throw new Error("usePostComposer must be used within <PostComposerProvider>");
  }
  return context;
}

type PostComposerProviderProps = {
  kids: Kid[];
  children: ReactNode;
};

/**
 * Layout-level in-memory store for the "Nueva publicación" composer.
 * Created posts survive client-side navigation and are lost on reload,
 * until a database source replaces this store.
 */
export default function PostComposerProvider({
  kids,
  children,
}: PostComposerProviderProps) {
  const [composerOpen, setComposerOpen] = useState(false);
  const [createdPosts, setCreatedPosts] = useState<Post[]>([]);
  const idCounter = useRef(0);

  const openComposer = useCallback(() => setComposerOpen(true), []);
  const closeComposer = useCallback(() => setComposerOpen(false), []);

  const publishPost = useCallback((post: NewPost) => {
    idCounter.current += 1;
    const created: Post = { ...post, id: `created-${idCounter.current}` };
    // Newest-first: created posts render above the static feed.
    setCreatedPosts((current) => [created, ...current]);
  }, []);

  const value = useMemo(
    () => ({ openComposer, closeComposer, publishPost, createdPosts }),
    [openComposer, closeComposer, publishPost, createdPosts],
  );

  return (
    <PostComposerContext.Provider value={value}>
      {children}
      <CreatePostModal
        open={composerOpen}
        kids={kids}
        onClose={closeComposer}
        onPublish={publishPost}
      />
    </PostComposerContext.Provider>
  );
}
