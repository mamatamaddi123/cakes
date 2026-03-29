import { API_BASE_URL } from "../../config";

import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaChartLine, FaShoppingBag, FaStore, FaMoneyBillWave, FaMotorcycle, FaCalendarAlt } from "react-icons/fa";
import { toast } from "react-toastify";

const Reports = () => {
  const [stats, setStats] = useState(null);
  const [deliveryBoyReport, setDeliveryBoyReport] = useState([]);
  const [allDeliveryBoys, setAllDeliveryBoys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reportLoading, setReportLoading] = useState(false);
  
  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const [filters, setFilters] = useState({
    deliveryBoyId: "",
    startDate: getTodayDate(),
    endDate: getTodayDate()
  });

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/adminorder/stats`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("adminToken")}` }
      });
      setStats(response.data.stats);
    } catch (error) {
      toast.error("Failed to fetch dashboard stats");
    }
  };

  const fetchAllBoys = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/admin/delivery-boys/all`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("adminToken")}` }
      });
      setAllDeliveryBoys(response.data.deliveryBoys || []);
    } catch (error) {
      console.error("Failed to fetch delivery boys list");
    }
  };

  const fetchDeliveryReport = async () => {
    setReportLoading(true);
    try {
      const { deliveryBoyId, startDate, endDate } = filters;
      const params = new URLSearchParams();
      if (deliveryBoyId) params.append("deliveryBoyId", deliveryBoyId);
      if (startDate) params.append("startDate", startDate);
      if (endDate) params.append("endDate", endDate);

      const response = await axios.get(`${API_BASE_URL}/api/admin/delivery-boys/report?${params.toString()}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("adminToken")}` }
      });
      setDeliveryBoyReport(response.data.report);
    } catch (error) {
      toast.error("Failed to fetch delivery report");
    } finally {
      setReportLoading(false);
    }
  };

  useEffect(() => {
    Promise.all([fetchStats(), fetchAllBoys()]).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchDeliveryReport();
  }, [filters]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const clearFilters = () => {
    setFilters({ 
      deliveryBoyId: "", 
      startDate: getTodayDate(), 
      endDate: getTodayDate() 
    });
  };

  if (loading) return <div className="p-8">Loading reports...</div>;

  return (
    <div className="p-2">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div className="bg-white p-4 rounded-[20px] border border-slate-200 shadow-sm flex items-center gap-4 min-w-[200px]">
          <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
            <FaMoneyBillWave className="text-orange-600 text-sm" />
          </div>
          <div>
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">COD Pending</p>
            <h3 className="text-lg font-black text-slate-900">₹{deliveryBoyReport.reduce((sum, b) => sum + parseFloat(b.pending_cash), 0).toLocaleString()}</h3>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            name="deliveryBoyId"
            value={filters.deliveryBoyId}
            onChange={handleFilterChange}
            className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-sm"
          >
            <option value="">All Delivery Boys</option>
            {allDeliveryBoys.map(boy => (
              <option key={boy.id} value={boy.id}>{boy.name}</option>
            ))}
          </select>

          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 shadow-sm">
            <FaCalendarAlt className="text-slate-400 text-xs" />
            <input
              type="date"
              name="startDate"
              value={filters.startDate}
              onChange={handleFilterChange}
              className="bg-transparent text-sm font-medium text-slate-600 focus:outline-none w-32"
              placeholder="Start Date"
            />
            <span className="text-slate-400">-</span>
            <input
              type="date"
              name="endDate"
              value={filters.endDate}
              onChange={handleFilterChange}
              className="bg-transparent text-sm font-medium text-slate-600 focus:outline-none w-32"
              placeholder="End Date"
            />
          </div>

          {(filters.deliveryBoyId || filters.startDate !== getTodayDate() || filters.endDate !== getTodayDate()) && (
            <button
              onClick={clearFilters}
              className="px-4 py-2 text-sm font-bold text-red-500 hover:bg-red-50 rounded-xl transition-colors bg-white border border-slate-200 shadow-sm"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <FaMotorcycle className="text-slate-400 text-lg" />
          <h2 className="text-lg font-bold text-slate-900">Delivery Boy Collections</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Delivery Person</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Orders Delivered</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Cash Collected</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Pending with Boy</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reportLoading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-slate-500 text-sm">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <div className="w-8 h-8 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
                      <p>Loading report data...</p>
                    </div>
                  </td>
                </tr>
              ) : deliveryBoyReport.length > 0 ? (
                deliveryBoyReport.map((boy) => (
                  <tr key={boy.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-slate-900">{boy.name}</p>
                      <p className="text-[10px] text-slate-500">{boy.email}</p>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-600">{boy.total_delivered}</td>
                    <td className="px-6 py-4 text-sm font-bold text-green-600">₹{parseFloat(boy.total_collected || 0).toLocaleString()}</td>
                    <td className="px-6 py-4 text-sm font-bold text-orange-600">₹{parseFloat(boy.pending_cash || 0).toLocaleString()}</td>
                    <td className="px-6 py-4 text-right">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${parseFloat(boy.pending_cash) > 0 ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'}`}>
                        {parseFloat(boy.pending_cash) > 0 ? 'Cash Due' : 'Cleared'}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-slate-500 text-sm">
                    No data found for the selected filters
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;
