import { useState, useEffect } from 'react';
import { APIProvider, Map, AdvancedMarker, InfoWindow } from '@vis.gl/react-google-maps';
import { MapPin, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// ✅ correct relative path to shared types
import { PickupPoint, PickupRequest } from '../../shared/types';

// ✅ correct utils paths (these stay the same)
import { MOCK_PICKUP_POINTS } from './utils/mockData';
import { getFromStorage, saveToStorage, STORAGE_KEYS } from './utils/storage';

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

export default function PickupMap() {
  const navigate = useNavigate();

  const [pickupPoints] = useState<PickupPoint[]>(MOCK_PICKUP_POINTS);
  const [selectedPoint, setSelectedPoint] = useState<PickupPoint | null>(null);
  const [pickupRequests, setPickupRequests] = useState<PickupRequest[]>([]);
  const [showRequestForm, setShowRequestForm] = useState(false);

  const [formData, setFormData] = useState({
    resourceType: 'food' as 'food' | 'water' | 'material',
    items: '',
    quantity: '',
    deliveryType: 'dropoff' as 'dropoff' | 'pickup',
  });

  const center = { lat: 40.7549, lng: -73.9840 };

  useEffect(() => {
    const saved = getFromStorage<PickupRequest[]>(STORAGE_KEYS.PICKUP_REQUESTS, []);
    setPickupRequests(saved);
  }, []);

  const handleRequestPickup = () => {
    if (!selectedPoint) return;

    const newRequest: PickupRequest = {
      id: Date.now().toString(),
      userId: 'user123',
      resourceType: formData.resourceType,
      items: formData.items.split(',').map(i => i.trim()),
      quantity: parseFloat(formData.quantity),
      pickupPointId: selectedPoint.id,

      status: 'pending',
      progress: 0,
      requestDate: new Date().toISOString(),

      deliveryType: formData.deliveryType,
    };

    const updated = [newRequest, ...pickupRequests];
    setPickupRequests(updated);
    saveToStorage(STORAGE_KEYS.PICKUP_REQUESTS, updated);

    setShowRequestForm(false);

    // ✅ redirect to progress page
    navigate('/recycling-progress');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'full': return 'bg-yellow-500';
      case 'closed': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* MAP */}
        <div className="lg:col-span-2 bg-white rounded-lg overflow-hidden" style={{ height: '600px' }}>
          <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
            <Map defaultCenter={center} defaultZoom={13}>
              {pickupPoints.map(point => (
                <AdvancedMarker
                  key={point.id}
                  position={{ lat: point.lat, lng: point.lng }}
                  onClick={() => setSelectedPoint(point)}
                >
                  <div className={`w-8 h-8 rounded-full ${getStatusColor(point.status)} flex items-center justify-center`}>
                    <MapPin className="w-5 h-5 text-white" />
                  </div>
                </AdvancedMarker>
              ))}

              {selectedPoint && (
                <InfoWindow
                  position={{ lat: selectedPoint.lat, lng: selectedPoint.lng }}
                  onCloseClick={() => setSelectedPoint(null)}
                >
                  <div className="p-2">
                    <h3 className="font-medium">{selectedPoint.name}</h3>
                    <p className="text-sm">{selectedPoint.address}</p>

                    <button
                      onClick={() => setShowRequestForm(true)}
                      className="mt-2 px-3 py-2 bg-blue-600 text-white rounded"
                    >
                      Request Pickup
                    </button>
                  </div>
                </InfoWindow>
              )}
            </Map>
          </APIProvider>
        </div>

        {/* SIDEBAR */}
        <div>
          {showRequestForm && selectedPoint && (
            <div className="bg-white p-4 rounded-lg shadow space-y-3">
              <h2 className="text-lg font-medium">Request Pickup</h2>

              <select
                value={formData.resourceType}
                onChange={e => setFormData({ ...formData, resourceType: e.target.value as any })}
                className="w-full border p-2 rounded"
              >
                <option value="food">Food</option>
                <option value="water">Water</option>
                <option value="material">Material</option>
              </select>

              <input
                placeholder="Items"
                value={formData.items}
                onChange={e => setFormData({ ...formData, items: e.target.value })}
                className="w-full border p-2 rounded"
              />

              <input
                type="number"
                placeholder="Quantity"
                value={formData.quantity}
                onChange={e => setFormData({ ...formData, quantity: e.target.value })}
                className="w-full border p-2 rounded"
              />

              <select
                value={formData.deliveryType}
                onChange={e => setFormData({ ...formData, deliveryType: e.target.value as any })}
                className="w-full border p-2 rounded"
              >
                <option value="dropoff">Drop Off</option>
                <option value="pickup">Pickup (like Uber)</option>
              </select>

              <button
                onClick={handleRequestPickup}
                className="w-full bg-green-600 text-white p-2 rounded"
              >
                Submit
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}