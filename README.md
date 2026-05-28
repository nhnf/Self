# FinTrack Web

Aplikasi manajemen keuangan pribadi berbasis web yang dibangun dengan React, TypeScript, dan Supabase.

## Fitur

- **Multi-Dompet** — Kelola tunai, rekening bank, dan e-wallet dalam satu tempat
- **Pencatatan Transaksi** — Catat pemasukan, pengeluaran, dan transfer antar dompet
- **Target Tabungan** — Buat dan pantau progress target keuangan
- **Anggaran Bulanan** — Tetapkan batas pengeluaran per kategori dengan peringatan visual
- **Dashboard Analytics** — Grafik donut dan tren bulanan untuk insight keuangan
- **Kategori Kustom** — Buat kategori transaksi sesuai kebutuhan

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8
- **Styling:** Tailwind CSS v4
- **State Management:** Zustand (dengan optimistic UI updates)
- **Backend:** Supabase (PostgreSQL + Auth + RLS)
- **Charts:** Recharts
- **Icons:** Lucide React
- **Routing:** React Router v7

## Setup & Menjalankan Lokal

### 1. Clone dan install dependencies

```bash
npm install
```

### 2. Setup Supabase

1. Buat project baru di [supabase.com](https://supabase.com)
2. Buka **SQL Editor** dan jalankan seluruh isi file `supabase-schema.sql`
3. Salin **Project URL** dan **anon public key** dari Settings → API

### 3. Konfigurasi environment

```bash
cp .env.example .env
```

Edit `.env` dan isi dengan kredensial Supabase kamu:

```env
VITE_SUPABASE_URL=https://gdvontwbjckwcqtzaaon.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

> **Cara mendapatkan Anon Key:**  
> Buka [Supabase Dashboard](https://supabase.com/dashboard/project/gdvontwbjckwcqtzaaon/settings/api) → Settings → API → copy nilai **anon public**

### 4. Jalankan development server

```bash
npm run dev
```

Buka [http://localhost:5173](http://localhost:5173)

## Menjalankan Build Production

```bash
npm run build
npm run preview
```

## Variabel Environment

| Variabel | Deskripsi | Wajib |
|---|---|---|
| `VITE_SUPABASE_URL` | URL project Supabase (`https://gdvontwbjckwcqtzaaon.supabase.co`) | ✅ |
| `VITE_SUPABASE_ANON_KEY` | Anon public key dari Settings → API | ✅ |

## MCP Supabase (Kiro IDE)

Project ini sudah dikonfigurasi dengan MCP Supabase di `.kiro/settings/mcp.json`:

```json
{
  "mcpServers": {
    "supabase": {
      "url": "https://mcp.supabase.com/mcp?project_ref=gdvontwbjckwcqtzaaon"
    }
  }
}
```

Untuk menggunakan MCP di Kiro IDE:
1. Buka Kiro IDE dan login ke Supabase
2. MCP server akan otomatis terkoneksi ke project `gdvontwbjckwcqtzaaon`
3. Kamu bisa query database, jalankan SQL, dan manage schema langsung dari Kiro

## Struktur Proyek

```
src/
├── components/
│   ├── auth/          # ProtectedRoute
│   ├── budgets/       # BudgetCard, BudgetForm
│   ├── dashboard/     # MetricCard, WalletCard, Charts
│   ├── layout/        # AppLayout, BottomNav
│   ├── savings/       # SavingsGoalCard, SavingsGoalForm
│   ├── transactions/  # TransactionForm, TransactionItem
│   ├── ui/            # Button, Card, Input, Modal, dll
│   └── wallets/       # WalletForm
├── lib/
│   ├── errors.ts      # Custom error classes
│   ├── formatters.ts  # Currency, date formatters
│   └── supabase.ts    # Supabase client + env validation
├── pages/             # LoginPage, DashboardPage, dll
├── stores/            # Zustand stores per domain
└── types/             # TypeScript type definitions
```

## Keamanan

- Semua data dilindungi dengan **Row Level Security (RLS)** di Supabase
- Autentikasi menggunakan **JWT** yang dikelola Supabase Auth
- Tidak ada data sensitif yang disimpan di localStorage
- Semua env variable divalidasi saat startup

## Lisensi

MIT
