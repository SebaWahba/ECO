// LocalStorage utilities for data persistence

export const STORAGE_KEYS = {
  RESOURCES: 'resource_tracker_resources',
  PICKUP_REQUESTS: 'resource_tracker_pickup_requests',
  MARKETPLACE_ITEMS: 'resource_tracker_marketplace',
  USER_STATS: 'resource_tracker_stats',
};

export function getFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error('Error reading from storage:', error);
    return defaultValue;
  }
}

export function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Error saving to storage:', error);
  }
}

export function removeFromStorage(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error('Error removing from storage:', error);
  }
}
