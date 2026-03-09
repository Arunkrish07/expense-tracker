import { useEffect, useState } from 'react';
import { api } from '../api';
import type { Expense, IssueType } from '../api';
import { format, isAfter, subDays, startOfMonth } from 'date-fns';
import { MapPin, Tag } from 'lucide-react';

const ISSUE_TYPES: (IssueType | 'All')[] = ['All', 'AC Repair', 'Plumbing', 'Electrical', 'Furniture', 'Other'];

export default function History() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [filterType, setFilterType] = useState<IssueType | 'All'>('All');
  const [filterDate, setFilterDate] = useState<'All' | '7Days' | '30Days' | 'Month'>('All');
  const [filterProperty, setFilterProperty] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const data = await api.getExpenses();
    setExpenses(data);
    setLoading(false);
  };

  const getFilteredExpenses = () => {
    return expenses.filter(e => {
      // Type filter
      if (filterType !== 'All' && e.issueType !== filterType) return false;
      
      // Property filter
      if (filterProperty.trim() !== '' && !e.propertyName.toLowerCase().includes(filterProperty.toLowerCase())) return false;
      
      // Date filter
      const expenseDate = new Date(e.date);
      const today = new Date();
      if (filterDate === '7Days' && !isAfter(expenseDate, subDays(today, 7))) return false;
      if (filterDate === '30Days' && !isAfter(expenseDate, subDays(today, 30))) return false;
      if (filterDate === 'Month' && !isAfter(expenseDate, startOfMonth(today))) return false;
      
      return true;
    });
  };

  const filtered = getFilteredExpenses();

  return (
    <div className="page-content">
      
      <div className="card" style={{ padding: '1rem', marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <h3 style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>Filters</h3>
        
        <input 
          type="text" 
          placeholder="Search Property..." 
          className="form-input"
          value={filterProperty}
          onChange={(e) => setFilterProperty(e.target.value)}
        />
        
        <div className="form-row">
          <select 
            className="form-select"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as any)}
          >
            {ISSUE_TYPES.map(t => <option key={t} value={t}>{t === 'All' ? 'All Issues' : t}</option>)}
          </select>
          
          <select 
            className="form-select"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value as any)}
          >
            <option value="All">All Time</option>
            <option value="7Days">Last 7 Days</option>
            <option value="30Days">Last 30 Days</option>
            <option value="Month">This Month</option>
          </select>
        </div>
      </div>

      <div className={filtered.length === 0 ? "" : "history-grid"}>
        {loading ? (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>No expenses found</div>
        ) : (
          filtered.map(expense => (
            <div key={expense.id} className="card" style={{ padding: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                <div style={{ fontWeight: '600', fontSize: '1.1rem' }}>{expense.issueType}</div>
                <div style={{ fontWeight: '700', color: 'var(--danger)', fontSize: '1.1rem' }}>
                  ₹{expense.amount}
                </div>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                <MapPin size={14} /> {expense.propertyName} - Room {expense.roomNumber}
              </div>
              
              <div style={{ color: 'var(--text-main)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                {expense.description}
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                <span>{format(new Date(expense.date), 'MMM dd, yyyy')}</span>
                {expense.ticketId && <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Tag size={12} /> {expense.ticketId}</span>}
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}
