"use client";

import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import {
  LayoutDashboard,
  Users,
  BarChart3,
  Plus,
  TrendingUp,
  DollarSign,
  CheckCircle2,
  Clock,
  Search,
  X,
  Menu,
} from "lucide-react";
import {
  BarChart,
  Bar,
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

interface Client {
  id: string;
  client_name: string;
  email: string;
  project_value: number;
  status: "Lead" | "Active" | "Completed";
}

export default function Dashboard() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "clients" | "analytics"
  >("dashboard");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Data States
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal & Form States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    client_name: "",
    email: "",
    project_value: "",
    status: "Lead" as "Lead" | "Active" | "Completed",
  });

  useEffect(() => {
    fetchClients();
  }, []);

  async function fetchClients() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("clients")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      if (data) setClients(data);
    } catch (err) {
      console.error("Error fetching clients:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddClient(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const { data, error } = await supabase
        .from("clients")
        .insert([
          {
            client_name: formData.client_name,
            email: formData.email,
            project_value: Number(formData.project_value),
            status: formData.status,
          },
        ])
        .select();

      if (error) throw error;
      if (data) {
        setClients([data[0], ...clients]);
        setIsModalOpen(false);
        setFormData({
          client_name: "",
          email: "",
          project_value: "",
          status: "Lead",
        });
      }
    } catch (err) {
      alert("Gagal menambahkan klien. Cek console.");
    } finally {
      setIsSubmitting(false);
    }
  }

  // Analytics Calculations
  const totalRevenue = clients.reduce(
    (sum, c) => sum + Number(c.project_value),
    0,
  );
  const activeProjects = clients.filter((c) => c.status === "Active").length;

  // Data for Recharts
  const statusData = [
    {
      name: "Active",
      value: clients.filter((c) => c.status === "Active").length,
      color: "#10b981",
    },
    {
      name: "Lead",
      value: clients.filter((c) => c.status === "Lead").length,
      color: "#f59e0b",
    },
    {
      name: "Completed",
      value: clients.filter((c) => c.status === "Completed").length,
      color: "#6366f1",
    },
  ].filter((d) => d.value > 0);

  const chartData = clients.map((c) => ({
    name:
      c.client_name.substring(0, 10) + (c.client_name.length > 10 ? "..." : ""),
    Revenue: Number(c.project_value),
  }));

  // Reusable Component: Data Table
  const ClientTable = () => (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-sm">
      <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/80">
        <h2 className="font-semibold text-sm">Client Database</h2>
        <div className="relative hidden sm:block">
          <Search size={14} className="absolute left-3 top-2.5 text-zinc-500" />
          <input
            type="text"
            placeholder="Search clients..."
            className="bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 pl-8 pr-4 py-2 rounded-lg focus:outline-none focus:border-indigo-500 w-52"
          />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-zinc-400 whitespace-nowrap">
          <thead className="bg-zinc-950/50 text-xs uppercase tracking-wider text-zinc-500 border-b border-zinc-800">
            <tr>
              <th className="px-6 py-4">Client Name</th>
              <th className="px-6 py-4">Email</th>
              <th className="px-6 py-4">Value</th>
              <th className="px-6 py-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            {loading ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-zinc-500">
                  Syncing with Supabase...
                </td>
              </tr>
            ) : clients.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-zinc-500">
                  No clients found.
                </td>
              </tr>
            ) : (
              clients.map((client) => (
                <tr key={client.id} className="hover:bg-zinc-800/30 transition">
                  <td className="px-6 py-4 font-medium text-zinc-200">
                    {client.client_name}
                  </td>
                  <td className="px-6 py-4 text-zinc-400">{client.email}</td>
                  <td className="px-6 py-4 font-medium text-zinc-200">
                    ${Number(client.project_value).toLocaleString()}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium ${
                        client.status === "Active"
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          : client.status === "Lead"
                            ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                            : "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
                      }`}
                    >
                      {client.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col md:flex-row h-screen bg-zinc-950 text-zinc-100 font-sans relative overflow-x-hidden">
      {/* --- MOBILE HEADER BAR (Tampil hanya di layar HP) --- */}
      <div className="md:hidden flex items-center justify-between p-4 bg-zinc-900 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white">
            C
          </div>
          <span className="font-bold text-lg tracking-wide">ClientSync</span>
        </div>
        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className="p-2 text-zinc-400 hover:text-white rounded-lg border border-zinc-800 bg-zinc-950"
        >
          <Menu size={20} />
        </button>
      </div>

      {/* --- MOBILE DRAWER NAVIGATION (Menu Geser HP) --- */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 md:hidden flex">
          <div className="w-64 bg-zinc-900 border-r border-zinc-800 p-6 flex flex-col justify-between h-full shadow-2xl animate-in slide-in-from-left duration-300">
            <div>
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white">
                    C
                  </div>
                  <span className="font-bold text-lg tracking-wide">
                    ClientSync
                  </span>
                </div>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-zinc-400 hover:text-white"
                >
                  <X size={20} />
                </button>
              </div>
              <nav className="space-y-2">
                <button
                  onClick={() => {
                    setActiveTab("dashboard");
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition ${activeTab === "dashboard" ? "bg-indigo-600/10 text-indigo-400" : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"}`}
                >
                  <LayoutDashboard size={18} /> Dashboard
                </button>
                <button
                  onClick={() => {
                    setActiveTab("clients");
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition ${activeTab === "clients" ? "bg-indigo-600/10 text-indigo-400" : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"}`}
                >
                  <Users size={18} /> Clients Database
                </button>
                <button
                  onClick={() => {
                    setActiveTab("analytics");
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition ${activeTab === "analytics" ? "bg-indigo-600/10 text-indigo-400" : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"}`}
                >
                  <BarChart3 size={18} /> Analytics & ROI
                </button>
              </nav>
            </div>
            <div className="flex items-center gap-3 pt-4 border-t border-zinc-800">
              <div className="w-9 h-9 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-semibold">
                Y
              </div>
              <div>
                <p className="text-sm font-medium">yafsatech</p>
                <p className="text-xs text-zinc-500">Pro Developer</p>
              </div>
            </div>
          </div>
          {/* Klik di luar menu untuk menutup */}
          <div
            className="flex-1"
            onClick={() => setIsMobileMenuOpen(false)}
          ></div>
        </div>
      )}

      {/* MODAL FORM ADD CLIENT */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center p-5 border-b border-zinc-800">
              <h2 className="text-lg font-semibold">Add New Client</h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddClient} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">
                  Client Name
                </label>
                <input
                  required
                  type="text"
                  value={formData.client_name}
                  onChange={(e) =>
                    setFormData({ ...formData, client_name: e.target.value })
                  }
                  className="w-full bg-zinc-950 border border-zinc-800 text-sm text-zinc-200 px-3 py-2.5 rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">
                  Email Address
                </label>
                <input
                  required
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full bg-zinc-950 border border-zinc-800 text-sm text-zinc-200 px-3 py-2.5 rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">
                  Project Value ($)
                </label>
                <input
                  required
                  type="number"
                  min="0"
                  value={formData.project_value}
                  onChange={(e) =>
                    setFormData({ ...formData, project_value: e.target.value })
                  }
                  className="w-full bg-zinc-950 border border-zinc-800 text-sm text-zinc-200 px-3 py-2.5 rounded-lg focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">
                  Project Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      status: e.target.value as "Lead" | "Active" | "Completed",
                    })
                  }
                  className="w-full bg-zinc-950 border border-zinc-800 text-sm text-zinc-200 px-3 py-2.5 rounded-lg focus:outline-none focus:border-indigo-500"
                >
                  <option value="Lead">Lead</option>
                  <option value="Active">Active</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2.5 rounded-lg border border-zinc-700 text-zinc-300 text-sm hover:bg-zinc-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium"
                >
                  {isSubmitting ? "Saving..." : "Save Client"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- DESKTOP SIDEBAR NAVIGATION (Hanya tampil di Desktop) --- */}
      <aside className="w-64 border-r border-zinc-800 bg-zinc-900/50 p-6 flex flex-col justify-between hidden md:flex">
        <div>
          <div className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white">
              C
            </div>
            <span className="font-bold text-lg tracking-wide">ClientSync</span>
          </div>
          <nav className="space-y-2">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition ${activeTab === "dashboard" ? "bg-indigo-600/10 text-indigo-400" : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"}`}
            >
              <LayoutDashboard size={18} /> Dashboard
            </button>
            <button
              onClick={() => setActiveTab("clients")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition ${activeTab === "clients" ? "bg-indigo-600/10 text-indigo-400" : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"}`}
            >
              <Users size={18} /> Clients Database
            </button>
            <button
              onClick={() => setActiveTab("analytics")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition ${activeTab === "analytics" ? "bg-indigo-600/10 text-indigo-400" : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"}`}
            >
              <BarChart3 size={18} /> Analytics & ROI
            </button>
          </nav>
        </div>
        <div className="flex items-center gap-3 pt-4 border-t border-zinc-800">
          <div className="w-9 h-9 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-semibold">
            Y
          </div>
          <div>
            <p className="text-sm font-medium">yafsatech</p>
            <p className="text-xs text-zinc-500">Pro Developer</p>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight capitalize">
              {activeTab} Portal
            </h1>
            <p className="text-sm text-zinc-400">
              Manage your SaaS business effectively.
            </p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2.5 rounded-lg shadow-lg shadow-indigo-600/20 w-full sm:w-auto justify-center"
          >
            <Plus size={16} /> Add Client
          </button>
        </div>

        {/* TAB 1: DASHBOARD */}
        {activeTab === "dashboard" && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-5 rounded-xl bg-zinc-900 border border-zinc-800">
                <div className="flex justify-between items-start text-zinc-400 mb-2">
                  <span className="text-xs uppercase font-semibold">
                    Total Revenue
                  </span>
                  <DollarSign size={18} className="text-emerald-400" />
                </div>
                <p className="text-2xl font-bold">
                  ${totalRevenue.toLocaleString()}
                </p>
              </div>
              <div className="p-5 rounded-xl bg-zinc-900 border border-zinc-800">
                <div className="flex justify-between items-start text-zinc-400 mb-2">
                  <span className="text-xs uppercase font-semibold">
                    Active Deals
                  </span>
                  <Clock size={18} className="text-amber-400" />
                </div>
                <p className="text-2xl font-bold">{activeProjects}</p>
              </div>
              <div className="p-5 rounded-xl bg-zinc-900 border border-zinc-800">
                <div className="flex justify-between items-start text-zinc-400 mb-2">
                  <span className="text-xs uppercase font-semibold">
                    Total Clients
                  </span>
                  <Users size={18} className="text-indigo-400" />
                </div>
                <p className="text-2xl font-bold">{clients.length}</p>
              </div>
            </div>
            <ClientTable />
          </div>
        )}

        {/* TAB 2: CLIENTS DATABASE */}
        {activeTab === "clients" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <ClientTable />
          </div>
        )}

        {/* TAB 3: ANALYTICS */}
        {activeTab === "analytics" && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Bar Chart */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                <h3 className="text-sm font-semibold mb-6">
                  Revenue by Client
                </h3>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#27272a"
                        vertical={false}
                      />
                      <XAxis
                        dataKey="name"
                        stroke="#a1a1aa"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        stroke="#a1a1aa"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `$${value}`}
                      />
                      <Tooltip
                        cursor={{ fill: "#27272a" }}
                        contentStyle={{
                          backgroundColor: "#18181b",
                          border: "1px solid #27272a",
                          borderRadius: "8px",
                        }}
                      />
                      <Bar
                        dataKey="Revenue"
                        fill="#4f46e5"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Pie Chart */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
                <h3 className="text-sm font-semibold mb-6">
                  Project Status Distribution
                </h3>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {statusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#18181b",
                          border: "1px solid #27272a",
                          borderRadius: "8px",
                        }}
                      />
                      <Legend verticalAlign="bottom" height={36} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
