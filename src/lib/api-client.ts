export const apiClient = async (endpoint: string, options: RequestInit = {}) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
  
  const headers = new Headers(options.headers || {});
  
  // Only add Content-Type if it's not a FormData (browser automatically sets multipart/form-data with boundaries)
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const url = `${process.env.NEXT_PUBLIC_BASE_URL}${endpoint}`;

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401) {
      // Handle unauthorized (e.g., token expired)
      if (typeof window !== 'undefined') {
         localStorage.removeItem('accessToken');
         // window.location.href = '/login'; // Or handle via context/event
      }
    }
    // Extract the actual error message from nested validation error responses
    let errorMsg = 'Terjadi kesalahan pada server';
    if (typeof data.message === 'string') {
      errorMsg = data.message;
    } else if (typeof data.message === 'object' && data.message !== null) {
      // class-validator errors come as { message: { message: [...], statusCode, error } }
      const nested = data.message.message ?? data.message;
      if (Array.isArray(nested)) {
        errorMsg = nested.join(', ');
      } else if (typeof nested === 'string') {
        errorMsg = nested;
      }
    }
    throw new Error(errorMsg);
  }

  return data;
};
