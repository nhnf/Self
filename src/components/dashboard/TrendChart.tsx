import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card } from '@/components/ui/Card';
import { formatCurrency } from '@/lib/formatters';
import type { Transaction } from '@/types';

interface TrendChartProps {
  transactions: Transaction[];
  currency?: string;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

/**
 * Line chart comparing monthly income vs expense trends for the current year.
 */
export function TrendChart({ transactions, currency = 'IDR' }: TrendChartProps) {
  const currentYear = new Date().getFullYear();

  const monthlyData = MONTHS.map((month, idx) => {
    const monthNum = idx + 1;
    const filtered = transactions.filter((t) => {
      const d = new Date(t.transaction_date);
      return d.getFullYear() === currentYear && d.getMonth() + 1 === monthNum;
    });

    const income = filtered.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = filtered.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

    return { month, income, expense };
  });

  return (
    <Card padding="md">
      <p className="text-sm font-semibold text-slate-700 mb-4">
        Tren Keuangan {currentYear}
      </p>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={monthlyData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
          <YAxis
            tick={{ fontSize: 10, fill: '#94a3b8' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => `${(v / 1000000).toFixed(0)}jt`}
          />
          <Tooltip
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            formatter={(value: any, name: any) => [
              formatCurrency(typeof value === 'number' ? value : 0, currency),
              name === 'income' ? 'Pemasukan' : 'Pengeluaran',
            ]}
            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', fontSize: '12px' }}
          />
          <Legend
            formatter={(value) => (
              <span className="text-xs text-slate-600">{value === 'income' ? 'Pemasukan' : 'Pengeluaran'}</span>
            )}
          />
          <Line type="monotone" dataKey="income" stroke="#10B981" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
          <Line type="monotone" dataKey="expense" stroke="#EF4444" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}
