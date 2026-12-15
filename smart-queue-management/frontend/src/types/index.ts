export type Role = 'CUSTOMER' | 'STAFF' | 'ADMIN';
export type TokenStatus = 'WAITING' | 'SERVING' | 'COMPLETED';
export type CounterStatus = 'AVAILABLE' | 'SERVING' | 'INACTIVE';

export interface User {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  role: Role;
  active: boolean;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface BankService {
  id: number;
  code: string;
  name: string;
  description: string;
  baseMinutes: number;
  requiresAmount: boolean;
}

export interface Token {
  id: number;
  tokenNumber: string;
  serviceName: string;
  serviceCode: string;
  amount: number | null;
  status: TokenStatus;
  position: number;
  customersAhead: number;
  estimatedWaitMinutes: number | null;
  estimatedServiceMinutes: number;
  counterNumber: number | null;
  customerName: string;
  createdAt: string;
  calledAt: string | null;
  completedAt: string | null;
}

export interface Counter {
  id: number;
  number: number;
  name: string;
  status: CounterStatus;
  staffId: number | null;
  staffName: string | null;
  serviceId: number | null;
  serviceName: string | null;
  serviceCode: string | null;
  currentToken: string | null;
}

export interface StaffDashboardData {
  counter: Counter | null;
  current: Token | null;
  waiting: Token[];
}

export interface AdminQueue {
  serving: Token[];
  waiting: Token[];
}

export interface QueueInfo {
  waiting: number;
  serving: number;
  activeCounters: number;
}

export interface AdminStats {
  waiting: number;
  serving: number;
  completedToday: number;
  customers: number;
  staff: number;
  activeCounters: number;
}