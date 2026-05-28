import { useState } from 'react';
import { LogOut, User, Tag, Plus, Trash2 } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { useAuthStore } from '@/stores/authStore';
import { useCategoryStore } from '@/stores/categoryStore';
import { useEffect } from 'react';
import type { CreateCategoryDto } from '@/types';

const currencyOptions = [
  { value: 'IDR', label: 'IDR — Rupiah Indonesia' },
  { value: 'USD', label: 'USD — US Dollar' },
  { value: 'SGD', label: 'SGD — Singapore Dollar' },
  { value: 'MYR', label: 'MYR — Malaysian Ringgit' },
];

const categoryTypeOptions = [
  { value: 'expense', label: 'Pengeluaran' },
  { value: 'income', label: 'Pemasukan' },
];

/**
 * Profile page — manage user settings and custom categories.
 */
export function ProfilePage() {
  const { profile, updateProfile, signOut, isLoading } = useAuthStore();
  const { categories, fetchCategories, createCategory, deleteCategory } = useCategoryStore();

  const [username, setUsername] = useState(profile?.username ?? '');
  const [currency, setCurrency] = useState(profile?.currency ?? 'IDR');
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState('');

  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [catName, setCatName] = useState('');
  const [catType, setCatType] = useState<'income' | 'expense'>('expense');
  const [catIcon, setCatIcon] = useState('📦');
  const [catColor, setCatColor] = useState('#5E6AD2');
  const [catError, setCatError] = useState('');

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess(false);
    try {
      await updateProfile({ username, currency });
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3000);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Gagal menyimpan');
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setCatError('');
    if (!catName.trim()) return setCatError('Nama kategori wajib diisi');

    const dto: CreateCategoryDto = {
      name: catName.trim(),
      type: catType,
      icon_name: catIcon,
      color_hex: catColor,
    };

    try {
      await createCategory(dto);
      setShowCategoryModal(false);
      setCatName('');
    } catch (err) {
      setCatError(err instanceof Error ? err.message : 'Gagal membuat kategori');
    }
  };

  const userCategories = categories.filter((c) => c.user_id !== null);

  return (
    <AppLayout>
      <h1 className="text-xl font-bold text-slate-800 mb-6">Profil & Pengaturan</h1>

      {/* Profile info */}
      <Card padding="md" className="mb-4">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-12 h-12 bg-accent rounded-2xl flex items-center justify-center">
            <User size={22} className="text-white" />
          </div>
          <div>
            <p className="font-semibold text-slate-800">{profile?.username}</p>
            <p className="text-xs text-slate-400">{profile?.currency}</p>
          </div>
        </div>

        <form onSubmit={handleProfileSave} className="flex flex-col gap-4" noValidate>
          <Input
            label="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <Select
            label="Mata Uang Utama"
            options={currencyOptions}
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          />
          {profileError && <p className="text-sm text-red-500" role="alert">{profileError}</p>}
          {profileSuccess && <p className="text-sm text-emerald-600">Profil berhasil disimpan ✓</p>}
          <Button type="submit" isLoading={isLoading} variant="secondary" className="w-full">
            Simpan Perubahan
          </Button>
        </form>
      </Card>

      {/* Categories */}
      <Card padding="md" className="mb-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Tag size={16} className="text-accent" />
            <h2 className="text-sm font-semibold text-slate-700">Kategori Kustom</h2>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setShowCategoryModal(true)}>
            <Plus size={14} /> Tambah
          </Button>
        </div>

        {userCategories.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-4">Belum ada kategori kustom</p>
        ) : (
          <div className="flex flex-col gap-2">
            {userCategories.map((cat) => (
              <div key={cat.id} className="flex items-center gap-3 py-2 border-b border-slate-50 last:border-0">
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-sm flex-shrink-0"
                  style={{ backgroundColor: `${cat.color_hex}18` }}
                  aria-hidden="true"
                >
                  {cat.icon_name}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-700">{cat.name}</p>
                  <p className="text-xs text-slate-400 capitalize">{cat.type === 'expense' ? 'Pengeluaran' : 'Pemasukan'}</p>
                </div>
                <button
                  onClick={() => deleteCategory(cat.id)}
                  className="p-1.5 text-slate-300 hover:text-red-400 transition-colors rounded-lg hover:bg-red-50"
                  aria-label={`Hapus kategori ${cat.name}`}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Sign out */}
      <Button variant="danger" onClick={signOut} className="w-full">
        <LogOut size={16} /> Keluar dari Akun
      </Button>

      {/* Category modal */}
      <Modal isOpen={showCategoryModal} onClose={() => setShowCategoryModal(false)} title="Tambah Kategori" size="sm">
        <form onSubmit={handleCreateCategory} className="flex flex-col gap-4" noValidate>
          <Input
            label="Nama Kategori"
            placeholder="Contoh: Makanan, Transportasi"
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            required
          />
          <Select
            label="Tipe"
            options={categoryTypeOptions}
            value={catType}
            onChange={(e) => setCatType(e.target.value as 'income' | 'expense')}
          />
          <Input
            label="Ikon (Emoji)"
            placeholder="📦"
            value={catIcon}
            onChange={(e) => setCatIcon(e.target.value)}
            maxLength={4}
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700" htmlFor="cat-color">Warna</label>
            <input
              id="cat-color"
              type="color"
              value={catColor}
              onChange={(e) => setCatColor(e.target.value)}
              className="w-full h-10 rounded-2xl border border-slate-200 cursor-pointer p-1"
            />
          </div>
          {catError && <p className="text-sm text-red-500" role="alert">{catError}</p>}
          <Button type="submit" className="w-full">Simpan Kategori</Button>
        </form>
      </Modal>
    </AppLayout>
  );
}
