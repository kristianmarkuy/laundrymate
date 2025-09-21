// app/(customer)/layout.tsx
export const dynamic = "force-dynamic"; 
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import SideNav from "@/components/SideNav";

export default async function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  return (
    <div className="flex">
      <SideNav initialRole={session?.user?.role} />
      <main className="flex-1">{children}</main>
    </div>
  );
}
