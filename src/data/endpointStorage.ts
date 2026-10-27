import type { Endpoint } from './mockData';

const storageKey = 'aisec-enrolled-endpoints';

export function getStoredEndpoints(): Endpoint[] {
  const stored = localStorage.getItem(storageKey);
  return stored ? JSON.parse(stored) as Endpoint[] : [];
}

export function saveStoredEndpoint(endpoint: Endpoint): void {
  localStorage.setItem(storageKey, JSON.stringify([...getStoredEndpoints(), endpoint]));
}
