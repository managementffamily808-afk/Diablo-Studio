export enum UserRole {
  ADMIN = 'ADMIN',
  PRODUCER = 'PRODUCER'
}

export enum StudioStatus {
  OPEN = 'Abierto',
  CLOSED = 'Cerrado'
}

export enum BookingStatus {
  PENDING = 'Pendiente',
  CONFIRMED = 'Confirmada',
  CANCELLED = 'Cancelada'
}

export enum BlockType {
  FULL_DAY = 'Día completo',
  TIME_SLOT = 'Franja horaria'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
  phone?: string;
}

export interface Studio {
  id: string;
  name: string;
  status: StudioStatus;
  lastUpdated: string; // ISO Date
}

export interface Booking {
  id: string;
  studioId: string;
  producerId: string;
  producerName: string; // Denormalized for easier display
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  status: BookingStatus;
  notes?: string;
  createdAt: string;
}

export interface Block {
  id: string;
  studioId: string;
  type: BlockType;
  date: string; // YYYY-MM-DD
  startTime?: string; // HH:mm
  endTime?: string; // HH:mm
  reason: string;
  createdAt: string;
}

export interface BookingRequest {
  producerId: string;
  date: string;
  startTime: string;
  endTime: string;
  notes?: string;
}
