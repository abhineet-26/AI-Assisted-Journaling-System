const API_BASE = '/api/journal';

export const createEntry = async (data: any) => {
  const res = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Failed to create entry');
  return res.json();
};

export const getEntries = async (userId: string) => {
  const res = await fetch(`${API_BASE}/${userId}`);
  if (!res.ok) throw new Error('Failed to fetch entries');
  return res.json();
};

export const analyzeText = async (text: string) => {
  const res = await fetch(`${API_BASE}/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text })
  });
  if (!res.ok) throw new Error('Failed to analyze text');
  return res.json();
};

export const getInsights = async (userId: string) => {
  const res = await fetch(`${API_BASE}/insights/${userId}`);
  if (!res.ok) throw new Error('Failed to fetch insights');
  return res.json();
};
