import React from 'react';

export const Button = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  className = '', 
  disabled = false,
  type = 'button'
}: { 
  children?: React.ReactNode; 
  onClick?: () => void; 
  variant?: 'primary' | 'secondary' | 'danger' | 'outline'; 
  className?: string;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
}) => {
  const base = "px-4 py-2 rounded-md font-medium transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-red-600 text-white hover:bg-red-700 shadow-lg shadow-red-900/20",
    secondary: "bg-stone-700 text-white hover:bg-stone-600",
    danger: "bg-red-900/50 text-red-200 hover:bg-red-900 border border-red-800",
    outline: "border border-stone-600 text-stone-300 hover:bg-stone-800"
  };

  return (
    <button 
      type={type}
      disabled={disabled}
      className={`${base} ${variants[variant]} ${className}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
};

export const Input = ({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label?: string }) => (
  <div className="flex flex-col gap-1">
    {label && <label className="text-xs uppercase tracking-wider text-stone-400 font-bold">{label}</label>}
    <input 
      {...props}
      className={`bg-stone-900 border border-stone-700 rounded-md px-3 py-2 text-stone-100 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 disabled:bg-stone-950 disabled:text-stone-600 ${props.className || ''}`}
    />
  </div>
);

export const Select = ({ label, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) => (
  <div className="flex flex-col gap-1">
    {label && <label className="text-xs uppercase tracking-wider text-stone-400 font-bold">{label}</label>}
    <select 
      {...props}
      className={`bg-stone-900 border border-stone-700 rounded-md px-3 py-2 text-stone-100 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 ${props.className || ''}`}
    >
      {children}
    </select>
  </div>
);

export const Card = ({ children, title, action }: { children?: React.ReactNode; title?: string; action?: React.ReactNode }) => (
  <div className="bg-stone-800/50 border border-stone-700/50 rounded-xl p-6 shadow-xl backdrop-blur-sm">
    {(title || action) && (
      <div className="flex justify-between items-center mb-6 border-b border-stone-700/50 pb-4">
        {title && <h3 className="text-xl font-bold text-stone-100 flex items-center gap-2">{title}</h3>}
        {action && <div>{action}</div>}
      </div>
    )}
    {children}
  </div>
);

export const Badge = ({ status }: { status: string }) => {
  const styles: Record<string, string> = {
    'Abierto': 'bg-green-900/30 text-green-400 border-green-800',
    'Cerrado': 'bg-red-900/30 text-red-400 border-red-800',
    'Confirmada': 'bg-blue-900/30 text-blue-400 border-blue-800',
    'Pendiente': 'bg-yellow-900/30 text-yellow-400 border-yellow-800',
    'Cancelada': 'bg-stone-700 text-stone-400 border-stone-600',
    'Active': 'bg-green-900/30 text-green-400 border-green-800',
    'Inactive': 'bg-stone-700 text-stone-400 border-stone-600',
  };

  const fallback = 'bg-stone-800 text-stone-300 border-stone-700';

  // Map generic status to display
  let displayStatus = status;
  if (status === 'true') displayStatus = 'Active';
  if (status === 'false') displayStatus = 'Inactive';

  return (
    <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wide border ${styles[displayStatus] || fallback}`}>
      {displayStatus}
    </span>
  );
};

export const Alert = ({ message, type = 'error' }: { message: string | null, type?: 'error' | 'success' }) => {
  if (!message) return null;
  return (
    <div className={`p-4 rounded-md mb-4 text-sm ${type === 'error' ? 'bg-red-900/20 text-red-200 border border-red-800' : 'bg-green-900/20 text-green-200 border border-green-800'}`}>
      {message}
    </div>
  );
};