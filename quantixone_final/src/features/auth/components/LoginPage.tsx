import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../../shared/stores';
import { Button } from '../../../shared/components/Button';

function mockLogin(email: string) {
  const raw  = email.split('@')[0].replace(/[._-]/g, ' ');
  const name = raw.replace(/\b\w/g, (c) => c.toUpperCase()) || 'Demo User';
  return {
    user:  { id: 'u1', email, name, role: 'admin' as const, tenantId: 't1' },
    token: 'mock_jwt_' + Date.now(),
    refreshToken: 'mock_refresh',
    tenant: {
      id: 't1', name: 'Demo Corp',
      branding: { primaryColor: '#1A3C5E', secondaryColor: '#2980B9', fontFamily: 'Inter' },
    },
  };
}

export function LoginPage() {
  const [email,    setEmail]    = useState('demo@quantixone.io');
  const [password, setPassword] = useState('demo1234');
  const [loading,  setLoading]  = useState(false);
  const { login } = useAuthStore();
  const navigate  = useNavigate();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    const { user, token, refreshToken, tenant } = mockLogin(email || 'demo@quantixone.io');
    localStorage.setItem('auth_token',    token);
    localStorage.setItem('refresh_token', refreshToken);
    login(user, token, tenant);
    setLoading(false);
    navigate('/dashboard');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a1f30] via-[#1A3C5E] to-[#2980B9] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-10">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">⚡</div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Quantixone</h1>
          <p className="text-gray-500 text-sm mt-1">Workflow AI Builder</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="any email works"
              className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/40"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="any password works"
              className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400/40"
            />
          </div>

          <Button type="submit" isLoading={loading} className="w-full justify-center !py-3">
            Sign in →
          </Button>
        </form>

        <div className="mt-5 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 text-center">
          <p className="text-xs text-blue-600 font-medium">✅ Demo mode — any email &amp; password works</p>
          <p className="text-xs text-blue-400 mt-0.5">No backend required</p>
        </div>
      </div>
    </div>
  );
}
