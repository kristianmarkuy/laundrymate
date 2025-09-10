"use client";

import { useState, useEffect } from "react";
import { Search, Filter, Download, Calendar, Package, Users, PhilippinePeso } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Button } from "@/components/ui/button";

type ReportOrder = {
  id: string;
  customerName: string;
  mobileNumber: string;
  services: { name: string; category: string; quantity: number; price: number }[];
  amount: number;
  status: string;
  orderDate: string;
  paymentDate: string | null;
  paymentStatus: string;
};

  // PENDING: "bg-yellow-600",
  // ACCEPTED: "bg-blue-600",
  // PROCESSING: "bg-purple-600",
  // READY: "bg-orange-600",
  // COMPLETED: "bg-green-600",
  // CANCELLED: "bg-red-600",

const statusConfig: any = {
  pending: { bg: "bg-yellow-600", text: "text-white", label: "Pending" },
  accepted: { bg: "bg-blue-600", text: "text-white", label: "Accepted" },
  processing: { bg: "bg-purple-600", text: "text-white", label: "Processing" },
  ready: { bg: "bg-orange-600", text: "text-white", label: "Ready" },
  completed: { bg: "bg-green-600", text: "text-white", label: "Completed" },
  cancelled: { bg: "bg-red-600", text: "text-white", label: "Cancelled" },
};

const paymentStatusConfig: any = {
  paid: { bg: "bg-green-600", text: "text-white", label: "Paid" },
  pending: { bg: "bg-rose-600", text: "text-white", label: "Unpaid" },
  partial: { bg: "bg-yellow-600", text: "text-white", label: "Partial" },
};

export default function LaundryReportsPage() {
  const [orders, setOrders] = useState<ReportOrder[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch("/api/reports");
      const { data } = await res.json();
      setOrders(data);
    };
    fetchData();
  }, []);

  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, o) => sum + o.amount, 0);
  const completedOrders = orders.filter((o) => o.status === "completed").length;
  const activeOrders = orders.filter((o) => o.status === "pending" || o.status === "processing").length;

  const filteredData = orders.filter((o) => {
    const matchesSearch =
      o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.mobileNumber?.includes(searchTerm);
    const matchesStatus = statusFilter === "all" || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + itemsPerPage);

  const handleExportPDF = () => {
    const doc = new jsPDF();

    // Title
    doc.setFontSize(18);
    doc.text("Report", 14, 20);

    // Summary
    doc.setFontSize(12);
    doc.text(`Total Orders: ${totalOrders}`, 14, 30);
    doc.text(`Total Revenue: Php ${totalRevenue.toFixed(2)}`, 14, 37);
    doc.text(`Completed: ${completedOrders}`, 14, 44);
    doc.text(`Active: ${activeOrders}`, 14, 51);

    // Table
    autoTable(doc, {
      startY: 60,
      head: [["Order ID", "Customer", "Phone", "Services", "Amount", "Status", "Payment"]],
      body: filteredData.map((o) => [
        o.id,
        o.customerName,
        o.mobileNumber || "N/A",
        o.services.map((s) => `${s.name} (${s.quantity})`).join(", "),
        `Php ${o.amount.toFixed(2)}`,
        statusConfig[o.status]?.label || o.status,
        paymentStatusConfig[o.paymentStatus]?.label,
      ]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [59, 130, 246] }, // Tailwind blue-600
    });

    // Save file
    doc.save("laundry-report.pdf");
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 lg:p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Reports</h1>
          <p className="text-gray-600">Manage and track all your laundry orders and customer data</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <SummaryCard title="Total Orders" value={totalOrders} icon={<Package className="h-6 w-6 text-blue-600" />} />
          <SummaryCard title="Total Revenue" value={`₱${totalRevenue.toFixed(2)}`} icon={<PhilippinePeso className="h-6 w-6 text-green-600" />} />
          <SummaryCard title="Completed" value={completedOrders} icon={<Calendar className="h-6 w-6 text-rose-600" />} />
          <SummaryCard title="Active" value={activeOrders} icon={<Users className="h-6 w-6 text-indigo-600" />} />
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="p-6 border-b border-gray-200 flex flex-col lg:flex-row gap-4 justify-between">
            <div className="flex flex-col sm:flex-row gap-4 flex-1">
              {/* Search */}
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search by name, ID, or phone..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              {/* Status Filter */}
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                <select
                  className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 bg-white"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="accepted">Accepted</option>
                  <option value="processing">Processing</option>
                  <option value="ready">Ready</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            {/* Export Button */}
            <Button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700" onClick={handleExportPDF}>
              <Download className="h-4 w-4" />
              Export Data
            </Button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <Th>Order Details</Th>
                  <Th>Customer</Th>
                  <Th>Services</Th>
                  <Th>Amount</Th>
                  <Th>Status</Th>
                  <Th>Payment</Th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {paginatedData.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{order.id}</div>
                      <div className="text-sm text-gray-500">Ordered: {new Date(order.orderDate).toLocaleDateString()}</div>
                      {order.paymentDate && (
                        <div className="text-sm text-gray-500">Completed: {new Date(order.paymentDate).toLocaleDateString()}</div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{order.customerName}</div>
                      <div className="text-sm text-gray-500">{order.mobileNumber}</div>
                    </td>
                    <td className="px-6 py-4">
                      {order.services.map((s, i) => (
                        <div key={i} className="text-sm text-gray-600">
                          {s.name} ({s.quantity}) - ₱{s.price.toFixed(2)}
                        </div>
                      ))}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">₱ {order.amount.toFixed(2)}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${statusConfig[order.status]?.bg} ${statusConfig[order.status]?.text}`}>
                        {statusConfig[order.status]?.label || order.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${paymentStatusConfig[order.paymentStatus]?.bg} ${paymentStatusConfig[order.paymentStatus]?.text}`}>
                        {paymentStatusConfig[order.paymentStatus]?.label}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-6 py-3 border-t border-gray-200 flex items-center justify-between">
              <p className="text-sm text-gray-700">
                Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredData.length)} of {filteredData.length} results
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-md bg-white text-gray-500 disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-md bg-white text-gray-500 disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{children}</th>;
}

function SummaryCard({ title, value, icon }: { title: string; value: any; icon: React.ReactNode }) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 flex justify-between items-center">
      <div>
        <p className="text-sm font-medium text-gray-600">{title}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
      <div className="p-3 bg-gray-100 rounded-lg">{icon}</div>
    </div>
  );
}
