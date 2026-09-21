import { TableHeaderCell } from "@/components/TableHeaderCell";
import {
  type ReportOrder,
  reportPaymentStatusConfig,
  reportStatusConfig,
} from "@/lib/reports";

interface ReportsTableProps {
  orders: ReportOrder[];
  loading: boolean;
}

function ReportStatusBadge({ status }: { status: string }) {
  const config = reportStatusConfig[status];
  return (
    <span
      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-md ${config?.bg ?? "bg-gray-600"} ${config?.text ?? "text-white"}`}
    >
      {config?.label ?? status.toUpperCase()}
    </span>
  );
}

function ReportPaymentBadge({ status }: { status: string }) {
  const config = reportPaymentStatusConfig[status];
  return (
    <span
      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-md ${config?.bg ?? "bg-gray-600"} ${config?.text ?? "text-white"}`}
    >
      {config?.label ?? status}
    </span>
  );
}

export default function ReportsTable({ orders, loading }: ReportsTableProps) {
  return (
    <div className="hidden md:block overflow-x-auto">
      <table className="w-full min-w-[800px]">
        <thead className="bg-gray-50">
          <tr>
            <TableHeaderCell>Order Details</TableHeaderCell>
            <TableHeaderCell>Customer</TableHeaderCell>
            <TableHeaderCell>Services</TableHeaderCell>
            <TableHeaderCell>Amount</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
            <TableHeaderCell>Payment</TableHeaderCell>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {loading ? (
            Array.from({ length: 10 }).map((_, i) => (
              <tr key={i} className="animate-pulse">
                {Array.from({ length: 6 }).map((__, j) => (
                  <td key={j} className="px-6 py-4">
                    <div className="h-4 bg-gray-200 rounded w-28 mb-2" />
                    <div className="h-3 bg-gray-100 rounded w-20" />
                  </td>
                ))}
              </tr>
            ))
          ) : orders.length > 0 ? (
            orders.map((order) => (
              <tr key={order.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="text-sm font-medium text-gray-900">{order.id}</div>
                  <div className="text-sm text-gray-500">
                    Ordered: {new Date(order.orderDate).toLocaleDateString()}
                  </div>
                  {order.paymentDate && (
                    <div className="text-sm text-gray-500">
                      Completed: {new Date(order.paymentDate).toLocaleDateString()}
                    </div>
                  )}
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm font-medium text-gray-900">{order.customerName}</div>
                  <div className="text-sm text-gray-500">{order.phone}</div>
                </td>
                <td className="px-6 py-4">
                  {order.services.map((s, i) => (
                    <div key={i} className="text-sm text-gray-600">
                      {s.name} ({s.quantity}) - ₱{s.price.toFixed(2)}
                    </div>
                  ))}
                </td>
                <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                  ₱ {order.amount.toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <ReportStatusBadge status={order.status} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <ReportPaymentBadge status={order.paymentStatus} />
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={6} className="px-6 py-6 text-center text-gray-500">
                No data available
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
