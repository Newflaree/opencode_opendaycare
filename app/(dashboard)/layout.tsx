import Sidebar from "../_components/Sidebar";
import PostComposerProvider from "../_components/PostComposerProvider";
import { kids } from "../data/kids";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <PostComposerProvider kids={kids}>
      <div className="flex min-h-screen">
        <Sidebar />
        <main className="h-screen min-w-0 flex-1 overflow-y-auto">{children}</main>
      </div>
    </PostComposerProvider>
  );
}
