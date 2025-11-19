import React, { useEffect, useState } from 'react';
import { 
  User, Studio, Booking, Block, 
  StudioStatus, BookingStatus, BlockType, UserRole
} from '../types';
import { db } from '../services/db';
import { Button, Card, Badge, Input, Select, Alert } from '../components/Common';
import { 
  Shield, Calendar, Users, Lock, Unlock, 
  Ban, Check, X, Trash2, Power
} from 'lucide-react';

export const AdminDashboard = () => {
  const [studio, setStudio] = useState<Studio>(db.getStudio());
  const [users, setUsers] = useState<User[]>(db.getUsers());
  const [bookings, setBookings] = useState<Booking[]>(db.getBookings());
  const [blocks, setBlocks] = useState<Block[]>(db.getBlocks());
  const [activeTab, setActiveTab] = useState<'bookings' | 'producers' | 'blocks'>('bookings');
  
  // Forms State
  const [newProducer, setNewProducer] = useState({ name: '', email: '', phone: '' });
  const [newBlock, setNewBlock] = useState({ type: BlockType.FULL_DAY, date: '', startTime: '', endTime: '', reason: '' });
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setStudio(db.getStudio());
    setUsers(db.getUsers());
    setBookings(db.getBookings());
    setBlocks(db.getBlocks());
  };

  const handleToggleStudio = () => {
    const newStatus = studio.status === StudioStatus.OPEN ? StudioStatus.CLOSED : StudioStatus.OPEN;
    db.updateStudioStatus(newStatus);
    refreshData();
  };

  const handleToggleUser = (userId: string) => {
    db.toggleProducerActive(userId);
    refreshData();
  };

  const handleAddProducer = (e: React.FormEvent) => {
    e.preventDefault();
    if (newProducer.name && newProducer.email) {
      db.createProducer(newProducer.name, newProducer.email, newProducer.phone);
      setNewProducer({ name: '', email: '', phone: '' });
      refreshData();
    }
  };

  const handleAddBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (newBlock.date && newBlock.reason) {
      db.addBlock({
        studioId: studio.id,
        type: newBlock.type as BlockType,
        date: newBlock.date,
        startTime: newBlock.startTime || undefined,
        endTime: newBlock.endTime || undefined,
        reason: newBlock.reason
      });
      setNewBlock({ type: BlockType.FULL_DAY, date: '', startTime: '', endTime: '', reason: '' });
      refreshData();
    }
  };

  const handleDeleteBlock = (id: string) => {
    db.deleteBlock(id);
    refreshData();
  };

  const handleChangeBookingStatus = (id: string, status: BookingStatus) => {
    db.updateBookingStatus(id, status);
    refreshData();
  };

  const filteredBookings = bookings.filter(b => b.date === dateFilter).sort((a, b) => a.startTime.localeCompare(b.startTime));

  return (
    <div className="space-y-8 pb-20">
      {/* Header Section */}
      <header className="flex flex-col md:flex-row justify-between items-center gap-4 bg-stone-950/50 p-6 rounded-2xl border border-stone-800">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <Shield className="text-red-500 w-8 h-8" />
            Panel de Control
          </h1>
          <p className="text-stone-400 mt-1">Gestión total de Diablo Studio</p>
        </div>
        
        <div className="flex items-center gap-6 bg-stone-900 p-4 rounded-xl border border-stone-800">
          <div className="flex flex-col">
            <span className="text-xs uppercase text-stone-500 font-bold mb-1">Estado del Estudio</span>
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${studio.status === StudioStatus.OPEN ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
              <span className={`text-lg font-bold ${studio.status === StudioStatus.OPEN ? 'text-green-400' : 'text-red-400'}`}>
                {studio.status}
              </span>
            </div>
          </div>
          <Button 
            onClick={handleToggleStudio}
            variant={studio.status === StudioStatus.OPEN ? 'danger' : 'primary'}
            className="h-10"
          >
            {studio.status === StudioStatus.OPEN ? <Lock size={16} /> : <Unlock size={16} />}
            {studio.status === StudioStatus.OPEN ? 'Cerrar Estudio' : 'Abrir Estudio'}
          </Button>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="flex gap-2 border-b border-stone-800 pb-1 overflow-x-auto">
        <button onClick={() => setActiveTab('bookings')} className={`px-6 py-3 font-medium transition-colors flex items-center gap-2 ${activeTab === 'bookings' ? 'text-red-500 border-b-2 border-red-500' : 'text-stone-400 hover:text-stone-200'}`}>
          <Calendar size={18} /> Reservas
        </button>
        <button onClick={() => setActiveTab('producers')} className={`px-6 py-3 font-medium transition-colors flex items-center gap-2 ${activeTab === 'producers' ? 'text-red-500 border-b-2 border-red-500' : 'text-stone-400 hover:text-stone-200'}`}>
          <Users size={18} /> Productores
        </button>
        <button onClick={() => setActiveTab('blocks')} className={`px-6 py-3 font-medium transition-colors flex items-center gap-2 ${activeTab === 'blocks' ? 'text-red-500 border-b-2 border-red-500' : 'text-stone-400 hover:text-stone-200'}`}>
          <Ban size={18} /> Bloqueos
        </button>
      </div>

      {/* Content Area */}
      <div className="animate-in fade-in duration-300">
        
        {/* --- BOOKINGS TAB --- */}
        {activeTab === 'bookings' && (
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-3">
               <Card title="Calendario de Reservas">
                 <div className="flex items-center gap-4 mb-6">
                   <Input 
                     type="date" 
                     value={dateFilter} 
                     onChange={(e) => setDateFilter(e.target.value)}
                     className="w-full md:w-auto"
                   />
                 </div>

                 <div className="space-y-3">
                   {filteredBookings.length === 0 ? (
                     <div className="text-center py-12 text-stone-500 border-2 border-dashed border-stone-800 rounded-lg">
                       No hay reservas para esta fecha.
                     </div>
                   ) : (
                     filteredBookings.map(booking => (
                       <div key={booking.id} className="flex flex-col md:flex-row items-center justify-between p-4 bg-stone-900 rounded-lg border border-stone-800 hover:border-stone-600 transition-colors">
                         <div className="flex items-center gap-4 mb-3 md:mb-0 w-full md:w-auto">
                           <div className="text-center bg-stone-800 px-3 py-2 rounded">
                             <div className="text-sm font-bold text-white">{booking.startTime}</div>
                             <div className="text-xs text-stone-400">{booking.endTime}</div>
                           </div>
                           <div>
                             <h4 className="font-bold text-white">{booking.producerName}</h4>
                             {booking.notes && <p className="text-xs text-stone-400 italic">"{booking.notes}"</p>}
                           </div>
                         </div>
                         
                         <div className="flex items-center gap-3 w-full md:w-auto justify-end">
                           <Badge status={booking.status} />
                           
                           {booking.status === BookingStatus.PENDING && (
                             <>
                               <Button onClick={() => handleChangeBookingStatus(booking.id, BookingStatus.CONFIRMED)} variant="outline" className="!p-2 text-green-400 hover:bg-green-900/20 border-green-900">
                                 <Check size={16} />
                               </Button>
                               <Button onClick={() => handleChangeBookingStatus(booking.id, BookingStatus.CANCELLED)} variant="outline" className="!p-2 text-red-400 hover:bg-red-900/20 border-red-900">
                                 <X size={16} />
                               </Button>
                             </>
                           )}
                           {booking.status === BookingStatus.CONFIRMED && (
                             <Button onClick={() => handleChangeBookingStatus(booking.id, BookingStatus.CANCELLED)} variant="outline" className="!p-2 text-red-400 hover:bg-red-900/20 border-red-900">
                               <X size={16} />
                             </Button>
                           )}
                         </div>
                       </div>
                     ))
                   )}
                 </div>
               </Card>
            </div>
          </div>
        )}

        {/* --- PRODUCERS TAB --- */}
        {activeTab === 'producers' && (
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <Card title="Lista de Productores">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-stone-700 text-stone-400 text-sm uppercase">
                        <th className="p-3">Nombre</th>
                        <th className="p-3">Email</th>
                        <th className="p-3">Estado</th>
                        <th className="p-3 text-right">Acción</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.filter(u => u.role === UserRole.PRODUCER).map(user => (
                        <tr key={user.id} className="border-b border-stone-800 hover:bg-stone-800/30">
                          <td className="p-3 font-medium text-white">{user.name}</td>
                          <td className="p-3 text-stone-400">{user.email}</td>
                          <td className="p-3"><Badge status={user.active ? 'true' : 'false'} /></td>
                          <td className="p-3 text-right">
                            <Button 
                              onClick={() => handleToggleUser(user.id)} 
                              variant="outline" 
                              className={`text-xs ml-auto !py-1 ${user.active ? 'hover:text-red-400 hover:border-red-900' : 'hover:text-green-400 hover:border-green-900'}`}
                            >
                              <Power size={14} className="mr-1" />
                              {user.active ? 'Desactivar' : 'Activar'}
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>

            <div>
              <Card title="Crear Productor">
                <form onSubmit={handleAddProducer} className="space-y-4">
                  <Input 
                    label="Nombre" 
                    value={newProducer.name} 
                    onChange={(e) => setNewProducer({...newProducer, name: e.target.value})} 
                    placeholder="Ej: Dain 808"
                    required
                  />
                  <Input 
                    label="Email" 
                    type="email" 
                    value={newProducer.email} 
                    onChange={(e) => setNewProducer({...newProducer, email: e.target.value})} 
                    placeholder="email@diablostudio.cl"
                    required
                  />
                  <Input 
                    label="Teléfono" 
                    value={newProducer.phone} 
                    onChange={(e) => setNewProducer({...newProducer, phone: e.target.value})} 
                    placeholder="+569..."
                  />
                  <Button type="submit" className="w-full mt-2">Crear Productor</Button>
                </form>
              </Card>
            </div>
          </div>
        )}

        {/* --- BLOCKS TAB --- */}
        {activeTab === 'blocks' && (
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <Card title="Bloqueos Activos">
                 <div className="space-y-3">
                   {blocks.length === 0 ? <p className="text-stone-500 italic">No hay bloqueos configurados.</p> : 
                     blocks.map(block => (
                       <div key={block.id} className="bg-stone-900 border border-stone-800 p-4 rounded flex justify-between items-center">
                         <div>
                           <div className="flex items-center gap-2 mb-1">
                             <span className="text-red-400 font-bold text-sm uppercase tracking-wide">{block.type}</span>
                             <span className="text-stone-500 text-xs">| {block.date}</span>
                           </div>
                           <p className="text-white font-medium">{block.reason}</p>
                           {block.type === BlockType.TIME_SLOT && (
                             <p className="text-stone-400 text-sm mt-1">Horario: {block.startTime} - {block.endTime}</p>
                           )}
                         </div>
                         <Button variant="outline" onClick={() => handleDeleteBlock(block.id)} className="text-stone-500 hover:text-red-500 border-none bg-transparent hover:bg-stone-800">
                           <Trash2 size={18} />
                         </Button>
                       </div>
                     ))
                   }
                 </div>
              </Card>
            </div>

            <div>
              <Card title="Crear Bloqueo">
                <form onSubmit={handleAddBlock} className="space-y-4">
                  <Select 
                    label="Tipo de Bloqueo"
                    value={newBlock.type}
                    onChange={(e) => setNewBlock({...newBlock, type: e.target.value as BlockType})}
                  >
                    <option value={BlockType.FULL_DAY}>Día completo</option>
                    <option value={BlockType.TIME_SLOT}>Franja horaria</option>
                  </Select>
                  
                  <Input 
                    label="Fecha" 
                    type="date"
                    value={newBlock.date}
                    onChange={(e) => setNewBlock({...newBlock, date: e.target.value})}
                    required
                  />

                  {newBlock.type === BlockType.TIME_SLOT && (
                    <div className="grid grid-cols-2 gap-2">
                      <Input 
                        label="Inicio" 
                        type="time"
                        value={newBlock.startTime}
                        onChange={(e) => setNewBlock({...newBlock, startTime: e.target.value})}
                        required
                      />
                      <Input 
                        label="Fin" 
                        type="time"
                        value={newBlock.endTime}
                        onChange={(e) => setNewBlock({...newBlock, endTime: e.target.value})}
                        required
                      />
                    </div>
                  )}

                  <Input 
                    label="Motivo" 
                    value={newBlock.reason} 
                    onChange={(e) => setNewBlock({...newBlock, reason: e.target.value})} 
                    placeholder="Ej: Mantenimiento, Feriado..."
                    required
                  />

                  <Button type="submit" variant="secondary" className="w-full">Guardar Bloqueo</Button>
                </form>
              </Card>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};