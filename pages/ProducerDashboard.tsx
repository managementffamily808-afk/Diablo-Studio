import React, { useEffect, useState } from 'react';
import { User, Studio, Booking, StudioStatus, BookingStatus, Block } from '../types';
import { db } from '../services/db';
import { Button, Card, Badge, Input, Alert } from '../components/Common';
import { Calendar, Clock, Plus, History, AlertTriangle, Music } from 'lucide-react';

export const ProducerDashboard = ({ currentUser }: { currentUser: User }) => {
  const [studio, setStudio] = useState<Studio>(db.getStudio());
  const [myBookings, setMyBookings] = useState<Booking[]>([]);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [view, setView] = useState<'calendar' | 'history'>('calendar');

  // Booking Form State
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    startTime: '10:00',
    endTime: '14:00',
    notes: ''
  });
  const [feedback, setFeedback] = useState<{type: 'success'|'error', msg: string} | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, [currentUser.id]);

  const loadDashboardData = () => {
    setStudio(db.getStudio());
    const allBookings = db.getBookings();
    // Filter only my bookings
    setMyBookings(allBookings.filter(b => b.producerId === currentUser.id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    setBlocks(db.getBlocks());
  };

  const handleCreateBooking = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!currentUser.active) {
        setFeedback({ type: 'error', msg: 'Tu usuario no está activo.' });
        return;
    }

    const result = db.createBooking({
      producerId: currentUser.id,
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      notes: form.notes
    });

    if (result.success) {
      setFeedback({ type: 'success', msg: 'Reserva solicitada con éxito.' });
      setForm({ ...form, notes: '' }); // Reset notes only
      loadDashboardData();
    } else {
      setFeedback({ type: 'error', msg: result.message });
    }
  };

  const handleCancelBooking = (id: string) => {
    if(confirm('¿Estás seguro de cancelar esta reserva?')) {
      db.updateBookingStatus(id, BookingStatus.CANCELLED);
      loadDashboardData();
    }
  };

  const upcomingBookings = myBookings.filter(b => b.status !== BookingStatus.CANCELLED && new Date(b.date + 'T' + b.startTime) >= new Date());
  const pastBookings = myBookings.filter(b => !upcomingBookings.includes(b));

  const isStudioClosed = studio.status === StudioStatus.CLOSED;

  return (
    <div className="space-y-8 pb-20">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-4 border-b border-stone-800 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-2">
            Hola, <span className="text-red-500">{currentUser.name}</span>
          </h1>
          <p className="text-stone-400 mt-1">Panel de Productor</p>
        </div>
        <div className={`px-4 py-2 rounded-full border flex items-center gap-2 ${isStudioClosed ? 'bg-red-900/20 border-red-900 text-red-400' : 'bg-green-900/20 border-green-900 text-green-400'}`}>
          <div className={`w-2 h-2 rounded-full ${isStudioClosed ? 'bg-red-500' : 'bg-green-500 animate-pulse'}`}></div>
          <span className="text-sm font-bold uppercase tracking-wide">
            Estudio {studio.status}
          </span>
        </div>
      </div>

      {!currentUser.active && (
         <Alert type="error" message="Tu cuenta de productor está inactiva. No puedes agendar nuevas horas." />
      )}

      {isStudioClosed && currentUser.active && (
         <div className="bg-stone-800 border-l-4 border-red-500 p-6 rounded shadow-lg">
           <h3 className="text-xl font-bold text-white flex items-center gap-2">
             <AlertTriangle className="text-red-500" />
             El estudio está cerrado temporalmente
           </h3>
           <p className="text-stone-400 mt-2">No se están aceptando nuevas reservas en este momento. Puedes revisar tu historial pero no agendar.</p>
         </div>
      )}

      {/* Main Action Grid */}
      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Left Column: Booking Form */}
        <div className="lg:col-span-1">
          <Card title="Nueva Reserva">
            {isStudioClosed ? (
               <div className="text-center py-8 text-stone-500">
                 <div className="mx-auto w-12 h-12 bg-stone-800 rounded-full flex items-center justify-center mb-3">
                   <Clock size={24} />
                 </div>
                 <p>Vuelve cuando el estudio esté abierto.</p>
               </div>
            ) : (
              <form onSubmit={handleCreateBooking} className="space-y-4">
                {feedback && <Alert type={feedback.type} message={feedback.msg} />}
                
                <Input 
                  label="Fecha" 
                  type="date" 
                  min={new Date().toISOString().split('T')[0]}
                  value={form.date} 
                  onChange={(e) => setForm({...form, date: e.target.value})} 
                  required
                  disabled={!currentUser.active}
                />
                
                <div className="grid grid-cols-2 gap-3">
                  <Input 
                    label="Hora Inicio" 
                    type="time" 
                    value={form.startTime} 
                    onChange={(e) => setForm({...form, startTime: e.target.value})} 
                    required
                    disabled={!currentUser.active}
                  />
                  <Input 
                    label="Hora Fin" 
                    type="time" 
                    value={form.endTime} 
                    onChange={(e) => setForm({...form, endTime: e.target.value})} 
                    required
                    disabled={!currentUser.active}
                  />
                </div>

                <div>
                  <label className="text-xs uppercase tracking-wider text-stone-400 font-bold mb-1 block">Notas (Opcional)</label>
                  <textarea 
                    className="w-full bg-stone-900 border border-stone-700 rounded-md px-3 py-2 text-stone-100 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 min-h-[80px]"
                    placeholder="Ej: Grabación de voces, Beatmaking..."
                    value={form.notes}
                    onChange={(e) => setForm({...form, notes: e.target.value})}
                    disabled={!currentUser.active}
                  />
                </div>

                <Button type="submit" className="w-full flex items-center justify-center gap-2" disabled={!currentUser.active}>
                  <Plus size={18} /> Solicitar Reserva
                </Button>
                <p className="text-xs text-stone-500 text-center pt-2">
                  La reserva quedará como "Pendiente" hasta validación.
                </p>
              </form>
            )}
          </Card>
        </div>

        {/* Right Column: My Bookings */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Tabs */}
          <div className="flex gap-4 border-b border-stone-800">
             <button 
               onClick={() => setView('calendar')}
               className={`pb-3 text-sm font-bold uppercase tracking-wider border-b-2 transition-colors ${view === 'calendar' ? 'border-red-500 text-white' : 'border-transparent text-stone-500 hover:text-stone-300'}`}
             >
               Próximas Reservas ({upcomingBookings.length})
             </button>
             <button 
               onClick={() => setView('history')}
               className={`pb-3 text-sm font-bold uppercase tracking-wider border-b-2 transition-colors ${view === 'history' ? 'border-red-500 text-white' : 'border-transparent text-stone-500 hover:text-stone-300'}`}
             >
               Historial
             </button>
          </div>

          <div className="min-h-[300px]">
            {view === 'calendar' && (
              <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                {upcomingBookings.length === 0 ? (
                  <div className="text-center py-12 bg-stone-900/50 rounded-xl border border-dashed border-stone-800">
                    <Music className="w-12 h-12 text-stone-700 mx-auto mb-3" />
                    <p className="text-stone-500 font-medium">No tienes reservas próximas.</p>
                  </div>
                ) : (
                  upcomingBookings.map(booking => (
                    <div key={booking.id} className="bg-stone-800 rounded-xl p-5 border-l-4 border-red-500 shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-4 group hover:bg-stone-800/80 transition-colors">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <Calendar size={16} className="text-red-500" />
                          <span className="font-bold text-white text-lg capitalize">
                            {new Date(booking.date).toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' })}
                          </span>
                          <Badge status={booking.status} />
                        </div>
                        <div className="flex items-center gap-6 text-stone-400">
                          <div className="flex items-center gap-2">
                            <Clock size={16} />
                            <span>{booking.startTime} - {booking.endTime}</span>
                          </div>
                          {booking.notes && <span className="italic text-sm opacity-70">"{booking.notes}"</span>}
                        </div>
                      </div>
                      
                      {booking.status !== BookingStatus.CANCELLED && (
                         <Button 
                           variant="outline" 
                           onClick={() => handleCancelBooking(booking.id)}
                           className="text-xs border-stone-700 hover:border-red-500 hover:text-red-500"
                         >
                           Cancelar
                         </Button>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {view === 'history' && (
              <div className="space-y-2 animate-in fade-in slide-in-from-right-4 duration-300">
                {pastBookings.length === 0 ? (
                  <p className="text-stone-500 text-center py-8">Sin historial disponible.</p>
                ) : (
                  pastBookings.map(booking => (
                    <div key={booking.id} className="flex justify-between items-center p-4 bg-stone-900/50 rounded border border-stone-800 opacity-75 hover:opacity-100 transition-opacity">
                       <div className="flex items-center gap-4">
                         <div className="text-stone-500 text-sm font-mono">{booking.date}</div>
                         <div className="text-stone-300 font-medium">{booking.startTime} - {booking.endTime}</div>
                         <span className="text-xs text-stone-500 hidden md:inline-block truncate max-w-[200px]">{booking.notes}</span>
                       </div>
                       <Badge status={booking.status} />
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
