
import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { CREDENTIALS } from '../../constants';
import { UserRole } from '../../types';

interface AuthProps {
  onLogin: (role: UserRole) => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const creds = CREDENTIALS[UserRole.ADMIN];
    if (creds.user === username && creds.pass === password) {
      onLogin(UserRole.ADMIN);
    } else {
      setError('Invalid username or password');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-full max-w-md p-8 bg-white/5 border border-white/10 rounded-2xl shadow-2xl backdrop-blur-sm animate-fade-in">
        <div className="flex justify-center mb-6">
          <div className="p-4 bg-medical-600/20 rounded-full text-medical-400">
            <Lock size={48} />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-center mb-2 text-white">Admin Access</h2>
        <p className="text-center text-gray-400 mb-8 text-sm">Enter master credentials to manage store</p>
        
        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 bg-black/50 border border-white/10 rounded-lg focus:ring-2 focus:ring-medical-400 focus:border-transparent outline-none transition-all text-white"
              placeholder="Enter username"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Password</label>
            <div className="flex gap-2">
                <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-black/50 border border-white/10 rounded-lg focus:ring-2 focus:ring-medical-400 focus:border-transparent outline-none transition-all text-white"
                placeholder="••••••••"
                />
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-medical-600 to-medical-800 text-white font-bold rounded-lg hover:shadow-lg hover:shadow-medical-400/20 transition-all transform hover:-translate-y-0.5"
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
};