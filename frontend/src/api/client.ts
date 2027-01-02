const API_URL = import.meta.env.VITE_API_URL || 'https://onrender.com';

export async function apiRequest<T>(
    path: string,
    options: RequestInit = {},
    token?: string | null,
): Promise<T> {
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string>),
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        const msg = Array.isArray(data.message)
            ? data.message.join(', ')
            : data.message || `Request failed (${response.status})`;
        throw new Error(msg);
    }

    return data as T;
}
