import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import { QRCodeSVG } from 'qrcode.react';
import {
  HiOutlineArrowLeft, HiOutlinePencil, HiOutlineTrash,
  HiOutlineLocationMarker, HiOutlineTag, HiOutlineCube,
} from 'react-icons/hi';

export default function ItemDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get(`/inventory/${id}`)
      .then(({ data }) => setItem(data))
      .catch(() => toast.error('Item not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    if (!confirm(`Delete "${item.name}"? This cannot be undone.`)) return;
    try {
      await API.delete(`/inventory/${id}`);
      toast.success('Item deleted');
      navigate('/inventory');
    } catch (err) {
      toast.error('Failed to delete item');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">Item not found</p>
        <Link to="/inventory" className="text-indigo-600 text-sm mt-2 inline-block">Back to inventory</Link>
      </div>
    );
  }

  const getStockBadge = () => {
    if (item.quantity === 0) return <span className="px-3 py-1 bg-red-100 text-red-700 text-sm font-medium rounded-full">Out of Stock</span>;
    if (item.quantity <= item.minStockLevel) return <span className="px-3 py-1 bg-amber-100 text-amber-700 text-sm font-medium rounded-full">Low Stock</span>;
    return <span className="px-3 py-1 bg-green-100 text-green-700 text-sm font-medium rounded-full">In Stock</span>;
  };

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 bg-transparent border-none cursor-pointer text-sm"
      >
        <HiOutlineArrowLeft /> Back
      </button>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* Image */}
          <div className="h-64 lg:h-auto bg-gray-100 flex items-center justify-center">
            {item.image ? (
              <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
            ) : (
              <HiOutlineCube className="text-6xl text-gray-300" />
            )}
          </div>

          {/* Details */}
          <div className="p-8">
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className="text-sm text-indigo-600 font-medium">{item.category}</span>
                <h1 className="text-2xl font-bold text-gray-900 mt-1">{item.name}</h1>
              </div>
              {getStockBadge()}
            </div>

            {item.description && (
              <p className="text-gray-600 text-sm mb-6">{item.description}</p>
            )}

            <div className="space-y-3 mb-6">
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-sm text-gray-500">Quantity</span>
                <span className="text-sm font-semibold text-gray-900">{item.quantity} units</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-sm text-gray-500">Min Stock Level</span>
                <span className="text-sm font-semibold text-gray-900">{item.minStockLevel}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-sm text-gray-500">Condition</span>
                <span className="text-sm font-semibold text-gray-900">{item.condition}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-sm text-gray-500">Location</span>
                <span className="text-sm font-semibold text-gray-900">{item.location || 'N/A'}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-100">
                <span className="text-sm text-gray-500">Added By</span>
                <span className="text-sm font-semibold text-gray-900">{item.addedBy?.name || 'N/A'}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-gray-500">Added</span>
                <span className="text-sm font-semibold text-gray-900">{new Date(item.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Link
                to={`/inventory/edit/${item._id}`}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition no-underline"
              >
                <HiOutlinePencil /> Edit
              </Link>
              <button
                onClick={handleDelete}
                className="flex items-center justify-center gap-2 px-5 py-2.5 bg-red-50 text-red-600 rounded-xl text-sm font-medium hover:bg-red-100 transition cursor-pointer border-none"
              >
                <HiOutlineTrash /> Delete
              </button>
            </div>
          </div>
        </div>

        {/* QR Code Section */}
        <div className="border-t border-gray-100 p-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">QR Code</h3>
          <div className="flex items-center gap-6">
            <div className="bg-white p-4 rounded-xl border border-gray-200">
              <QRCodeSVG
                value={JSON.stringify({ id: item._id, name: item.name, category: item.category, location: item.location })}
                size={150}
              />
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-2">Scan this QR code to quickly access this item's details.</p>
              <p className="text-xs text-gray-400">Item ID: {item._id}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
