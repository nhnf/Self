import { useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/authStore';

/**
 * Login page — redirects to dashboard if already authenticated.
 */
export function LoginPage() {
  const { signIn, isLoading, user } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await signIn(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Email atau password salah');
    }
  };

  return (
    <div className="min-h-screen bg-app-bg flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-accent rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-accent-glow">
            <span className="text-white text-2xl font-bold">F</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-800">FinTrack</h1>
          <p className="text-slate-400 text-sm mt-1">Kelola keuangan pribadimu</p>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-[0px_10px_30px_rgba(94,106,210,0.08)]">
          <h2 className="text-lg font-semibold text-slate-800 mb-5">Masuk ke Akun</h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <Input
              label="Email"
              type="email"
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
            {error && (
              <p className="text-sm text-red-500 text-center" role="alert">
                {error}
              </p>
            )}
            <Button type="submit" isLoading={isLoading} className="w-full mt-1">
              Masuk
            </Button>
          </form>
          <p className="text-center text-sm text-slate-400 mt-4">
            Belum punya akun?{' '}
            <Link to="/register" className="text-accent font-medium hover:underline">
              Daftar sekarang
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
