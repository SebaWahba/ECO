import { useState, useEffect } from 'react';
import { Link } from 'wouter';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  Droplet,
  Apple,
  Package,
  TrendingDown,
  Leaf,
  MapPin,
  ShoppingBag,
  ArrowRight,
} from 'lucide-react';
type ResourceEntry = {
  type: 'food' | 'water' | 'material';
  wasteAmount: number;
};

type UserStats = {
  totalResourcesTracked: number;
  totalWasteReduced: number;
  co2Saved: number;
  waterSaved: number;
  itemsRecycled: number;
  donationsMade: number;
};

const getFromStorage = <T,>(key: string, fallback: T): T => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
};

const STORAGE_KEYS = {
  RESOURCES: 'resources',
};
export function Dashboard() {
  const [stats, setStats] = useState<UserStats>({
    totalResourcesTracked: 0,
    totalWasteReduced: 0,
    co2Saved: 0,
    waterSaved: 0,
    itemsRecycled: 0,
    donationsMade: 0,
  });
  const [resources, setResources] = useState<ResourceEntry[]>([]);

  useEffect(() => {
    const savedResources = getFromStorage<ResourceEntry[]>(STORAGE_KEYS.RESOURCES, []);
    setResources(savedResources);

    // Calculate stats
    const totalWaste = savedResources.reduce((sum, r) => sum + r.wasteAmount, 0);
    const co2 = totalWaste * 0.5; // Mock calculation
    const water = savedResources
      .filter(r => r.type === 'water')
      .reduce((sum, r) => sum + r.wasteAmount, 0);

    setStats({
      totalResourcesTracked: savedResources.length,
      totalWasteReduced: totalWaste,
      co2Saved: co2,
      waterSaved: water,
      itemsRecycled: Math.floor(savedResources.length * 0.7),
      donationsMade: Math.floor(savedResources.length * 0.3),
    });
  }, []);

  // Prepare chart data
  const wasteByType = [
    {
      name: 'Food',
      value: resources.filter(r => r.type === 'food').reduce((sum, r) => sum + r.wasteAmount, 0),
    },
    {
      name: 'Water',
      value: resources.filter(r => r.type === 'water').reduce((sum, r) => sum + r.wasteAmount, 0),
    },
    {
      name: 'Material',
      value: resources.filter(r => r.type === 'material').reduce((sum, r) => sum + r.wasteAmount, 0),
    },
  ];

  const monthlyTrend = Array.from({ length: 6 }, (_, i) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (5 - i));
    return {
      month: date.toLocaleDateString('en-US', { month: 'short' }),
      waste: Math.floor(Math.random() * 100 + 50),
      recycled: Math.floor(Math.random() * 80 + 40),
    };
  });

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b'];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl mb-2">Resource Tracker Dashboard</h1>
          <p className="text-gray-600">Monitor your resource usage and environmental impact</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <TrendingDown className="w-6 h-6 text-green-600" />
              </div>
              <span className="text-sm text-green-600 font-medium">-12% this month</span>
            </div>
            <h3 className="text-2xl mb-1">{stats.totalWasteReduced.toFixed(1)} kg</h3>
            <p className="text-gray-600 text-sm">Total Waste Reduced</p>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Leaf className="w-6 h-6 text-blue-600" />
              </div>
              <span className="text-sm text-blue-600 font-medium">+18% impact</span>
            </div>
            <h3 className="text-2xl mb-1">{stats.co2Saved.toFixed(1)} kg</h3>
            <p className="text-gray-600 text-sm">CO₂ Emissions Saved</p>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Droplet className="w-6 h-6 text-purple-600" />
              </div>
              <span className="text-sm text-purple-600 font-medium">Good</span>
            </div>
            <h3 className="text-2xl mb-1">{stats.waterSaved.toFixed(0)} L</h3>
            <p className="text-gray-600 text-sm">Water Saved</p>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-orange-100 rounded-lg">
                <Package className="w-6 h-6 text-orange-600" />
              </div>
            </div>
            <h3 className="text-2xl mb-1">{stats.itemsRecycled}</h3>
            <p className="text-gray-600 text-sm">Items Recycled</p>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-pink-100 rounded-lg">
                <ShoppingBag className="w-6 h-6 text-pink-600" />
              </div>
            </div>
            <h3 className="text-2xl mb-1">{stats.donationsMade}</h3>
            <p className="text-gray-600 text-sm">Items Donated</p>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-teal-100 rounded-lg">
                <Apple className="w-6 h-6 text-teal-600" />
              </div>
            </div>
            <h3 className="text-2xl mb-1">{stats.totalResourcesTracked}</h3>
            <p className="text-gray-600 text-sm">Resources Tracked</p>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl mb-4">Waste by Resource Type</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={wasteByType}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {wasteByType.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl mb-4">6-Month Trend</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="waste" stroke="#f59e0b" name="Waste (kg)" />
                <Line type="monotone" dataKey="recycled" stroke="#10b981" name="Recycled (kg)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            to="/track"
            className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-lg p-6 hover:shadow-lg transition-shadow"
          >
            <Package className="w-8 h-8 mb-3" />
            <h3 className="text-xl mb-2">Track Resources</h3>
            <p className="text-green-100 text-sm mb-4">
              Log your food, water, and material usage
            </p>
            <div className="flex items-center text-sm">
              Get Started <ArrowRight className="w-4 h-4 ml-2" />
            </div>
          </Link>

          <Link
            to="/pickups"
            className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-lg p-6 hover:shadow-lg transition-shadow"
          >
            <MapPin className="w-8 h-8 mb-3" />
            <h3 className="text-xl mb-2">Find Pickup Points</h3>
            <p className="text-blue-100 text-sm mb-4">
              Locate nearby collection centers on the map
            </p>
            <div className="flex items-center text-sm">
              View Map <ArrowRight className="w-4 h-4 ml-2" />
            </div>
          </Link>

          <Link
            to="/marketplace"
            className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-lg p-6 hover:shadow-lg transition-shadow"
          >
            <ShoppingBag className="w-8 h-8 mb-3" />
            <h3 className="text-xl mb-2">Marketplace</h3>
            <p className="text-purple-100 text-sm mb-4">
              Donate, auction, or sell your items
            </p>
            <div className="flex items-center text-sm">
              Browse Items <ArrowRight className="w-4 h-4 ml-2" />
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
export default Dashboard;