import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card, Button, Input, Alert } from '../components/Common';
import { Mic2, Music2 } from 'lucide-react';

export const Login = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!login(email)) {
      setError('Usuario no encontrado. Prueba con los usuarios de demostración.');
    }
  };

  const fillDemo = (demoEmail: string) => {
    setEmail(demoEmail);
    setError('');
  };

  return (
    <div className="min-h-screen bg-stone-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-900/20 rounded-full blur-[128px]"></div>
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-stone-700/30 rounded-full blur-[96px]"></div>
      </div>

      <div className="w-full max-w-md z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-red-600 to-red-900 rounded-2xl shadow-2xl shadow-red-900/50 mb-4 transform rotate-3 hover:rotate-6 transition-transform">
            <Mic2 className="text-white w-8 h-8" />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tighter uppercase">Diablo Studio</h1>
          <p className="text-stone-400 mt-2">Gestión de reservas y estudio</p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && <Alert message={error} />}
            
            <Input 
              label="Email Corporativo" 
              type="email" 
              placeholder="nombre@diablostudio.cl"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Button type="submit" className="w-full h-12 text-lg">
              Ingresar
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-stone-700">
            <p className="text-xs text-stone-500 text-center mb-4 uppercase font-bold tracking-wider">Accesos Rápidos (Demo)</p>
            <div className="grid grid-cols-1 gap-2">
              <button 
                onClick={() => fillDemo('admin@diablostudio.cl')}
                className="text-left px-4 py-3 rounded bg-stone-900 border border-stone-800 hover:border-red-500/50 hover:bg-stone-800 transition-all group"
              >
                <div className="flex justify-between items-center">
                  <span className="text-stone-200 font-bold text-sm">Administrador</span>
                  <span className="text-xs text-stone-500 group-hover:text-stone-300">admin@diablostudio.cl</span>
                </div>
              </button>
              <button 
                onClick={() => fillDemo('dain808@diablostudio.cl')}
                className="text-left px-4 py-3 rounded bg-stone-900 border border-stone-800 hover:border-red-500/50 hover:bg-stone-800 transition-all group"
              >
                <div className="flex justify-between items-center">
                  <span className="text-stone-200 font-bold text-sm">Productor: Dain 808</span>
                  <span className="text-xs text-stone-500 group-hover:text-stone-300">dain808@diablostudio.cl</span>
                </div>
              </button>
              <button 
                 onClick={() => fillDemo('driliam@diablostudio.cl')}
                 className="text-left px-4 py-3 rounded bg-stone-900 border border-stone-800 hover:border-red-500/50 hover:bg-stone-800 transition-all group"
              >
                 <div className="flex justify-between items-center">
                   <span className="text-stone-200 font-bold text-sm">Productor: Driliam</span>
                   <span className="text-xs text-stone-500 group-hover:text-stone-300">driliam@diablostudio.cl</span>
                 </div>
               </button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
