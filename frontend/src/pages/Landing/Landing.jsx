import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { HiOutlineCube, HiOutlineChartBar, HiOutlineQrcode, HiOutlineBell, HiOutlineShieldCheck, HiOutlineSearch } from 'react-icons/hi';

const features = [
  { icon: HiOutlineCube, title: 'Item Management', desc: 'Add, edit, and track all inventory items across labs, libraries, and departments.' },
  { icon: HiOutlineChartBar, title: 'Analytics Dashboard', desc: 'Visual statistics and charts to monitor stock levels and trends at a glance.' },
  { icon: HiOutlineQrcode, title: 'QR Code Tracking', desc: 'Auto-generated QR codes for every item enabling quick scanning and updates.' },
  { icon: HiOutlineBell, title: 'Smart Alerts', desc: 'Automatic low-stock notifications so you never run out of critical items.' },
  { icon: HiOutlineShieldCheck, title: 'Role-Based Access', desc: 'Admin and staff roles with secure JWT authentication and access control.' },
  { icon: HiOutlineSearch, title: 'Search & Filter', desc: 'Instantly find items with powerful search, category filters, and sorting.' },
];

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 lg:px-16 py-4 bg-white/80 backdrop-blur border-b border-gray-100 sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
            <HiOutlineCube className="text-white text-xl" />
          </div>
          <span className="text-xl font-bold text-gray-900">InvenTrack</span>
        </div>
        <div className="flex items-center gap-3">
          {user ? (
            <Link
              to="/dashboard"
              className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition no-underline"
            >
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="px-5 py-2.5 text-gray-700 hover:text-gray-900 text-sm font-medium transition no-underline"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition no-underline"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section className="px-6 lg:px-16 pt-20 pb-16 text-center max-w-4xl mx-auto">
        <div className="inline-block px-4 py-1.5 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium mb-6">
          Built for College Inventory Management
        </div>
        <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
          Smart Inventory
          <br />
          <span className="text-indigo-600">Management System</span>
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-10">
          Efficiently manage lab equipment, library books, electronics, and more.
          Real-time tracking, QR codes, analytics dashboards, and smart alerts — all in one place.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/signup"
            className="px-8 py-3.5 bg-indigo-600 text-white rounded-xl text-base font-semibold hover:bg-indigo-700 transition shadow-lg shadow-indigo-200 no-underline"
          >
            Start Managing Inventory
          </Link>
          <Link
            to="/login"
            className="px-8 py-3.5 bg-white text-gray-700 rounded-xl text-base font-semibold hover:bg-gray-50 border border-gray-200 transition no-underline"
          >
            Log in
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 lg:px-16 py-20 max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold text-gray-900 mb-3">Everything You Need</h2>
          <p className="text-gray-600 text-lg">Powerful features to streamline your inventory operations</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="bg-white rounded-2xl p-7 border border-gray-100 hover:shadow-lg hover:border-indigo-100 transition-all"
            >
              <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center mb-4">
                <Icon className="text-indigo-600 text-2xl" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 lg:px-16 py-20">
        <div className="max-w-4xl mx-auto bg-indigo-600 rounded-3xl p-12 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Get Started?</h2>
          <p className="text-indigo-100 text-lg mb-8">
            Set up your inventory system and start tracking items in minutes.
          </p>
          <Link
            to="/signup"
            className="inline-block px-8 py-3.5 bg-white text-indigo-600 rounded-xl text-base font-semibold hover:bg-indigo-50 transition no-underline"
          >
            Create Free Account
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 lg:px-16 py-8 border-t border-gray-200 text-center">
        <p className="text-gray-500 text-sm">
          Smart Inventory Management System — Built for College Hackathon
        </p>
      </footer>
    </div>
  );
}
