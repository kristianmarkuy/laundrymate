export type ReportOrder = {
  id: string;
  customerName: string;
  phone: string;
  services: { name: string; category: string; quantity: number; price: number }[];
  amount: number;
  status: string;
  orderDate: string;
  paymentDate: string | null;
  paymentStatus: string;
};

export const reportStatusConfig: Record<
  string,
  { bg: string; text: string; label: string }
> = {
  pending: { bg: "bg-yellow-600", text: "text-white", label: "Pending" },
  accepted: { bg: "bg-blue-600", text: "text-white", label: "Accepted" },
  processing: { bg: "bg-purple-600", text: "text-white", label: "Processing" },
  "ready for pickup": { bg: "bg-orange-600", text: "text-white", label: "Ready" },
  completed: { bg: "bg-green-600", text: "text-white", label: "Completed" },
  cancelled: { bg: "bg-red-600", text: "text-white", label: "Cancelled" },
};

export const reportPaymentStatusConfig: Record<
  string,
  { bg: string; text: string; label: string }
> = {
  PAID: { bg: "bg-green-600", text: "text-white", label: "Paid" },
  UNPAID: { bg: "bg-rose-600", text: "text-white", label: "Unpaid" },
  PARTIAL: { bg: "bg-yellow-600", text: "text-white", label: "Partial" },
};
