import { useAuth } from "../_core/hooks/useAuth";
import { getLoginUrl } from "../const";

export default function Home() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">EcoCycle</h1>
          <p className="text-gray-600 mb-6">
            Track resources. Reduce waste. Make impact.
          </p>

          <a
            href={getLoginUrl()}
            className="px-6 py-3 bg-green-600 text-white rounded-lg"
          >
            Sign In
          </a>
        </div>
      </div>
    );
  }

  // If logged in → redirect or show dashboard preview
  window.location.href = "/dashboard";
  return null;
}