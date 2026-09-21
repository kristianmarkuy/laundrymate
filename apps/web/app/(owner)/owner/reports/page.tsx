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
import { Button } from "@/components/ui/button";
import SummaryCard from "@/components/SummaryCard";
import PageHeader from "@/components/PageHeader";
import ReportsTable from "@/components/reports/ReportsTable";
import ReportsMobileCards from "@/components/reports/ReportsMobileCards";
import { useQuery } from "@tanstack/react-query";
import LaundryMateLogo from "@/public/images/logo.png";
import {
  type ReportOrder,
  reportPaymentStatusConfig,
  reportStatusConfig,
} from "@/lib/reports";

interface UserInfo {
  id: string;
  email: string;
  laundryShop?: { id: string; name: string; url: string } | null;
}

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
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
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

  const totalOrders = orders.length;
  const totalRevenue = orders
    .filter((o) => o.status === "completed")
    .reduce((sum, o) => sum + o.amount, 0);
  const completedOrders = orders.filter((o) => o.status === "completed").length;
  const activeOrders = orders.filter((o) =>
    ["pending", "processing", "accepted", "ready for pickup"].includes(o.status)
  ).length;

  const filteredData = orders.filter((o) => {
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

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + itemsPerPage);

  const handleExportPDF = async () => {
    const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
      import("jspdf"),
      import("jspdf-autotable"),
    ]);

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

    doc.setFontSize(18);
    doc.text("Shop Summary", margin, 20);

    if (base64Logo) {
      const maxWidth = pageWidth * 0.15;
      doc.addImage(base64Logo, "JPEG", pageWidth - maxWidth - margin, 10, maxWidth, maxWidth);
    }

    const totalOrdersFiltered = filteredData.length;
    const totalRevenueFiltered =
      filteredData.filter((o) => o.status === "completed").reduce((sum, o) => sum + o.amount, 0) || 0;
    const completedOrdersFiltered = filteredData.filter((o) => o.status === "completed").length;
    const activeOrdersFiltered = filteredData.filter((o) =>
      ["pending", "processing", "accepted", "ready"].includes(o.status)
    ).length;

    const startY = 30;
    doc.setFontSize(10);
    doc.text(`Shop: ${shopData?.laundryShop?.name || "N/A"}`, margin, startY);
    doc.text(`Total Orders: ${totalOrdersFiltered}`, margin, startY + 5);
    doc.text(`Total Revenue: Php ${totalRevenueFiltered.toFixed(2)}`, margin, startY + 10);
    doc.text(`Completed: ${completedOrdersFiltered}`, margin, startY + 15);
    doc.text(`Active: ${activeOrdersFiltered}`, margin, startY + 20);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, margin, startY + 25);

    const logoImg = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.src = LaundryMateLogo.src;
      img.onload = () => resolve(img);
      img.onerror = reject;
    });

    const logoAspectRatio = logoImg.height / logoImg.width;

    autoTable(doc, {
      startY: startY + 30,
      margin: { left: margin, right: margin, bottom: 40 },
      head: [["Order ID", "Customer", "Phone", "Services", "Amount", "Status", "Payment"]],
      body: filteredData.map((o) => [
        o.id,
        o.customerName,
        o.phone || "N/A",
        o.services.map((s) => `${s.name} (${s.quantity})`).join(", "),
        `Php ${o.amount.toFixed(2)}`,
        reportStatusConfig[o.status]?.label || o.status,
        reportPaymentStatusConfig[o.paymentStatus]?.label,
      ]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [59, 130, 246] },
      didDrawPage: (data) => {
        const maxWidth = Math.min(pageWidth * 0.25, 35);
        const imgHeight = maxWidth * logoAspectRatio;
        doc.addImage(
          logoImg,
          "PNG",
          pageWidth - maxWidth - margin,
          pageHeight - imgHeight - margin,
          maxWidth,
          imgHeight
        );
        doc.setFontSize(8);
        doc.text(
          `Page ${data.pageNumber} of ${doc.getNumberOfPages()}`,
          margin,
          pageHeight - margin - 2
        );
      },
    });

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
      <PageHeader
        headerLabel="Reports"
        subHeaderLabel="Manage and track all your laundry orders and customer data"
      />
      <div className="min-h-screen bg-gray-50 text-sm p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <SummaryCard
            title="Total Orders"
            value={totalOrders}
            icon={<Package className="h-6 w-6 text-blue-600" />}
          />
          <SummaryCard
            title="Total Revenue"
            value={`₱ ${totalRevenue.toFixed(2)}`}
            icon={<PhilippinePeso className="h-6 w-6 text-green-600" />}
          />
          <SummaryCard
            title="Completed"
            value={completedOrders}
            icon={<Calendar className="h-6 w-6 text-rose-600" />}
          />
          <SummaryCard
            title="Active"
            value={activeOrders}
            icon={<Users className="h-6 w-6 text-indigo-600" />}
          />
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="p-6 border-b border-gray-200 flex flex-col lg:flex-row gap-4 justify-between">
            <div className="flex flex-col sm:flex-row gap-4 flex-1 flex-wrap">
              <div className="relative flex-1 min-w-[220px]">
                <label htmlFor="report-search" className="sr-only">
                  Search reports
                </label>
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4"
                  aria-hidden="true"
                />
                <input
                  id="report-search"
                  type="search"
                  placeholder="Search by name, ID, or phone..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="flex gap-2 flex-wrap">
                <div className="relative">
                  <label htmlFor="report-start-date" className="sr-only">
                    Start date
                  </label>
                  <Calendar
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4"
                    aria-hidden="true"
                  />
                  <input
                    id="report-start-date"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500"
                  />
                </div>
                <div className="relative">
                  <label htmlFor="report-end-date" className="sr-only">
                    End date
                  </label>
                  <Calendar
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4"
                    aria-hidden="true"
                  />
                  <input
                    id="report-end-date"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="relative min-w-[160px]">
                <label htmlFor="report-status-filter" className="sr-only">
                  Filter by status
                </label>
                <Filter
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4"
                  aria-hidden="true"
                />
                <select
                  id="report-status-filter"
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

            <Button
              type="button"
              disabled={filteredData.length === 0}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              onClick={handleExportPDF}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Export Data
            </Button>
          </div>

          <ReportsTable orders={paginatedData} loading={loading} />
          <ReportsMobileCards orders={paginatedData} loading={loading} />

          {totalPages > 1 && (
            <div className="px-6 py-3 border-t border-gray-200 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
              <p className="text-sm text-gray-700">
                Showing {startIndex + 1} to{" "}
                {Math.min(startIndex + itemsPerPage, filteredData.length)} of{" "}
                {filteredData.length} results
              </p>
              <div className="flex gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 text-sm border border-gray-300 rounded-md bg-white text-gray-500 disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  type="button"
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
    </>
  );
}
