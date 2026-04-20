import { useState, useEffect } from 'react';
import { CheckCircle, Circle, Clock } from 'lucide-react';

import { PickupRequest } from '../../../shared/types';
import { getFromStorage, STORAGE_KEYS } from '@/utils/storage';

export function RecyclingProgress() {
  const [requests, setRequests] = useState<PickupRequest[]>([]);
  const [selected, setSelected] = useState<PickupRequest | null>(null);

  useEffect(() => {
    const saved = getFromStorage<PickupRequest[]>(STORAGE_KEYS.PICKUP_REQUESTS, []);

    // ✅ simulate progress WITHOUT breaking types
    const updated = saved.map(req => {
      const days =
        (Date.now() - new Date(req.requestDate).getTime()) /
        (1000 * 60 * 60 * 24);

      let progress = 0;
      let status: PickupRequest['status'] = 'pending';

      if (days > 5) {
        progress = 100;
        status = 'completed';
      } else if (days > 2) {
        progress = 60;
        status = 'confirmed';
      } else {
        progress = 20;
        status = 'pending';
      }

      return { ...req, progress, status };
    });

    setRequests(updated);
    if (updated.length) setSelected(updated[0]);
  }, []);

  const stages = [
    'Request Submitted',
    'Pickup Scheduled',
    'Collected',
    'Processing',
    'Completed',
  ];

  const getStageState = (index: number, progress: number) => {
    const step = (index + 1) * 20;
    if (progress >= step) return 'done';
    if (progress >= step - 20) return 'active';
    return 'pending';
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl mb-4">Recycling Progress</h1>

      <div className="grid md:grid-cols-2 gap-6">
        {/* LEFT LIST */}
        <div className="border rounded">
          {requests.length === 0 ? (
            <div className="p-4 text-gray-500">No requests yet</div>
          ) : (
            requests.map(r => (
              <div
                key={r.id}
                onClick={() => setSelected(r)}
                className="p-4 border-b cursor-pointer hover:bg-gray-50"
              >
                <div className="flex justify-between">
                  <span>{r.resourceType}</span>
                  <span className="text-xs">{r.status}</span>
                </div>

                <div className="text-sm text-gray-600">
                  {r.items.join(', ')}
                </div>

                <div className="mt-2 bg-gray-200 h-2 rounded">
                  <div
                    className="bg-green-600 h-2 rounded"
                    style={{ width: `${r.progress}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </div>

        {/* RIGHT DETAILS */}
        <div className="border rounded p-4">
          {!selected ? (
            <div>Select a request</div>
          ) : (
            <>
              <h2 className="text-lg mb-3">Progress Details</h2>

              {stages.map((stage, i) => {
                const state = getStageState(i, selected.progress);

                return (
                  <div key={i} className="flex gap-3 mb-4">
                    <div>
                      {state === 'done' ? (
                        <CheckCircle className="text-green-600" />
                      ) : state === 'active' ? (
                        <Clock className="text-blue-600" />
                      ) : (
                        <Circle className="text-gray-400" />
                      )}
                    </div>

                    <div>
                      <div className="font-medium">{stage}</div>
                      <div className="text-xs text-gray-500">
                        {state === 'done'
                          ? 'Completed'
                          : state === 'active'
                          ? 'In progress'
                          : 'Pending'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
}