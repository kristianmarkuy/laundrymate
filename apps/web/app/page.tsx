import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "../app/api/auth/[...nextauth]/route";

export default async function Home() {
  const session = await getServerSession(authOptions);

  if (!session) return redirect("/login");

  if (session.user.role === "business") {
    return redirect("/owner/profile");
  } else if (session.user.role === "customer") {
    return redirect("/customer/profile");
  } else {
    return redirect("/login");
  }
}
