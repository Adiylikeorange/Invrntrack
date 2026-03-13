import { useState, useEffect } from 'react';
import API from '../../api/axios';
import {
  HiOutlinePlus, HiOutlinePencil, HiOutlineTrash, HiOutlineRefresh,
  HiOutlineLogin, HiOutlineUserAdd, HiOutlineChevronLeft, HiOutlineChevronRight,
} from 'react-icons/hi';

const actionTypes = ['All', 'ITEM_ADDED', 'ITEM_UPDATED', 'ITEM_DELETED', 'STOCK_UPDATED', 'USER_LOGIN', 'USER_SIGNUP'];

const actionConfig = {
  ITEM_ADDED: { icon: HiOutlinePlus, color: 'text-green-600', bg: 'bg-green-50', label: 'Item Added' },
  ITEM_UPDATED: { icon: HiOutlinePencil, color: 'text-blue-600', bg: 'bg-blue-50', label: 'Item Updated' },
  ITEM_DELETED: { icon: HiOutlineTrash, color: 'text-red-600', bg: 'bg-red-50', label: 'Item Deleted' },
  STOCK_UPDATED: { icon: HiOutlineRefresh, color: 'text-amber-600', bg: 'bg-amber-50', label: 'Stock Updated' },
  USER_LOGIN: { icon: HiOutlineLogin, color: 'text-indigo-600', bg: 'bg-indigo-50', label: 'User Login' },
  USER_SIGNUP: { icon: HiOutlineUserAdd, color: 'text-purple-600', bg: 'bg-purple-50', label: 'User Signup' },
};

export default function ActivityLogs() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20 };
      if (filter !== 'All') params.action = filter;
      const { data } = await API.get('/activity-logs', { params });
      setLogs(data.logs);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [page, filter]);

  const formatDate = (date) => {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
      ' at ' + d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Activity Logs</h1>
          <p className="text-gray-500 mt-1">{total} total activities</p>
        </div>
        <select
          value={filter}
          onChange={(e) => { setFilter(e.target.value); setPage(1); }}
          className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm bg-white outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {actionTypes.map((a) => (
            <option key={a} value={a}>{a === 'All' ? 'All Activities' : actionConfig[a]?.label || a}</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
          </div>
        ) : logs.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-500">No activity logs found</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {logs.map((log) => {
              const config = actionConfig[log.action] || { icon: HiOutlineRefresh, color: 'text-gray-600', bg: 'bg-gray-50', label: log.action };
              const Icon = config.icon;
              return (
                <div key={log._id} className="flex items-start gap-4 p-5 hover:bg-gray-50 transition">
                  <div className={`w-10 h-10 ${config.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`text-lg ${config.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${config.bg} ${config.color}`}>
                        {config.label}
                      </span>
                    </div>
                    <p className="text-sm text-gray-900">{log.details}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-gray-500">by {log.user?.name || 'Unknown'}</span>
                      <span className="text-xs text-gray-300">·</span>
                      <span className="text-xs text-gray-500">{formatDate(log.createdAt)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer bg-white"
          >
            <HiOutlineChevronLeft />
          </button>
          <span className="px-4 py-2 text-sm text-gray-600">Page {page} of {pages}</span>
          <button
            onClick={() => setPage((p) => Math.min(pages, p + 1))}
            disabled={page === pages}
            className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer bg-white"
          >
            <HiOutlineChevronRight />
          </button>
        </div>
      )}
    </div>
  );
}
