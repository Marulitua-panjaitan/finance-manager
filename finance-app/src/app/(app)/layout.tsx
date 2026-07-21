import { AppDataProvider } from "@/lib/data-provider";
import Sidebar from "@/components/Sidebar";
import MobileNav from "@/components/MobileNav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppDataProvider>
      <div className="min-h-screen bg-ink">
        <Sidebar />
        <div className="lg:pl-64">
          <main className="pb-24 lg:pb-8">{children}</main>
        </div>
        <MobileNav />
      </div>
    </AppDataProvider>
  );
}
