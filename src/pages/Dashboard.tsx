import { useEffect, useState } from 'react';
import { api } from '../api';
import type { Expense } from '../api';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid 
} from 'recharts';
import { 
  startOfDay, subDays, 
  isAfter, isSameMonth, format 
} from 'date-fns';
import { IndianRupee, TrendingUp, Calendar, Clock } from 'lucide-react';

const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

export default function Dashboard() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const data = await api.getExpenses();
    setExpenses(data);
    setLoading(false);
  };

  // Metric Calculations
  const today = new Date();
  
  const totalToday = expenses
    .filter(e => isAfter(new Date(e.date), startOfDay(today)))
    .reduce((sum, e) => sum + e.amount, 0);

  const total7Days = expenses
    .filter(e => isAfter(new Date(e.date), subDays(today, 7)))
    .reduce((sum, e) => sum + e.amount, 0);

  const total30Days = expenses
    .filter(e => isAfter(new Date(e.date), subDays(today, 30)))
    .reduce((sum, e) => sum + e.amount, 0);

  const totalThisMonth = expenses
    .filter(e => isSameMonth(new Date(e.date), today))
    .reduce((sum, e) => sum + e.amount, 0);

  // Chart Calculations
  
  // 1. Distribution by Issue Type
  const distributionData = expenses.reduce((acc, expense) => {
    const existing = acc.find(item => item.name === expense.issueType);
    if (existing) {
      existing.value += expense.amount;
    } else {
      acc.push({ name: expense.issueType, value: expense.amount });
    }
    return acc;
  }, [] as {name: string, value: number}[]);

  // 2. Monthly Trend (Last 6 Months)
  const monthlyData = Array.from({ length: 6 }).map((_, i) => {
    const d = subDays(today, i * 30); // Approximate month
    const monthName = format(d, 'MMM yyyy');
    const total = expenses
      .filter(e => isSameMonth(new Date(e.date), d))
      .reduce((sum, e) => sum + e.amount, 0);
    return { name: monthName, total };
  }).reverse();

  if (loading) return <div className="page-content">Loading...</div>;

  return (
    <div className="page-content">
      <div className="metrics-grid">
        
        <div className="card" style={{ padding: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
            <Clock size={16} /> <span style={{ fontSize: '0.875rem' }}>Today</span>
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--primary)' }}>₹{totalToday}</div>
        </div>

        <div className="card" style={{ padding: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
            <TrendingUp size={16} /> <span style={{ fontSize: '0.875rem' }}>7 Days</span>
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--primary)' }}>₹{total7Days}</div>
        </div>

        <div className="card" style={{ padding: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
            <Calendar size={16} /> <span style={{ fontSize: '0.875rem' }}>30 Days</span>
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--primary)' }}>₹{total30Days}</div>
        </div>

        <div className="card" style={{ padding: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
            <IndianRupee size={16} /> <span style={{ fontSize: '0.875rem' }}>This Month</span>
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--primary)' }}>₹{totalThisMonth}</div>
        </div>

      </div>

      <div className="charts-grid">
        <div className="card" style={{ height: '320px', padding: '1rem 0' }}>
          <h3 style={{ padding: '0 1.25rem', marginBottom: '1rem' }}>Expense by Type</h3>
          {distributionData.length > 0 ? (
            <ResponsiveContainer width="100%" height="80%">
              <PieChart>
                <Pie
                  data={distributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {distributionData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip formatter={(value) => `₹${value}`} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', paddingTop: '3rem' }}>No data available</div>
          )}
        </div>

        <div className="card" style={{ height: '320px', padding: '1rem 0' }}>
          <h3 style={{ padding: '0 1.25rem', marginBottom: '1rem' }}>Monthly Trend</h3>
          <ResponsiveContainer width="100%" height="80%">
            <BarChart data={monthlyData} margin={{ top: 0, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={12} dy={10} />
              <YAxis axisLine={false} tickLine={false} fontSize={12} tickFormatter={(value) => `₹${value}`} />
              <RechartsTooltip cursor={{ fill: 'var(--primary-light)' }} formatter={(value) => `₹${value}`} />
              <Bar dataKey="total" fill="var(--primary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
