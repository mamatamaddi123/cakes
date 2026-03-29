import { API_BASE_URL } from "../config";
import React, { useState, useEffect } from "react";
import {
  FaBox,
  FaUsers,
  FaShoppingCart,
  FaRupeeSign,
  FaArrowRight,
  FaClock,
  FaCheckCircle,
  FaChartLine,
  FaChartPie,
  FaCashRegister,
} from "react-icons/fa";
import { Link } from "react-router-dom";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const AdminDashboard = () => {
  const [stats, setStats] = useState([
    {
      label: "Total Revenue",
      value: "₹0",
      icon: <FaRupeeSign />,
      color: "bg-blue-600",
      key: "totalRevenue",
      trend: "+12.5%",
      trendColor: "text-emerald-500",
    },
    {
      label: "Total Orders",
      value: "0",
      icon: <FaShoppingCart />,
      color: "bg-emerald-600",
      key: "totalOrders",
      trend: "+8.2%",
      trendColor: "text-emerald-500",
    },
    {
      label: "Total Products",
      value: "0",
      icon: <FaBox />,
      color: "bg-violet-600",
      key: "totalProducts",
      trend: "+2.4%",
      trendColor: "text-emerald-500",
    },
    {
      label: "Active Customers",
      value: "0",
      icon: <FaUsers />,
      color: "bg-amber-600",
      key: "totalCustomers",
      trend: "+5.1%",
      trendColor: "text-emerald-500",
    },
  ]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [salesData, setSalesData] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Fetch Metrics
        const metricsRes = await fetch(
          `${API_BASE_URL}/api/admin/dashboard/metrics`,
        );
        if (!metricsRes.ok) throw new Error("Failed to fetch metrics");
        const metricsData = await metricsRes.json();

        setStats((prev) =>
          prev.map((stat) => {
            if (stat.key === "totalRevenue")
              return {
                ...stat,
                value: `₹${parseFloat(metricsData.total_sales || 0).toLocaleString()}`,
              };
            if (stat.key === "totalOrders")
              return {
                ...stat,
                value: metricsData.total_orders?.toString() || "0",
              };
            if (stat.key === "totalProducts")
              return {
                ...stat,
                value: metricsData.total_products?.toString() || "0",
              };
            if (stat.key === "totalCustomers")
              return {
                ...stat,
                value: metricsData.total_customers?.toString() || "0",
              };
            return stat;
          }),
        );

        // Fetch Sales Report Data
        const salesRes = await fetch(
          `${API_BASE_URL}/api/admin/dashboard/sales`,
        );
        if (!salesRes.ok) throw new Error("Failed to fetch sales");
        const salesDataRaw = await salesRes.json();
        setSalesData(
          salesDataRaw.map((item) => ({
            name: new Date(item.date).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            }),
            sales: parseFloat(item.daily_total) || 0,
          })),
        );

        // Fetch Top Products Data
        const topProductsRes = await fetch(
          `${API_BASE_URL}/api/admin/dashboard/top-products`,
        );
        if (!topProductsRes.ok) throw new Error("Failed to fetch top products");
        const topProductsData = await topProductsRes.json();
        setTopProducts(
          topProductsData.map((item) => ({
            name: item.name,
            value: parseInt(item.total_sold),
          })),
        );

        // Fetch Recent Orders
        const ordersRes = await fetch(`${API_BASE_URL}/api/adminorder/orders`);
        if (!ordersRes.ok) throw new Error("Failed to fetch orders");
        const ordersData = await ordersRes.json();
        setRecentOrders(
          Array.isArray(ordersData) ? ordersData.slice(0, 8) : [],
        );
      } catch (err) {
        console.error("Error fetching dashboard data:", err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "delivered":
        return "text-emerald-600 bg-emerald-50";
      case "pending":
        return "text-amber-600 bg-amber-50";
      case "cancelled":
        return "text-rose-600 bg-rose-50";
      default:
        return "text-blue-600 bg-blue-50";
    }
  };

  return (
    <div className="p-4 bg-slate-50/50 min-h-screen">
      {/* Action Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
         <Link to="/admin/store-billing" className="bg-gradient-to-r from-green-600 to-emerald-600 text-white p-6 rounded-[1.5rem] shadow-lg shadow-green-600/20 flex items-center justify-between hover:scale-[1.02] transition-all duration-300 group relative overflow-hidden">
            <div className="relative z-10 flex items-center gap-5">
                <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-2xl shadow-inner">
                    <FaCashRegister />
                </div>
                <div>
                    <h2 className="text-xl font-bold tracking-tight">Store Billing</h2>
                    <p className="text-green-100 text-xs font-medium uppercase tracking-wider mt-1">Create POS Order</p>
                </div>
            </div>
            <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
            <FaArrowRight className="relative z-10 text-xl opacity-70 group-hover:opacity-100 group-hover:translate-x-2 transition-all" />
        </Link>
         
        <Link
          to="/admin/orders"
          className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 rounded-[1.5rem] shadow-lg shadow-blue-600/20 flex items-center justify-between hover:scale-[1.02] transition-all duration-300 group relative overflow-hidden"
        >
          <div className="relative z-10 flex items-center gap-5">
            <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-2xl shadow-inner">
              <FaShoppingCart />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight">
                Online Orders
              </h2>
              <p className="text-blue-100 text-xs font-medium uppercase tracking-wider mt-1">
                Manage Web Orders
              </p>
            </div>
          </div>
          <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          <FaArrowRight className="relative z-10 text-xl opacity-70 group-hover:opacity-100 group-hover:translate-x-2 transition-all" />
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {stats.map((stat, idx) => (
          <div
            key={idx}
            className="bg-white p-5 rounded-[1.5rem] shadow-sm border border-slate-100 flex flex-col gap-4 hover:shadow-md transition-all duration-300"
          >
            <div className="flex justify-between items-start">
              <div
                className={`w-12 h-12 ${stat.color} rounded-2xl flex items-center justify-center text-white text-lg shadow-lg shadow-slate-100`}
              >
                {stat.icon}
              </div>
              <span
                className={`text-[0.65rem] font-bold ${stat.trendColor} bg-emerald-50 px-2 py-1 rounded-lg`}
              >
                {stat.trend}
              </span>
            </div>
            <div>
              <p className="text-[0.65rem] font-semibold text-slate-400 uppercase tracking-widest">
                {stat.label}
              </p>
              <h3 className="text-xl font-bold text-slate-900 mt-0.5">
                {stat.value}
              </h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Sales Chart */}
        <div className="lg:col-span-2 bg-white rounded-[1.5rem] p-6 shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 text-sm">
                <FaChartLine />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Revenue Analysis
                </h2>
                <p className="text-[0.65rem] text-slate-400">
                  Monthly sales performance report
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
              <span className="text-[0.65rem] font-medium text-slate-500">
                Monthly Growth
              </span>
            </div>
          </div>
          <div className="h-[280px] min-h-[280px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#f1f5f9"
                />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "#94a3b8" }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "#94a3b8" }}
                  width={40}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorSales)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Products Pie Chart */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 bg-purple-50 rounded-lg flex items-center justify-center text-purple-600 text-sm">
              <FaChartPie />
            </div>
            <h2 className="text-lg font-medium text-slate-900">Growth Share</h2>
          </div>
          <div className="h-[280px] min-h-[280px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={topProducts}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {topProducts.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                  }}
                />
                <Legend
                  iconType="circle"
                  wrapperStyle={{ fontSize: "11px", paddingTop: "20px" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders Table */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-medium text-slate-900">
              Recent Transactions
            </h2>
            <Link
              to="/admin/orders"
              className="text-blue-600 hover:text-blue-700 text-xs font-medium flex items-center gap-2 group"
            >
              View all{" "}
              <FaArrowRight className="text-[10px] group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-normal">
              <thead>
                <tr className="text-slate-400 text-[10px] font-medium uppercase tracking-wider border-b border-slate-50">
                  <th className="pb-3 font-medium">Order ID</th>
                  <th className="pb-3 font-medium">Customer</th>
                  <th className="pb-3 font-medium text-right">Amount</th>
                  <th className="pb-3 font-medium text-center">Status</th>
                </tr>
              </thead>
              <tbody className="text-xs">
                {recentOrders.length > 0 ? (
                  recentOrders.map((order) => (
                    <tr
                      key={order.order_id || order.id}
                      className="border-b last:border-0 border-slate-50 hover:bg-slate-50/50 transition-colors"
                    >
                      <td className="py-3 text-slate-500 font-normal">
                        #{order.order_id || order.id}
                      </td>
                      <td className="py-3 font-medium text-slate-800">
                        {order.user_name}
                      </td>
                      <td className="py-3 text-slate-900 text-right">
                        ₹{parseFloat(order.total_amount || 0).toLocaleString()}
                      </td>
                      <td className="py-3 text-center">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[0.65rem] font-medium uppercase tracking-wider ${getStatusColor(order.status)}`}
                        >
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="4"
                      className="py-10 text-center text-slate-400"
                    >
                      {loading
                        ? "Loading transactions..."
                        : "No recent transactions found"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h2 className="text-lg font-medium text-slate-900 mb-4">
            Quick Actions
          </h2>
          <div className="space-y-2">
            {[
              {
                label: "Add New Product",
                to: "/admin/products",
                icon: <FaBox />,
                color: "text-blue-600 bg-blue-50",
              },
              {
                label: "Create Discount",
                to: "/admin/discounts",
                icon: <FaShoppingCart />,
                color: "text-purple-600 bg-purple-50",
              },
              {
                label: "Update Inventory",
                to: "/admin/inventory",
                icon: <FaBox />,
                color: "text-orange-600 bg-orange-50",
              },
            ].map((action, i) => (
              <Link
                key={i}
                to={action.to}
                className="w-full flex items-center justify-between p-3.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 ${action.color} rounded-lg flex items-center justify-center text-xs`}
                  >
                    {action.icon}
                  </div>
                  <span className="text-xs font-medium text-slate-700">
                    {action.label}
                  </span>
                </div>
                <FaArrowRight className="text-slate-300 group-hover:text-slate-600 group-hover:translate-x-1 transition-all text-[10px]" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
