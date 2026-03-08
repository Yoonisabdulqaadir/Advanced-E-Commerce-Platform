"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import { usePathname } from "next/navigation";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { StatsCard } from "@/components/dashboard/stats-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminService } from "@/services/admin";
import { formatCurrency } from "@/lib/utils";
import type { User } from "@/types";

const chartColors = ["#2563eb", "#f59e0b", "#0ea5e9", "#10b981", "#8b5cf6"];
const monthNames = ["", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const fallbackSalesData = [
  { month: "Jan", sales: 12000, orders: 420 },
  { month: "Feb", sales: 15800, orders: 510 },
  { month: "Mar", sales: 18900, orders: 620 },
  { month: "Apr", sales: 17500, orders: 580 },
  { month: "May", sales: 22100, orders: 710 },
  { month: "Jun", sales: 24600, orders: 790 }
];

const fallbackUsers: User[] = [
  { _id: "U-1032", name: "Ava Johnson", email: "ava@example.com", role: "customer" },
  { _id: "U-1033", name: "Noah Parker", email: "noah@example.com", role: "vendor" },
  { _id: "U-1034", name: "Sophia Lee", email: "sophia@example.com", role: "customer" }
];

export function AdminOverview() {
  const pathname = usePathname();
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState<User[]>(fallbackUsers);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stats, setStats] = useState({
    totalRevenue: 148920,
    totalOrders: 3242,
    totalUsers: 10582,
    totalProducts: 1238,
    lowStockProducts: 23
  });
  const [salesData, setSalesData] = useState(fallbackSalesData);
  const [bestSellingData, setBestSellingData] = useState([
    { name: "Headphones", value: 35 },
    { name: "Shoes", value: 24 },
    { name: "Smartwatch", value: 18 },
    { name: "Phones", value: 23 }
  ]);
  const [categoryDistribution, setCategoryDistribution] = useState([
    { name: "Electronics", value: 38 },
    { name: "Shoes", value: 22 },
    { name: "Clothing", value: 19 },
    { name: "Accessories", value: 21 }
  ]);

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      setError("");
      try {
        const [metricsRes, usersRes] = await Promise.all([adminService.metrics(), adminService.users("page=1&limit=12")]);

        const metrics = metricsRes.data;
        setStats({
          totalRevenue: metrics.totalRevenue,
          totalOrders: metrics.totalOrders,
          totalUsers: metrics.totalUsers,
          totalProducts: metrics.totalProducts,
          lowStockProducts: metrics.lowStockProducts
        });

        const monthly = metrics.monthlyRevenue
          .map((item) => ({
            month: monthNames[item._id] || `M${item._id}`,
            sales: item.revenue,
            orders: item.orders
          }))
          .sort((a, b) => monthNames.indexOf(a.month) - monthNames.indexOf(b.month));

        if (monthly.length) setSalesData(monthly);

        const bestSelling = metrics.bestSellingProducts
          .filter((item) => item.sold > 0)
          .map((item) => ({
            name: item.name || "Product",
            value: item.sold
          }));
        if (bestSelling.length) setBestSellingData(bestSelling.slice(0, 6));

        const categoryShare = metrics.categoryDistribution
          .filter((item) => item.count > 0)
          .map((item) => ({
            name: item._id || "Other",
            value: item.count
          }));
        if (categoryShare.length) setCategoryDistribution(categoryShare);

        setUsers(usersRes.data.users || fallbackUsers);
      } catch {
        setError("Using fallback dashboard data. Login as admin and ensure backend is running to view live metrics.");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const filteredUsers = useMemo(() => {
    if (!search.trim()) return users;
    return users.filter(
      (user) =>
        user.name.toLowerCase().includes(search.toLowerCase()) || user.email.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, users]);

  return (
    <div className="grid gap-6 lg:grid-cols-[250px_1fr]">
      <DashboardSidebar pathname={pathname} />
      <div className="space-y-6">
        {error ? <p className="rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p> : null}

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatsCard title="Total Revenue" value={formatCurrency(stats.totalRevenue)} trend="+12.8% this month" />
          <StatsCard title="Total Orders" value={stats.totalOrders.toLocaleString()} trend="+8.4% this month" />
          <StatsCard title="Total Users" value={stats.totalUsers.toLocaleString()} trend="+4.2% this month" />
          <StatsCard title="Total Products" value={stats.totalProducts.toLocaleString()} trend={`${stats.lowStockProducts} low stock alerts`} />
        </section>

        <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="mb-3 text-lg font-black">Sales Analytics</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="sales" stroke="#2563eb" strokeWidth={3} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="orders" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="mb-3 text-lg font-black">Monthly Revenue</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="sales" fill="#2563eb" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="mb-3 text-lg font-black">Best Selling Products</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={bestSellingData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                    {bestSellingData.map((entry, index) => (
                      <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="mb-3 text-lg font-black">Category Distribution</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={100}
                    paddingAngle={4}
                  >
                    {categoryDistribution.map((entry, index) => (
                      <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-black">Users Management</h2>
            <Button variant="secondary">
              <Download className="mr-1.5 h-4 w-4" />
              Export CSV
            </Button>
          </div>

          <div className="mb-4 flex max-w-sm items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search user..." value={search} onChange={(event) => setSearch(event.target.value)} />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="pb-2">ID</th>
                  <th className="pb-2">User</th>
                  <th className="pb-2">Role</th>
                  <th className="pb-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {(loading ? fallbackUsers : filteredUsers).map((row) => (
                  <tr key={row._id} className="border-t border-border">
                    <td className="py-3">{row._id}</td>
                    <td className="py-3">
                      <p className="font-medium">{row.name}</p>
                      <p className="text-xs text-muted-foreground">{row.email}</p>
                    </td>
                    <td className="py-3 capitalize">{row.role}</td>
                    <td className="py-3">
                      <span className="rounded-full bg-success/15 px-2 py-1 text-xs text-success">active</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
