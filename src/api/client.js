const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:8080';

const buildUrl = (path, query) => {
  const url = new URL(`${API_BASE}${path}`);
  if (query) {
    Object.entries(query)
      .filter(([, value]) => value !== undefined && value !== '')
      .forEach(([key, value]) => url.searchParams.append(key, value));
  }
  return url.toString();
};

export async function apiRequest(path, { method = 'GET', data, token, query } = {}) {
  const url = buildUrl(path, query);

  const res = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: data ? JSON.stringify(data) : undefined,
  });

  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    // fall through and return raw text
  }

  if (!res.ok) {
    const message = json?.message || json?.error || text || res.statusText;
    throw new Error(message);
  }

  return json ?? text ?? 'Success';
}

export { API_BASE };

