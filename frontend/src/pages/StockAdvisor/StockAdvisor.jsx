import { useState, useEffect } from 'react';
import API from '../../api/axios';
import {
    HiOutlineSparkles, HiOutlineRefresh, HiOutlineExclamation,
    HiOutlineCheckCircle, HiOutlineTrendingUp, HiOutlineLightBulb,
    HiOutlineShieldCheck, HiOutlineCube, HiOutlineChartBar,
} from 'react-icons/hi';

const priorityColors = {
    urgent: { bg: '#fef2f2', text: '#dc2626', border: '#fecaca', label: 'Urgent' },
    soon: { bg: '#fffbeb', text: '#d97706', border: '#fde68a', label: 'Soon' },
    monitor: { bg: '#eff6ff', text: '#2563eb', border: '#bfdbfe', label: 'Monitor' },
};

const impactColors = {
    high: { bg: '#f0fdf4', text: '#16a34a', label: '↑ High Impact' },
    medium: { bg: '#eff6ff', text: '#2563eb', label: '→ Medium' },
    low: { bg: '#f8fafc', text: '#64748b', label: '↓ Low' },
};

const categoryIcons = {
    conservation: '🛡️',
    optimization: '⚡',
    cost_saving: '💰',
    prevention: '🔒',
};

export default function StockAdvisor() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchAdvisory = async () => {
        setLoading(true);
        setError('');
        try {
            const { data: advisory } = await API.get('/ai/stock-advisor');
            setData(advisory);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load AI advisory. Make sure GEMINI_API_KEY is configured.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAdvisory();
    }, []);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-96 gap-4">
                <div className="relative">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                        <HiOutlineSparkles className="text-white text-2xl animate-pulse" />
                    </div>
                </div>
                <div className="text-center">
                    <p className="text-lg font-semibold text-gray-900">AI is analyzing your inventory...</p>
                    <p className="text-sm text-gray-500 mt-1">Generating smart stock recommendations</p>
                </div>
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center h-96 gap-4">
                <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center">
                    <HiOutlineExclamation className="text-red-500 text-2xl" />
                </div>
                <p className="text-gray-700 text-center max-w-md">{error}</p>
                <button
                    onClick={fetchAdvisory}
                    className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition flex items-center gap-2"
                >
                    <HiOutlineRefresh /> Retry
                </button>
            </div>
        );
    }

    const statusConfig = {
        healthy: { color: '#16a34a', bg: '#f0fdf4', icon: HiOutlineCheckCircle, label: 'Healthy' },
        needs_attention: { color: '#d97706', bg: '#fffbeb', icon: HiOutlineExclamation, label: 'Needs Attention' },
        critical: { color: '#dc2626', bg: '#fef2f2', icon: HiOutlineExclamation, label: 'Critical' },
    };
    const status = statusConfig[data?.overallStatus] || statusConfig.healthy;
    const StatusIcon = status.icon;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                        <HiOutlineSparkles className="text-white text-lg" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">AI Stock Advisor</h1>
                        <p className="text-sm text-gray-500">Smart recommendations to save & optimize stock</p>
                    </div>
                </div>
                <button
                    onClick={fetchAdvisory}
                    className="inline-flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-xl text-sm text-gray-700 hover:bg-gray-50 transition"
                >
                    <HiOutlineRefresh /> Refresh Analysis
                </button>
            </div>

            {/* Status Banner + Utilization Score */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2 rounded-2xl p-6 border" style={{ background: status.bg, borderColor: `${status.color}30` }}>
                    <div className="flex items-start gap-3">
                        <StatusIcon style={{ color: status.color, fontSize: '24px', marginTop: '2px' }} />
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <span className="text-sm font-semibold px-2.5 py-0.5 rounded-full" style={{ background: `${status.color}20`, color: status.color }}>
                                    {status.label}
                                </span>
                            </div>
                            <p className="text-gray-800 text-sm leading-relaxed">{data?.statusMessage}</p>
                            {data?.monthlySummary && (
                                <p className="text-gray-600 text-xs mt-3 leading-relaxed">{data.monthlySummary}</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Utilization Score */}
                <div className="rounded-2xl bg-white border border-gray-100 p-6 flex flex-col items-center justify-center">
                    <p className="text-xs text-gray-500 uppercase tracking-wider font-medium mb-2">Stock Utilization</p>
                    <div className="relative w-28 h-28">
                        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                            <circle cx="50" cy="50" r="42" fill="none" stroke="#f1f5f9" strokeWidth="8" />
                            <circle
                                cx="50" cy="50" r="42" fill="none"
                                stroke={data?.utilizationScore >= 70 ? '#22c55e' : data?.utilizationScore >= 40 ? '#f59e0b' : '#ef4444'}
                                strokeWidth="8"
                                strokeLinecap="round"
                                strokeDasharray={`${(data?.utilizationScore || 0) * 2.64} 264`}
                            />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-2xl font-bold text-gray-900">{data?.utilizationScore || 0}%</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Restock Recommendations */}
            {data?.restockRecommendations?.length > 0 && (
                <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
                        <HiOutlineTrendingUp className="text-indigo-600" />
                        <h2 className="text-lg font-semibold text-gray-900">Restock Recommendations</h2>
                        <span className="ml-auto text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded-full font-medium">
                            {data.restockRecommendations.length} items
                        </span>
                    </div>
                    <div className="overflow-x-auto">
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ background: '#f8fafc' }}>
                                    {['Item', 'Current', 'Min Required', 'Order Qty', 'Priority', 'Reason'].map((h) => (
                                        <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: '12px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {data.restockRecommendations.map((item, i) => {
                                    const p = priorityColors[item.priority] || priorityColors.monitor;
                                    return (
                                        <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                            <td style={{ padding: '12px 16px', fontSize: '14px', fontWeight: 500, color: '#1e293b' }}>
                                                <div className="flex items-center gap-2">
                                                    <HiOutlineCube className="text-gray-400" />
                                                    {item.itemName}
                                                </div>
                                            </td>
                                            <td style={{ padding: '12px 16px', fontSize: '14px', color: item.currentQty === 0 ? '#dc2626' : '#d97706', fontWeight: 600 }}>
                                                {item.currentQty}
                                            </td>
                                            <td style={{ padding: '12px 16px', fontSize: '14px', color: '#64748b' }}>{item.minRequired}</td>
                                            <td style={{ padding: '12px 16px' }}>
                                                <span style={{ background: '#eef2ff', color: '#4f46e5', padding: '2px 10px', borderRadius: '20px', fontSize: '13px', fontWeight: 600 }}>
                                                    +{item.suggestedOrder}
                                                </span>
                                            </td>
                                            <td style={{ padding: '12px 16px' }}>
                                                <span style={{ background: p.bg, color: p.text, border: `1px solid ${p.border}`, padding: '2px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 500 }}>
                                                    {p.label}
                                                </span>
                                            </td>
                                            <td style={{ padding: '12px 16px', fontSize: '13px', color: '#64748b', maxWidth: '200px' }}>{item.reason}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Saving Tips */}
            {data?.savingTips?.length > 0 && (
                <div>
                    <div className="flex items-center gap-2 mb-4">
                        <HiOutlineLightBulb className="text-amber-500 text-xl" />
                        <h2 className="text-lg font-semibold text-gray-900">Smart Saving Tips</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {data.savingTips.map((tip, i) => {
                            const impact = impactColors[tip.impact] || impactColors.medium;
                            return (
                                <div
                                    key={i}
                                    className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-shadow"
                                >
                                    <div className="flex items-start gap-3">
                                        <span className="text-2xl">{categoryIcons[tip.category] || '💡'}</span>
                                        <div className="flex-1">
                                            <div className="flex items-center justify-between mb-1">
                                                <h3 className="text-sm font-semibold text-gray-900">{tip.title}</h3>
                                                <span style={{ color: impact.text, fontSize: '11px', fontWeight: 500 }}>{impact.label}</span>
                                            </div>
                                            <p className="text-sm text-gray-600 leading-relaxed">{tip.description}</p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Overstocked Items */}
            {data?.overstockedItems?.length > 0 && (
                <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
                        <HiOutlineChartBar className="text-green-600" />
                        <h2 className="text-lg font-semibold text-gray-900">Overstocked Items</h2>
                        <span className="ml-auto text-xs bg-green-50 text-green-700 px-2 py-1 rounded-full font-medium">
                            Potential to redistribute
                        </span>
                    </div>
                    <div className="p-4 space-y-3">
                        {data.overstockedItems.map((item, i) => (
                            <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-green-50/50 border border-green-100">
                                <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
                                    <HiOutlineShieldCheck className="text-green-600" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-900">{item.itemName}</p>
                                    <p className="text-xs text-gray-500">{item.currentQty} units (min: {item.minRequired})</p>
                                </div>
                                <p className="text-xs text-green-700 max-w-xs text-right">{item.suggestion}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
