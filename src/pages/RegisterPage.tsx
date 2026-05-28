import { useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/authStore';

/**
 * Registration page for new users.
 */
export function RegisterPage() {
  const { signUp, isLoading, user } = useAuthStore();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) return setError('Password minimal 8 karakter');
    if (!username.trim()) return setError('Username wajib diisi');

    try {
      await signUp(email, password, username.trim());
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mendaftar');
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-app-bg flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-white rounded-3xl p-6 text-center shadow-[0px_10px_30px_rgba(94,106,210,0.08)]">
          <div className="w-14 h-14 bg-emerald-100 rounded-3xl flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">✓</span>
          </div>
          <h2 className="text-lg font-semibold text-slate-800">Pendaftaran Berhasil!</h2>
          <p className="text-slate-400 text-sm mt-2">
            Cek email kamu untuk konfirmasi akun, lalu masuk.
          </p>
          <Link to="/login" className="block mt-4">
            <Button className="w-full">Ke Halaman Login</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-app-bg flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-accent rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-accent-glow">
            <span className="text-white text-2xl font-bold">F</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-800">FinTrack</h1>
          <p className="text-slate-400 text-sm mt-1">Mulai kelola keuanganmu</p>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-[0px_10px_30px_rgba(94,106,210,0.08)]">
          <h2 className="text-lg font-semibold text-slate-800 mb-5">Buat Akun Baru</h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <Input
              label="Username"
              type="text"
              placeholder="nama_kamu"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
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
              placeholder="Min. 8 karakter"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              required
              minLength={8}
            />
            {error && (
              <p className="text-sm text-red-500 text-center" role="alert">
                {error}
              </p>
            )}
            <Button type="submit" isLoading={isLoading} className="w-full mt-1">
              Daftar
            </Button>
          </form>
          <p className="text-center text-sm text-slate-400 mt-4">
            Sudah punya akun?{' '}
            <Link to="/login" className="text-accent font-medium hover:underline">
              Masuk
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
