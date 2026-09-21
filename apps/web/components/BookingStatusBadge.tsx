import { statusBadgeColors, statusColors, cn, type BookingStatus } from "@/lib/utils";
import { Badge } from "./ui/badge";

interface BookingStatusBadgeProps {
  status: string;
  variant?: "solid" | "soft";
  className?: string;
}

export default function BookingStatusBadge({
  status,
  variant = "soft",
  className,
}: BookingStatusBadgeProps) {
  const key = status as BookingStatus;
  const colors =
    variant === "solid"
      ? `${statusColors[key] || "bg-gray-600"} text-white`
      : statusBadgeColors[key] || "bg-gray-100 text-gray-600";

  return (
    <Badge className={cn(colors, "font-medium text-xs px-2 py-1", className)}>
      {status}
    </Badge>
  );
}
