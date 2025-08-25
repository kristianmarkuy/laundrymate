import SideNav from "@/components/SideNav";
import { Toaster } from "@/components/ui/toaster";

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex">
      <SideNav />
      <main className="flex-1">
        {children}
        <Toaster />  
      </main>
    </div>
  );
}