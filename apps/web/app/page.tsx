export const dynamic = "force-dynamic"; 
import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "./api/auth/[...nextauth]/route";

export default async function Home() {
  const session = await getServerSession(authOptions);

  if (!session) return redirect("/login");

  if (session.user.role === "business") {
    return redirect("/owner/dashboard");
  } else if (session.user.role === "customer") {
    return redirect("/customer/shops");
  } else {
    return redirect("/login");
  }
}
