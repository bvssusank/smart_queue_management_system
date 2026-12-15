import type {
  AdminQueue,
  AdminStats,
  AuthResponse,
  BankService,
  Counter,
  CounterStatus,
  QueueInfo,
  Role,
  StaffDashboardData,
  Token,
  User,
} from '../types';

const BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api';
const TOKEN_KEY = 'sq_token';

export const tokenStore = {
  get: (): string | null => localStorage.getItem(TOKEN_KEY),
  set: (token: string): void => localStorage.setItem(TOKEN_KEY, token),
  clear: (): void => localStorage.removeItem(TOKEN_KEY),
};

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {};
  const jwt = tokenStore.get();
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (jwt) headers['Authorization'] = `Bearer ${jwt}`;

  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Check that the backend is running on port 8080.', 0);
  }

  if (res.status === 204) return null as T;

  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    if (res.status === 401 && jwt) {
      tokenStore.clear();
      window.dispatchEvent(new Event('sq-unauthorized'));
    }
    const d = (data ?? {}) as { message?: string; detail?: string; title?: string };
    throw new ApiError(d.message ?? d.detail ?? d.title ?? `Request failed (${res.status})`, res.status);
  }
  return data as T;
}

const get = <T>(path: string) => request<T>('GET', path);
const post = <T>(path: string, body?: unknown) => request<T>('POST', path, body ?? {});
const put = <T>(path: string, body: unknown) => request<T>('PUT', path, body);

export interface RegisterData {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

export const authApi = {
  login: (email: string, password: string) => post<AuthResponse>('/auth/login', { email, password }),
  register: (data: RegisterData) => post<AuthResponse>('/auth/register', data),
  me: () => get<User>('/auth/me'),
};

export const customerApi = {
  services: () => get<BankService[]>('/customer/services'),
  createToken: (serviceId: number, amount: number | null) =>
    post<Token>('/customer/tokens', { serviceId, amount }),
  currentToken: () => get<Token | null>('/customer/tokens/current'),
  queueInfo: () => get<QueueInfo>('/customer/queue-info'),
};

export const staffApi = {
  dashboard: () => get<StaffDashboardData>('/staff/dashboard'),
  callNext: () => post<StaffDashboardData>('/staff/call-next'),
  complete: () => post<StaffDashboardData>('/staff/complete'),
};

export interface UserForm {
  role: Role;
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

export interface UserUpdate {
  fullName: string;
  phone: string;
  active: boolean;
  password: string;
}

export interface CounterUpdate {
  name: string;
  status: CounterStatus;
  assignedStaffId: number | null;
  serviceId: number | null;
}

export const adminApi = {
  stats: () => get<AdminStats>('/admin/stats'),
  queue: () => get<AdminQueue>('/admin/queue'),
  services: () => get<BankService[]>('/admin/services'),
  users: (role: Role) => get<User[]>(`/admin/users?role=${role}`),
  createUser: (data: UserForm) => post<User>('/admin/users', data),
  updateUser: (id: number, data: UserUpdate) => put<User>(`/admin/users/${id}`, data),
  counters: () => get<Counter[]>('/admin/counters'),
  createCounter: (number: number, name: string, serviceId: number | null = null) =>
    post<Counter>('/admin/counters', { number, name, serviceId }),
  updateCounter: (id: number, data: CounterUpdate) => put<Counter>(`/admin/counters/${id}`, data),
};