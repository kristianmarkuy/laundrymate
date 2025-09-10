import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";


export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const lat = searchParams.get("lat");
  const lng = searchParams.get("lng");

  if (!lat || !lng) {
    return NextResponse.json({ error: "Missing lat/lng" }, { status: 400 });
  }

  try {
  const geoRes = await fetch(
    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`,
    {
      headers: {
        "User-Agent": "laundry-mate-app/1.0 (adamkmuy@gmail.com",
      },
    }
  );

  if (!geoRes.ok) {
    throw new Error(`Geocoding API failed with status ${geoRes.status}`);
  }

  const geoData = await geoRes.json();

  const barangay =
    geoData.address?.suburb || geoData.address?.village || null;

  return NextResponse.json({
    address: geoData.display_name,
    barangay,
  });
} catch (err: any) {
  console.error("Geocoding error:", err.message);
  return NextResponse.json(
    { error: "Failed to fetch geocoding data" },
    { status: 500 }
  );
}

}
