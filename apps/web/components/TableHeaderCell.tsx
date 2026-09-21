import { cn } from "@/lib/utils";

export function TableHeaderCell({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <th
      className={cn(
        "px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider",
        className
      )}
    >
      {children}
    </th>
  );
}
