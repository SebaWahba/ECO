import { useState, useEffect } from 'react';
import { MapPin, Clock } from 'lucide-react';
import { useLocation } from 'wouter';

import { PickupPoint, PickupRequest } from '../../../shared/types';
import { MOCK_PICKUP_POINTS } from '@/utils/mockData';
import { getFromStorage, saveToStorage, STORAGE_KEYS } from '@/utils/storage';

export function PickupMap() {
  const [, navigate] = useLocation();

  const [pickupPoints] = useState<PickupPoint[]>(MOCK_PICKUP_POINTS);
  const [selectedPoint, setSelectedPoint] = useState<PickupPoint | null>(null);
  const [pickupRequests, setPickupRequests] = useState<PickupRequest[]>([]);
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    resourceType: 'food' as 'food' | 'water' | 'material',
    items: '',
    quantity: '',
    deliveryType: 'dropoff' as 'dropoff' | 'pickup',
  });

  useEffect(() => {
    const saved = getFromStorage<PickupRequest[]>(STORAGE_KEYS.PICKUP_REQUESTS, []);
    setPickupRequests(saved);
  }, []);

  const handleSubmit = () => {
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

    setShowForm(false);

    // 🚀 redirect to progress page
    navigate('/stats');
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl mb-4">Pickup Points</h1>

      <div className="grid md:grid-cols-2 gap-4">
        {pickupPoints.map(point => (
          <div
            key={point.id}
            className="border p-4 rounded cursor-pointer hover:bg-gray-50"
            onClick={() => {
              setSelectedPoint(point);
              setShowForm(true);
            }}
          >
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="w-4 h-4" />
              <h2 className="font-medium">{point.name}</h2>
            </div>

            <p className="text-sm text-gray-600">{point.address}</p>

            <div className="flex items-center gap-2 text-xs mt-2">
              <Clock className="w-3 h-3" />
              {point.hours}
            </div>
          </div>
        ))}
      </div>

      {/* FORM */}
      {showForm && selectedPoint && (
        <div className="mt-6 border p-4 rounded">
          <h2 className="text-lg mb-3">Request Pickup</h2>

          <input
            placeholder="Items (comma separated)"
            className="border p-2 w-full mb-2"
            value={formData.items}
            onChange={e => setFormData({ ...formData, items: e.target.value })}
          />

          <input
            placeholder="Quantity (kg)"
            className="border p-2 w-full mb-2"
            value={formData.quantity}
            onChange={e => setFormData({ ...formData, quantity: e.target.value })}
          />

          <select
            className="border p-2 w-full mb-2"
            value={formData.deliveryType}
            onChange={e => setFormData({ ...formData, deliveryType: e.target.value as any })}
          >
            <option value="dropoff">Drop Off</option>
            <option value="pickup">Home Pickup</option>
          </select>

          <button
            onClick={handleSubmit}
            className="bg-green-600 text-white px-4 py-2 rounded"
          >
            Confirm
          </button>
        </div>
      )}
    </div>
  );
}