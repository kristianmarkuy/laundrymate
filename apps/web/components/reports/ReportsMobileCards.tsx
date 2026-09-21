import {
  type ReportOrder,
  reportPaymentStatusConfig,
  reportStatusConfig,
} from "@/lib/reports";

interface ReportsMobileCardsProps {
  orders: ReportOrder[];
  loading: boolean;
}

export default function ReportsMobileCards({ orders, loading }: ReportsMobileCardsProps) {
  return (
    <div className="md:hidden divide-y divide-gray-200">
      {loading ? (
        Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="p-4 bg-white animate-pulse">
            <div className="flex justify-between items-center mb-2">
              <div className="h-4 bg-gray-200 rounded w-32" />
              <div className="h-5 bg-gray-200 rounded w-14" />
            </div>
            <div className="h-3 bg-gray-100 rounded w-40 mb-2" />
            <div className="h-3 bg-gray-100 rounded w-32 mb-2" />
            <div className="h-4 bg-gray-200 rounded w-full mb-2" />
            <div className="flex justify-between items-center">
              <div className="h-4 bg-gray-200 rounded w-20" />
              <div className="h-5 bg-gray-200 rounded w-16" />
            </div>
          </div>
        ))
      ) : orders.length > 0 ? (
        orders.map((order) => {
          const status = reportStatusConfig[order.status];
          const payment = reportPaymentStatusConfig[order.paymentStatus];

          return (
            <div key={order.id} className="p-4 bg-white">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-semibold text-gray-900">{order.customerName}</span>
                <span
                  className={`px-2 py-1 text-xs font-semibold rounded-md ${status?.bg ?? "bg-gray-600"} ${status?.text ?? "text-white"}`}
                >
                  {status?.label ?? order.status}
                </span>
              </div>
              <p className="text-xs text-gray-500 mb-1">Order ID: {order.id}</p>
              <p className="text-xs text-gray-500 mb-1">
                Ordered: {new Date(order.orderDate).toLocaleDateString()}
              </p>
              {order.paymentDate && (
                <p className="text-xs text-gray-500 mb-1">
                  Completed: {new Date(order.paymentDate).toLocaleDateString()}
                </p>
              )}
              <p className="text-xs text-gray-500 mb-2">Phone: {order.phone || "N/A"}</p>

              <div className="mb-2">
                {order.services.map((s, i) => (
                  <p key={i} className="text-xs text-gray-600">
                    {s.name} ({s.quantity}) - ₱{s.price.toFixed(2)}
                  </p>
                ))}
              </div>

              <div className="flex justify-between items-center">
                <span className="font-medium text-gray-900 text-sm">
                  ₱ {order.amount.toFixed(2)}
                </span>
                <span
                  className={`px-2 py-1 text-xs font-semibold rounded-md ${payment?.bg ?? "bg-gray-600"} ${payment?.text ?? "text-white"}`}
                >
                  {payment?.label ?? order.paymentStatus}
                </span>
              </div>
            </div>
          );
        })
      ) : (
        <div className="p-6 text-center text-gray-500 bg-white">No data available</div>
      )}
    </div>
  );
}
