"use client"

import { useEffect } from "react"
import { useSession } from "next-auth/react"
import { getPusherClient } from "@/lib/pusher"
import { toast } from "@/hooks/use-toast"

export default function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession()

  useEffect(() => {
    let channel: any

    async function setup() {
      if (!session?.user?.id) return

      const pusher = await getPusherClient()
      if (!pusher) return

      channel = pusher.subscribe(`user-${session.user.id}`)

      channel.bind("new-notification", (notification: any) => {
        console.log("📩 New notification:", notification)
        toast({
          title: "New Notification",
          description: notification.message,
        })
      })
    }

    setup()

    return () => {
      if (channel) {
        channel.unbind_all()
        channel.unsubscribe()
      }
    }
  }, [session?.user?.id])

  return <>{children}</>
}
