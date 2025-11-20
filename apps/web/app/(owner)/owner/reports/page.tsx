"use client";

import { useState, useEffect } from "react";
import {
  Search,
  Filter,
  Download,
  Calendar,
  Package,
  Users,
  PhilippinePeso,
} from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Button } from "@/components/ui/button";
import SummaryCard from "@/components/SummaryCard";
import PageHeader from "@/components/PageHeader";
import { useQuery } from "@tanstack/react-query";
import LaundryMateLogo from "@/public/images/logo.png";

type ReportOrder = {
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

const statusConfig: any = {
  pending: { bg: "bg-yellow-600", text: "text-white", label: "Pending" },
  accepted: { bg: "bg-blue-600", text: "text-white", label: "Accepted" },
  processing: { bg: "bg-purple-600", text: "text-white", label: "Processing" },
  "ready for pickup": { bg: "bg-orange-600", text: "text-white", label: "Ready" },
  completed: { bg: "bg-green-600", text: "text-white", label: "Completed" },
  cancelled: { bg: "bg-red-600", text: "text-white", label: "Cancelled" },
};

const paymentStatusConfig: any = {
  PAID: { bg: "bg-green-600", text: "text-white", label: "Paid" },
  UNPAID: { bg: "bg-rose-600", text: "text-white", label: "Unpaid" },
  PARTIAL: { bg: "bg-yellow-600", text: "text-white", label: "Partial" },
};
interface UserInfo {
  id: string;
  email: string;
  laundryShop?: { id: string; name: string, url: string } | null;
}

// fetch user info
async function fetchUserInfo(): Promise<UserInfo> {
  const res = await fetch("/api/fetchUserInfo");
  if (!res.ok) throw new Error("Failed to fetch user info");
  return res.json();
}

export default function LaundryReportsPage() {
  const [orders, setOrders] = useState<ReportOrder[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [loading, setLoading] = useState(true);

  const { data: shopData } = useQuery({
    queryKey: ["userInfo"],
    queryFn: fetchUserInfo,
  });

useEffect(() => {
  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/reports");
      const { data } = await res.json();
      setOrders(data);
    } catch (error) {
      console.error("Failed to fetch reports", error);
    } finally {
      setLoading(false);
    }
  };
  fetchData();
}, []);

  const totalOrders = orders?.length;
  const totalRevenue = orders?.filter((o) => o.status === "completed").reduce((sum, o) => sum + o.amount, 0);
  const completedOrders = orders?.filter((o) => o.status === "completed").length;
  const activeOrders = orders?.filter(
    (o) => o.status === "pending" || o.status === "processing" || o.status === "accepted" || o.status === "ready for pickup"
  ).length;

  const filteredData = orders?.filter((o) => {
    const matchesSearch =
      o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      o.phone?.includes(searchTerm);

    const matchesStatus = statusFilter === "all" || o.status === statusFilter;

    const orderDate = new Date(o.orderDate);
    const matchesDate =
      (!startDate || orderDate >= new Date(startDate)) &&
      (!endDate || orderDate <= new Date(endDate));

    return matchesSearch && matchesStatus && matchesDate;
  });

  const totalPages = Math.ceil(filteredData?.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = filteredData?.slice(
    startIndex,
    startIndex + itemsPerPage
  );


  const handleExportPDF = async () => {
    const doc = new jsPDF();
    const margin = 14;
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const logoUrl = shopData?.laundryShop?.url;

    let base64Logo: string | null = null;
    if (logoUrl) {
      try {
        const response = await fetch(logoUrl);
        const blob = await response.blob();

        base64Logo = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      } catch (err) {
        console.error("Shop logo load failed:", err);
      }
    }

    // --- Header ---
    doc.setFontSize(18);
    doc.text("Shop Summary", margin, 20);

    if (base64Logo) {
      const maxWidth = pageWidth * 0.15;
      const logoHeight = maxWidth;
      doc.addImage(base64Logo, "JPEG", pageWidth - maxWidth - margin, 10, maxWidth, logoHeight);
    }

    // --- Summary section ---
    const totalOrdersFiltered = filteredData ? filteredData.length : 0;
    const totalRevenueFiltered = filteredData?.filter((o) => o.status === "completed")?.reduce((sum, o) => sum + o.amount, 0) || 0;
    const completedOrdersFiltered = filteredData?.filter((o) => o.status === "completed").length || 0;
    const activeOrdersFiltered = filteredData?.filter(
      (o) => ["pending", "processing", "accepted", "ready"].includes(o.status)
    ).length || 0;

    doc.setFontSize(10);
    const startY = 30;
    doc.text(`Shop: ${shopData?.laundryShop?.name || "N/A"}`, margin, startY);
    doc.text(`Total Orders: ${totalOrdersFiltered}`, margin, startY + 5);
    doc.text(`Total Revenue: Php ${totalRevenueFiltered.toFixed(2)}`, margin, startY + 10);
    doc.text(`Completed: ${completedOrdersFiltered}`, margin, startY + 15);
    doc.text(`Active: ${activeOrdersFiltered}`, margin, startY + 20);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, margin, startY + 25);

    // --- Preload LaundryMate logo for responsive sizing ---
    const logoImg = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.src = LaundryMateLogo.src;
      img.onload = () => resolve(img);
      img.onerror = reject;
    });

    const logoAspectRatio = logoImg.height / logoImg.width;

    // --- Table data ---
    autoTable(doc, {
      startY: startY + 30,
      margin: { left: margin, right: margin, bottom: 40 },
      head: [
        ["Order ID", "Customer", "Phone", "Services", "Amount", "Status", "Payment"],
      ],
      body: filteredData?.map((o) => [
        o.id,
        o.customerName,
        o.phone || "N/A",
        o.services.map((s) => `${s.name} (${s.quantity})`).join(", "),
        `Php ${o.amount.toFixed(2)}`,
        statusConfig[o.status]?.label || o.status,
        paymentStatusConfig[o.paymentStatus]?.label,
      ]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [59, 130, 246] },

      didDrawPage: function (data) {
        const maxWidth = Math.min(pageWidth * 0.25, 35);
        const imgHeight = maxWidth * logoAspectRatio;

        // Bottom-right logo (properly scaled)
        doc.addImage(
          logoImg,
          "PNG",
          pageWidth - maxWidth - margin,
          pageHeight - imgHeight - margin,
          maxWidth,
          imgHeight
        );

        // Page number
        const pageCount = doc.getNumberOfPages();
        doc.setFontSize(8);
        doc.text(`Page ${data.pageNumber} of ${pageCount}`, margin, pageHeight - margin - 2);
      },
    });

    // --- Output handling ---
    const pdfBlob = doc.output("blob");
    const blobUrl = URL.createObjectURL(pdfBlob);

    if (/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)) {
      window.open(blobUrl, "_blank");
    } else {
      doc.save("laundry-report.pdf");
    }
  };

  return (
    <>
    <PageHeader headerLabel="Reports" subHeaderLabel="Manage and track all your laundry orders and customer data" />
    <div className="min-h-screen bg-gray-50 text-sm p-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <SummaryCard
          title="Total Orders"
          value={totalOrders? totalOrders : 0}
          icon={<Package className="h-6 w-6 text-blue-600" />}
        />
        <SummaryCard
          title="Total Revenue"
          value={`₱ ${totalRevenue ? totalRevenue?.toFixed(2) : 0}`}
          icon={<PhilippinePeso className="h-6 w-6 text-green-600" />}
        />
        <SummaryCard
          title="Completed"
          value={completedOrders ? completedOrders : 0}
          icon={<Calendar className="h-6 w-6 text-rose-600" />}
        />
        <SummaryCard
          title="Active"
          value={activeOrders ? activeOrders : 0}
          icon={<Users className="h-6 w-6 text-indigo-600" />}
        />
      </div>
      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
        <div className="p-6 border-b border-gray-200 flex flex-col lg:flex-row gap-4 justify-between">
          <div className="flex flex-col sm:flex-row gap-4 flex-1 flex-wrap">
            {/* Search */}
            <div className="relative flex-1 min-w-[220px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Search by name, ID, or phone..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Date filters */}
            <div className="flex gap-2 flex-wrap">
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500"
                />
              </div>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Status Filter */}
            <div className="relative min-w-[160px]">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
              <select
                className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 bg-white w-full"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="accepted">Accepted</option>
                <option value="processing">Processing</option>
                <option value="ready for pickup">Ready For Pickup</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Export Button */}
          <Button
            disabled={filteredData?.length === 0 || !filteredData}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            onClick={handleExportPDF}
          >
            <Download className="h-4 w-4" />
            Export Data
          </Button>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[800px]">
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
              {loading ? (
                // Skeleton loader while data is fetching
                Array.from({ length: 10 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-6 py-4">
                      <div className="h-4 bg-gray-200 rounded w-32 mb-2"></div>
                      <div className="h-3 bg-gray-100 rounded w-24"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 bg-gray-200 rounded w-28 mb-2"></div>
                      <div className="h-3 bg-gray-100 rounded w-16"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 bg-gray-200 rounded w-40 mb-2"></div>
                      <div className="h-3 bg-gray-100 rounded w-24"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-4 bg-gray-200 rounded w-20"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-5 bg-gray-200 rounded w-16"></div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="h-5 bg-gray-200 rounded w-16"></div>
                    </td>
                  </tr>
                ))
              ) : paginatedData?.length > 0 ? (
                paginatedData.map((order) => (
             <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">
                      {order.id}
                    </div>
                    <div className="text-sm text-gray-500">
                      Ordered: {new Date(order.orderDate).toLocaleDateString()}
                    </div>
                    {order.paymentDate && (
                      <div className="text-sm text-gray-500">
                        Completed:{" "}
                        {new Date(order.paymentDate).toLocaleDateString()}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">
                      {order.customerName}
                    </div>
                    <div className="text-sm text-gray-500">
                      {order.phone}
                    </div>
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
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-md ${statusConfig[order.status]?.bg} ${statusConfig[order.status]?.text}`}
                    >
                      {statusConfig[order.status]?.label ||
                        order.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-md ${paymentStatusConfig[order.paymentStatus]?.bg} ${paymentStatusConfig[order.paymentStatus]?.text}`}
                    >
                      {paymentStatusConfig[order.paymentStatus]?.label}
                    </span>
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

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-gray-200">
          {loading ? (
            // Skeleton cards while loading
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="p-4 bg-white animate-pulse">
                <div className="flex justify-between items-center mb-2">
                  <div className="h-4 bg-gray-200 rounded w-32"></div>
                  <div className="h-5 bg-gray-200 rounded w-14"></div>
                </div>
                <div className="h-3 bg-gray-100 rounded w-40 mb-2"></div>
                <div className="h-3 bg-gray-100 rounded w-32 mb-2"></div>
                <div className="h-3 bg-gray-100 rounded w-28 mb-2"></div>
                <div className="h-3 bg-gray-100 rounded w-24 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                <div className="flex justify-between items-center">
                  <div className="h-4 bg-gray-200 rounded w-20"></div>
                  <div className="h-5 bg-gray-200 rounded w-16"></div>
                </div>
              </div>
            ))
          ) : paginatedData?.length > 0 ? (
                paginatedData.map((order) => (
                  <div key={order.id} className="p-4 bg-white">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-semibold text-gray-900">
                      {order.customerName}
                    </span>
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-md ${statusConfig[order.status]?.bg} ${statusConfig[order.status]?.text}`}
                    >
                      {statusConfig[order.status]?.label}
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
                  <p className="text-xs text-gray-500 mb-2">
                    Phone: {order.phone || "N/A"}
                  </p>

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
                      className={`px-2 py-1 text-xs font-semibold rounded-md ${paymentStatusConfig[order.paymentStatus]?.bg} ${paymentStatusConfig[order.paymentStatus]?.text}`}
                    >
                      {paymentStatusConfig[order.paymentStatus]?.label}
                    </span>
                  </div>
              </div>
            ))
          ) : (
            <div className="p-6 text-center text-gray-500 bg-white">
              No data available
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-3 border-t border-gray-200 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <p className="text-sm text-gray-700">
              Showing {startIndex + 1} to{" "}
              {Math.min(startIndex + itemsPerPage, filteredData.length)} of{" "}
              {filteredData.length} results
            </p>
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 text-sm border border-gray-300 rounded-md bg-white text-gray-500 disabled:opacity-50"
              >
                Previous
              </button>
              <button
                onClick={() =>
                  setCurrentPage(Math.min(totalPages, currentPage + 1))
                }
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
    </>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
      {children}
    </th>
  );
}
