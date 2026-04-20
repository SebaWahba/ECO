import { Link, Outlet, useLocation } from 'react-router';
import {
  LayoutDashboard,
  Package,
  MapPin,
  TrendingUp,
  ShoppingBag,
  BarChart3,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';

export function Layout() {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Track Resources', path: '/track', icon: Package },
    { name: 'Pickup Points', path: '/pickups', icon: MapPin },
    { name: 'Progress', path: '/progress', icon: TrendingUp },
    { name: 'Marketplace', path: '/marketplace', icon: ShoppingBag },
    { name: 'Statistics', path: '/statistics', icon: BarChart3 },
  ];

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold">EcoTracker</h1>
                <p className="text-xs text-gray-600">Resource Management Platform</p>
              </div>
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-2">
              {navigation.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${
                      isActive(item.path)
                        ? 'bg-blue-50 text-blue-600'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-sm font-medium">{item.name}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-gray-200 bg-white">
            <nav className="px-4 py-4 space-y-2">
              {navigation.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive(item.path)
                        ? 'bg-blue-50 text-blue-600'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.name}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main>
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-medium mb-3">EcoTracker</h3>
              <p className="text-sm text-gray-600">
                Your comprehensive resource tracking and waste management platform.
                Reduce, reuse, and recycle for a sustainable future.
              </p>
            </div>
            <div>
              <h3 className="font-medium mb-3">Features</h3>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Resource Usage Tracking</li>
                <li>• AI-Powered Suggestions</li>
                <li>• Pickup Point Mapping</li>
                <li>• Recycling Progress</li>
                <li>• Marketplace Integration</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium mb-3">Integrations</h3>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Google Maps API</li>
                <li>• OpenAI / Gemini AI</li>
                <li>• Twilio SMS Notifications</li>
                <li>• Stripe Payments</li>
                <li>• Local Storage Persistence</li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-200 text-center text-sm text-gray-600">
            <p>© 2026 EcoTracker. Built with React, Tailwind CSS, and sustainability in mind.</p>
            <p className="mt-2 text-xs">
              Note: This is a prototype using mock data and localStorage. API integrations require valid API keys.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
