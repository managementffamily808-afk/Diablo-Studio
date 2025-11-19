import { 
  Studio, 
  User, 
  Booking, 
  Block, 
  UserRole, 
  StudioStatus, 
  BookingStatus, 
  BlockType,
  BookingRequest
} from '../types';

// --- Initial Data ---

const INITIAL_STUDIO: Studio = {
  id: 'diablo-main',
  name: 'Diablo Studio',
  status: StudioStatus.OPEN,
  lastUpdated: new Date().toISOString()
};

const INITIAL_USERS: User[] = [
  { id: 'u1', name: 'Admin User', email: 'admin@diablostudio.cl', role: UserRole.ADMIN, active: true },
  { id: 'u2', name: 'Dain 808', email: 'dain808@diablostudio.cl', role: UserRole.PRODUCER, active: true, phone: '+56912345678' },
  { id: 'u3', name: 'Driliam', email: 'driliam@diablostudio.cl', role: UserRole.PRODUCER, active: true, phone: '+56987654321' },
];

// --- Local Storage Keys ---
const KEY_STUDIO = 'diablo_studio';
const KEY_USERS = 'diablo_users';
const KEY_BOOKINGS = 'diablo_bookings';
const KEY_BLOCKS = 'diablo_blocks';

// --- Helper Functions ---

const loadData = <T,>(key: string, defaultData: T): T => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultData;
  } catch (e) {
    return defaultData;
  }
};

const saveData = (key: string, data: any) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// Check if time ranges overlap (Example: 10:00-12:00 overlaps with 11:00-13:00)
const doTimesOverlap = (startA: string, endA: string, startB: string, endB: string): boolean => {
  // Simple string comparison works for HH:mm format (24h)
  return startA < endB && startB < endA;
};

// --- Service API ---

export const db = {
  // Studio
  getStudio: (): Studio => {
    return loadData(KEY_STUDIO, INITIAL_STUDIO);
  },
  updateStudioStatus: (status: StudioStatus): Studio => {
    const studio = db.getStudio();
    const updated = { ...studio, status, lastUpdated: new Date().toISOString() };
    saveData(KEY_STUDIO, updated);
    return updated;
  },

  // Users
  getUsers: (): User[] => {
    return loadData(KEY_USERS, INITIAL_USERS);
  },
  getUserByEmail: (email: string): User | undefined => {
    return db.getUsers().find(u => u.email === email);
  },
  toggleProducerActive: (userId: string): User[] => {
    const users = db.getUsers();
    const updatedUsers = users.map(u => u.id === userId ? { ...u, active: !u.active } : u);
    saveData(KEY_USERS, updatedUsers);
    return updatedUsers;
  },
  createProducer: (name: string, email: string, phone: string): User[] => {
    const users = db.getUsers();
    const newUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        name,
        email,
        phone,
        role: UserRole.PRODUCER,
        active: true
    };
    const updated = [...users, newUser];
    saveData(KEY_USERS, updated);
    return updated;
  },

  // Bookings
  getBookings: (): Booking[] => {
    return loadData(KEY_BOOKINGS, []);
  },
  
  createBooking: (req: BookingRequest): { success: boolean; message: string; booking?: Booking } => {
    const studio = db.getStudio();
    const users = db.getUsers();
    const producer = users.find(u => u.id === req.producerId);

    // 1. Check Studio Open
    if (studio.status === StudioStatus.CLOSED) {
      return { success: false, message: 'Diablo Studio está cerrado. No es posible agendar.' };
    }

    // 2. Check Producer Active
    if (!producer || !producer.active) {
      return { success: false, message: 'Tu usuario está inactivo. Contacta al administrador.' };
    }

    // 3. Check Blocks
    const blocks = db.getBlocks();
    const dateBlocks = blocks.filter(b => b.date === req.date);
    
    for (const block of dateBlocks) {
      if (block.type === BlockType.FULL_DAY) {
        return { success: false, message: `El estudio está bloqueado todo el día. Motivo: ${block.reason}` };
      }
      if (block.type === BlockType.TIME_SLOT && block.startTime && block.endTime) {
        if (doTimesOverlap(req.startTime, req.endTime, block.startTime, block.endTime)) {
          return { success: false, message: `Conflicto con bloqueo administrativo: ${block.reason} (${block.startTime}-${block.endTime})` };
        }
      }
    }

    // 4. Check Booking Overlaps
    const allBookings = db.getBookings();
    const activeBookings = allBookings.filter(b => b.status !== BookingStatus.CANCELLED && b.date === req.date);
    
    for (const booking of activeBookings) {
      if (doTimesOverlap(req.startTime, req.endTime, booking.startTime, booking.endTime)) {
         return { success: false, message: `Ya existe una reserva en el horario seleccionado (${booking.startTime}-${booking.endTime}).` };
      }
    }

    // Create
    const newBooking: Booking = {
      id: Math.random().toString(36).substr(2, 9),
      studioId: studio.id,
      producerId: req.producerId,
      producerName: producer.name,
      date: req.date,
      startTime: req.startTime,
      endTime: req.endTime,
      status: BookingStatus.PENDING,
      notes: req.notes,
      createdAt: new Date().toISOString()
    };

    const updatedBookings = [...allBookings, newBooking];
    saveData(KEY_BOOKINGS, updatedBookings);
    
    return { success: true, message: 'Reserva creada exitosamente.', booking: newBooking };
  },

  updateBookingStatus: (bookingId: string, status: BookingStatus): Booking[] => {
    const bookings = db.getBookings();
    const updated = bookings.map(b => b.id === bookingId ? { ...b, status } : b);
    saveData(KEY_BOOKINGS, updated);
    return updated;
  },

  // Blocks
  getBlocks: (): Block[] => {
    return loadData(KEY_BLOCKS, []);
  },

  addBlock: (block: Omit<Block, 'id' | 'createdAt'>): Block[] => {
    const blocks = db.getBlocks();
    const newBlock: Block = {
      ...block,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString()
    };
    const updated = [...blocks, newBlock];
    saveData(KEY_BLOCKS, updated);
    return updated;
  },
  
  deleteBlock: (blockId: string): Block[] => {
      const blocks = db.getBlocks();
      const updated = blocks.filter(b => b.id !== blockId);
      saveData(KEY_BLOCKS, updated);
      return updated;
  }
};