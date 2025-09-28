import Pusher from "pusher";

export const pusherServer = new Pusher({
  appId: process.env.NEXT_PUSHER_APP_ID!,
  key: process.env.NEXT_PUBLIC_PUSHER_KEY!,
  secret: process.env.NEXT_PUSHER_SECRET!,
  cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
  useTLS: true,
});

let client: any = null;

export async function getPusherClient() {
  if (typeof window === "undefined") return null;

  if (client) return client; // reuse instance

  const PusherModule = await import("pusher-js");
  const Pusher = PusherModule.default ?? PusherModule;

  client = new Pusher(process.env.NEXT_PUBLIC_PUSHER_KEY!, {
    cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
  });

  return client;
}
