import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // only server
);

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    console.log("Incoming logo upload for shop:", params.id);

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      console.error("No file received in FormData");
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    console.log("File received:", file.name, file.size, file.type);

    const filePath = `lm-logos/${params.id}/${Date.now()}-${file.name}`;
    const { error: uploadError } = await supabase.storage
      .from("lm-logos") // bucket name
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      console.error("Supabase upload error:", uploadError);
      throw uploadError;
    }

    const { data: publicUrlData } = supabase.storage
      .from("lm-logos")
      .getPublicUrl(filePath);

    if (!publicUrlData?.publicUrl) {
      console.error("Could not get public URL");
      return NextResponse.json({ error: "Failed to generate public URL" }, { status: 500 });
    }

    const logoUrl = publicUrlData.publicUrl;

    console.log("Public URL generated:", logoUrl);

    const shop = await prisma.laundryShop.update({
      where: { ownerId: params.id },
      data: { url: logoUrl },
    });

    console.log("Shop updated with logo:", shop.id);

    return NextResponse.json({ logoUrl });
  } catch (err) {
    console.error("Error uploading logo:", err);
    return NextResponse.json({ error: "Failed to upload logo" }, { status: 500 });
  }
}
