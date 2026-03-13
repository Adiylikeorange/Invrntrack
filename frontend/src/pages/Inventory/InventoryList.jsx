import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import {
  HiOutlinePlus, HiOutlineSearch, HiOutlinePencil, HiOutlineTrash,
  HiOutlineFilter, HiOutlineQrcode, HiOutlineChevronLeft, HiOutlineChevronRight,
  HiOutlineCube,
} from 'react-icons/hi';

const categories = ['All', 'Lab Equipment', 'Books', 'Electronics', 'Furniture', 'Stationery', 'Sports', 'Other'];

export default function InventoryList() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [availability, setAvailability] = useState('');
  const [sort, setSort] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchItems = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (search) params.search = search;
      if (category !== 'All') params.category = category;
      if (availability) params.availability = availability;
      if (sort) params.sort = sort;

      const { data } = await API.get('/inventory', { params });
      setItems(data.items);
      setTotal(data.total);
      setPages(data.pages);
    } catch (err) {
      toast.error('Failed to fetch items');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [page, category, availability, sort]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchItems();
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await API.delete(`/inventory/${id}`);
      toast.success('Item deleted');
      fetchItems();
    } catch (err) {
      toast.error('Failed to delete item');
    }
  };

  const getStockBadge = (item) => {
    if (item.quantity === 0) return <span className="px-2.5 py-1 bg-red-100 text-red-700 text-xs font-medium rounded-full">Out of Stock</span>;
    if (item.quantity <= item.minStockLevel) return <span className="px-2.5 py-1 bg-amber-100 text-amber-700 text-xs font-medium rounded-full">Low Stock</span>;
    return <span className="px-2.5 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">In Stock</span>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
          <p className="text-gray-500 mt-1">{total} total items</p>
        </div>
        <Link
          to="/inventory/add"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition no-underline"
        >
          <HiOutlinePlus /> Add Item
        </Link>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4">
        <div className="flex flex-col lg:flex-row gap-3">
          <form onSubmit={handleSearch} className="flex-1 relative">
            <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search items..."
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            />
          </form>
          <select
            value={category}
            onChange={(e) => { setCategory(e.target.value); setPage(1); }}
            className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm bg-white outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select
            value={availability}
            onChange={(e) => { setAvailability(e.target.value); setPage(1); }}
            className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm bg-white outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">All Availability</option>
            <option value="in-stock">In Stock</option>
            <option value="low-stock">Low Stock</option>
            <option value="out-of-stock">Out of Stock</option>
          </select>
          <select
            value={sort}
            onChange={(e) => { setSort(e.target.value); setPage(1); }}
            className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm bg-white outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="name">Name A-Z</option>
            <option value="quantity">Quantity High-Low</option>
          </select>
        </div>
      </div>

      {/* Items Grid */}
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <HiOutlineCube className="mx-auto text-5xl text-gray-300 mb-4" />
          <p className="text-gray-500 text-lg">No items found</p>
          <Link to="/inventory/add" className="inline-block mt-4 text-indigo-600 hover:underline text-sm no-underline">
            Add your first item
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <div key={item._id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
              {/* Image */}
              <div className="h-40 bg-gray-100 flex items-center justify-center relative">
                {item.image ? (
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                ) : (
                  <HiOutlineCube className="text-4xl text-gray-300" />
                )}
                <div className="absolute top-3 right-3">
                  {getStockBadge(item)}
                </div>
              </div>

              {/* Content */}
              <div className="p-5">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">{item.name}</h3>
                    <p className="text-xs text-indigo-600 font-medium mt-0.5">{item.category}</p>
                  </div>
                </div>
                {item.description && (
                  <p className="text-sm text-gray-500 line-clamp-2 mb-3">{item.description}</p>
                )}
                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <span>Qty: <strong className="text-gray-900">{item.quantity}</strong></span>
                  <span>{item.location || 'N/A'}</span>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
                  <Link
                    to={`/inventory/${item._id}`}
                    className="flex-1 text-center py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg transition no-underline"
                  >
                    View
                  </Link>
                  <Link
                    to={`/inventory/edit/${item._id}`}
                    className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition no-underline"
                  >
                    <HiOutlinePencil />
                  </Link>
                  <button
                    onClick={() => handleDelete(item._id, item.name)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition border-none bg-transparent cursor-pointer"
                  >
                    <HiOutlineTrash />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer bg-white"
          >
            <HiOutlineChevronLeft />
          </button>
          <span className="px-4 py-2 text-sm text-gray-600">
            Page {page} of {pages}
          </span>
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
