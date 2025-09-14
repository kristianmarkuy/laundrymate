// app/(customer)/layout.tsx
import SideNav from "@/components/SideNav";

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex">
      <SideNav />
      <main className="flex-1">
          {children}
      </main>
    </div>
  );
}

