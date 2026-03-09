import { useState } from 'react';
import { api } from '../api';
import type { IssueType } from '../api';
import { useNavigate } from 'react-router-dom';

const ISSUE_TYPES: IssueType[] = ['AC Repair', 'Plumbing', 'Electrical', 'Furniture', 'Other'];

export default function AddExpense() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    propertyName: '',
    roomNumber: '',
    ticketId: '',
    issueType: 'AC Repair' as IssueType,
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    await api.addExpense({
      propertyName: formData.propertyName,
      roomNumber: formData.roomNumber,
      ticketId: formData.ticketId || undefined,
      issueType: formData.issueType,
      amount: Number(formData.amount),
      description: formData.description,
      date: new Date(formData.date).toISOString() // Store as ISO
    });
    
    setLoading(false);
    navigate('/history');
  };

  return (
    <div className="page-content">
      <div className="card">
        <h2 style={{ marginBottom: '1.5rem' }}>Add New Expense</h2>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          <div className="form-group">
            <label className="form-label">Property Name *</label>
            <input 
              required
              name="propertyName"
              value={formData.propertyName}
              onChange={handleChange}
              placeholder="e.g. Sunrise Villa" 
              className="form-input" 
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Room Number *</label>
              <input 
                required
                name="roomNumber"
                value={formData.roomNumber}
                onChange={handleChange}
                placeholder="e.g. 101" 
                className="form-input" 
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">Ticket ID (Optional)</label>
              <input 
                name="ticketId"
                value={formData.ticketId}
                onChange={handleChange}
                placeholder="e.g. TKT-123" 
                className="form-input" 
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Issue Type *</label>
            <select 
              required
              name="issueType"
              value={formData.issueType}
              onChange={handleChange}
              className="form-select"
            >
              {ISSUE_TYPES.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Expense Amount (₹) *</label>
            <input 
              required
              type="number"
              min="0"
              step="0.01"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              placeholder="0.00" 
              className="form-input" 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Date *</label>
            <input 
              required
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              className="form-input" 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea 
              required
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Briefly describe the repair/expense..." 
              className="form-input"
              rows={3}
              style={{ resize: 'vertical' }}
            />
          </div>

          <div className="form-group" style={{ marginTop: '0.5rem' }}>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Save Expense'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
