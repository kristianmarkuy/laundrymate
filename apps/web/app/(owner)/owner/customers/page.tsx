"use client";

import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import Loader from "@/components/Loader";
import PageHeader from "@/components/PageHeader";
import { TableHeaderCell } from "@/components/TableHeaderCell";

type Customer = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  mobileNumber?: string;
  createdAt: string;
  Booking: {
    id: string;
    bookingNumber: string;
    createdAt: string;
    status: string;
    total: number;
  }[];
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("Newest");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/customers");
        const data = await res.json();

        if (!res.ok) throw new Error(data.error || "Failed to fetch customers");
        setCustomers(data);
      } catch (err) {
        console.error("Fetch customers error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCustomers();
  }, []);

  // Filter customers
  const filteredCustomers = customers.filter((c) => {
    const fullName = `${c.firstName} ${c.lastName}`.toLowerCase();
    return (
      fullName.includes(searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.mobileNumber || "").includes(searchTerm)
    );
  });

  // Sort customers
  const sortedCustomers = [...filteredCustomers].sort((a, b) => {
    if (sortBy === "Newest")
      return (
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    if (sortBy === "Oldest")
      return (
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
    if (sortBy === "Name A-Z")
      return `${a.firstName} ${a.lastName}`.localeCompare(
        `${b.firstName} ${b.lastName}`
      );
    if (sortBy === "Name Z-A")
      return `${b.firstName} ${b.lastName}`.localeCompare(
        `${a.firstName} ${a.lastName}`
      );
    return 0;
  });

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <main className="flex-1 overflow-auto">
        <PageHeader headerLabel="Customers" subHeaderLabel="Manage your customers" />

        <div className="p-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-4 sm:space-y-0">
            <div className="relative w-full sm:w-80">
              <label htmlFor="customer-search" className="sr-only">Search customers</label>
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" aria-hidden="true" />
              <input
                id="customer-search"
                type="search"
                placeholder="Search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none"
              />
            </div>

            <div className="flex items-center space-x-2">
              <label htmlFor="customer-sort" className="text-sm text-gray-500">Sort by:</label>
              <select
                id="customer-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none bg-white"
              >
                <option>Newest</option>
                <option>Oldest</option>
                <option>Name A-Z</option>
                <option>Name Z-A</option>
              </select>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            {loading ? (
              <div className="p-4">
                {/* Desktop skeleton table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <TableHeaderCell>Customer Name</TableHeaderCell>
                        <TableHeaderCell>Phone Number</TableHeaderCell>
                        <TableHeaderCell>Email</TableHeaderCell>
                        <TableHeaderCell>Bookings</TableHeaderCell>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <tr key={i} className="animate-pulse">
                          <td className="px-6 py-4">
                            <div className="h-4 bg-gray-200 rounded w-40" />
                          </td>
                          <td className="px-6 py-4">
                            <div className="h-4 bg-gray-200 rounded w-28" />
                          </td>
                          <td className="px-6 py-4">
                            <div className="h-4 bg-gray-200 rounded w-52" />
                          </td>
                          <td className="px-6 py-4">
                            <div className="h-4 bg-gray-200 rounded w-16" />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile skeleton cards */}
                <div className="md:hidden divide-y divide-gray-200">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="p-4 bg-white animate-pulse">
                      <div className="flex justify-between items-center mb-2">
                        <div className="h-4 bg-gray-200 rounded w-32" />
                        <div className="h-3 bg-gray-200 rounded w-12" />
                      </div>
                      <div className="h-3 bg-gray-200 rounded w-40 mb-2" />
                      <div className="h-3 bg-gray-200 rounded w-52" />
                    </div>
                  ))}
                </div>
              </div>
            ) : ( customers.length === 0 ) ? (
              <>
                <div className="col-span-full flex items-center justify-center">
                  <div className=" p-6 sm:p-8 text-center w-full max-w-md">
                    <h2 className="text-xl sm:text-2xl font-semibold text-gray-800">
                      No Customers Yet
                    </h2>
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Desktop Table */}
                <div className="p-4">
                  <div className="hidden md:block overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <TableHeaderCell>Customer Name</TableHeaderCell>
                          <TableHeaderCell>Phone Number</TableHeaderCell>
                          <TableHeaderCell>Email</TableHeaderCell>
                          <TableHeaderCell>Bookings</TableHeaderCell>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {sortedCustomers.map((c) => (
                          <tr
                            key={c.id}
                            className="hover:bg-gray-50 transition-colors duration-150"
                          >
                            <td className="px-6 py-4 text-sm font-medium text-gray-900">
                              {c.firstName} {c.lastName}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600">
                              {c.mobileNumber || "-"}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600">
                              {c.email}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600">
                              {c.Booking.length} orders
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                {/* Mobile Cards */}
                <div className="md:hidden divide-y divide-gray-200">
                  {sortedCustomers.map((c) => (
                    <div key={c.id} className="p-4 bg-white">
                      <div className="flex justify-between items-center mb-2">
                        <p className="text-sm font-semibold text-gray-900">
                          {c.firstName} {c.lastName}
                        </p>
                        <span className="text-xs text-gray-500">
                          {c.Booking.length} orders
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mb-1">
                        📞 {c.mobileNumber || "N/A"}
                      </p>
                      <p className="text-xs text-gray-600 truncate">✉️ {c.email}</p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

