import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Login } from './pages/Login';
import { AdminDashboard } from './pages/AdminDashboard';
import { ProducerDashboard } from './pages/ProducerDashboard';
import { UserRole } from './types';
import { LogOut, Mic2 } from 'lucide-react';

const MainLayout = () => {
  const { user, logout } = useAuth();

  if (!user) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-stone-950 text-stone-200 font-sans selection:bg-red-500/30 selection:text-white">
      {/* Top Navigation Bar */}
      <nav className="bg-stone-900 border-b border-stone-800 sticky top-0 z-50 backdrop-blur-md bg-opacity-80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="bg-red-600 rounded-lg p-1.5">
                <Mic2 className="h-5 w-5 text-white" />
              </div>
              <span className="font-black text-xl tracking-tighter uppercase text-white">Diablo Studio</span>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="hidden md:flex flex-col items-end">
                <span className="text-sm font-bold text-white">{user.name}</span>
                <span className="text-xs text-stone-500 uppercase tracking-wide">{user.role}</span>
              </div>
              <button 
                onClick={logout} 
                className="p-2 rounded-full hover:bg-stone-800 text-stone-400 hover:text-red-500 transition-colors"
                title="Cerrar Sesión"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Page Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {user.role === UserRole.ADMIN ? (
          <AdminDashboard />
        ) : (
          <ProducerDashboard currentUser={user} />
        )}
      </main>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MainLayout />
    </AuthProvider>
  );
}
