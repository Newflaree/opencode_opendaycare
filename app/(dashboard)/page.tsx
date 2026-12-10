import FeedView from "../_components/FeedView";
import { posts } from "../data/posts";

export default function Home() {
  return <FeedView posts={posts} />;
}
