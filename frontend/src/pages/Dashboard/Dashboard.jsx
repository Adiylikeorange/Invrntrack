import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import {
  HiOutlineCube, HiOutlineCheckCircle, HiOutlineExclamation,
  HiOutlineBan, HiOutlineUsers, HiOutlinePlus, HiOutlineSparkles,
} from 'react-icons/hi';

const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899'];

function StatCard({ icon: Icon, label, value, color, bg }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center`}>
          <Icon className={`text-2xl ${color}`} />
        </div>
      </div>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500 mt-1">{label}</p>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [categoryStats, setCategoryStats] = useState([]);
  const [recentItems, setRecentItems] = useState([]);
  const [monthlyStats, setMonthlyStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [aiInsights, setAiInsights] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [s, c, r, m] = await Promise.all([
          API.get('/dashboard/stats'),
          API.get('/dashboard/category-stats'),
          API.get('/dashboard/recent-items'),
          API.get('/dashboard/monthly-stats'),
        ]);
        setStats(s.data);
        setCategoryStats(c.data);
        setRecentItems(r.data);
        setMonthlyStats(m.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();

    // Fetch AI insights (non-blocking)
    setAiLoading(true);
    API.get('/ai/insights')
      .then(({ data }) => setAiInsights(data.insights))
      .catch(() => setAiInsights(''))
      .finally(() => setAiLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const pieData = categoryStats.map((s) => ({ name: s._id, value: s.count }));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome back, {user?.name || 'User'}</p>
        </div>
        <Link
          to="/inventory/add"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition no-underline"
        >
          <HiOutlinePlus /> Add New Item
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={HiOutlineCube} label="Total Items" value={stats?.totalItems || 0} color="text-indigo-600" bg="bg-indigo-50" />
        <StatCard icon={HiOutlineCheckCircle} label="In Stock" value={stats?.inStock || 0} color="text-green-600" bg="bg-green-50" />
        <StatCard icon={HiOutlineExclamation} label="Low Stock" value={stats?.lowStock || 0} color="text-amber-600" bg="bg-amber-50" />
        <StatCard icon={HiOutlineBan} label="Out of Stock" value={stats?.outOfStock || 0} color="text-red-600" bg="bg-red-50" />
      </div>

      {/* AI Insights */}
      <div className="rounded-2xl border border-indigo-100 p-6" style={{ background: 'linear-gradient(135deg, #eef2ff, #f5f3ff)' }}>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
            <HiOutlineSparkles className="text-white text-lg" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">AI Insights</h3>
            <p className="text-xs text-gray-500">Powered by Gemini</p>
          </div>
        </div>
        {aiLoading ? (
          <div className="flex items-center gap-3 py-4">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-indigo-600"></div>
            <span className="text-sm text-gray-500">Analyzing your inventory...</span>
          </div>
        ) : aiInsights ? (
          <p className="text-sm text-gray-700 leading-relaxed">{aiInsights}</p>
        ) : (
          <p className="text-sm text-gray-400">AI insights unavailable. Make sure GEMINI_API_KEY is set in your .env file.</p>
        )}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Items Added (Monthly)</h3>
          {monthlyStats.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={monthlyStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="items" fill="#6366f1" radius={[6, 6, 0, 0]} name="Items" />
                <Bar dataKey="quantity" fill="#22c55e" radius={[6, 6, 0, 0]} name="Quantity" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-center py-12">No monthly data yet</p>
          )}
        </div>

        {/* Pie Chart */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Items by Category</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="value"
                  label={({ name, value }) => `${name} (${value})`}
                  labelLine={false}
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-400 text-center py-12">No category data yet</p>
          )}
        </div>
      </div>

      {/* Category Breakdown + Recent Items */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Category Breakdown</h3>
          <div className="space-y-3">
            {categoryStats.map((cat, i) => (
              <div key={cat._id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: COLORS[i % COLORS.length] }}
                  />
                  <span className="text-sm text-gray-700">{cat._id}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-500">{cat.count} items</span>
                  <span className="text-sm font-medium text-gray-900">{cat.totalQuantity} units</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Items */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recently Added</h3>
            <Link to="/inventory" className="text-sm text-indigo-600 hover:underline no-underline">View all</Link>
          </div>
          <div className="space-y-3">
            {recentItems.map((item) => (
              <Link
                key={item._id}
                to={`/inventory/${item._id}`}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition no-underline"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900">{item.name}</p>
                  <p className="text-xs text-gray-500">{item.category}</p>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-semibold ${item.quantity <= item.minStockLevel ? 'text-red-600' : 'text-green-600'}`}>
                    {item.quantity} units
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
