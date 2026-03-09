import { useState, useRef, useEffect } from 'react';
import { api } from '../api';
import { Send, Bot, User } from 'lucide-react';
import { isSameMonth, isAfter, startOfDay, subDays } from 'date-fns';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
};

export default function AiAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'assistant', content: "Hi! I'm your AI Expense Assistant. Ask me questions like:\n• How much money did we spend today?\n• What issue type costs the most?\n• Total expenses for this month?" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const processQuery = async (query: string) => {
    // Basic local "AI" simulation based on regex intent parsing
    const q = query.toLowerCase();
    const data = await api.getExpenses();
    const today = new Date();
    
    let answer = "I'm sorry, I couldn't understand that. Could you ask about today's expenses, this month's, or the most costly issue?";

    try {
      if (q.includes('today')) {
        const todayExp = data.filter(e => isAfter(new Date(e.date), startOfDay(today)));
        const total = todayExp.reduce((sum, e) => sum + e.amount, 0);
        answer = `You have spent ₹${total} today. There were ${todayExp.length} expenses recorded.`;
      } 
      else if (q.includes('this month') || q.includes('current month')) {
        const monthExp = data.filter(e => isSameMonth(new Date(e.date), today));
        const total = monthExp.reduce((sum, e) => sum + e.amount, 0);
        answer = `You have spent ₹${total} so far this month over ${monthExp.length} tickets.`;
      }
      else if (q.includes('30 days')) {
        const thirtyExp = data.filter(e => isAfter(new Date(e.date), subDays(today, 30)));
        const total = thirtyExp.reduce((sum, e) => sum + e.amount, 0);
        answer = `In the last 30 days, finding ₹${total} spent on ${thirtyExp.length} expenses.`;
      }
      else if (q.includes('cost the most') || q.includes('highest') || q.includes('most expensive')) {
        const byType = data.reduce((acc, e) => {
          acc[e.issueType] = (acc[e.issueType] || 0) + e.amount;
          return acc;
        }, {} as Record<string, number>);
        
        let maxType = '';
        let maxVal = 0;
        for (const [type, val] of Object.entries(byType)) {
          if (val > maxVal) {
            maxVal = val;
            maxType = type;
          }
        }
        if (maxType) {
          answer = `${maxType} costs the most overall with a total spending of ₹${maxVal}.`;
        } else {
          answer = "There are no expenses recorded yet.";
        }
      }
      else if (q.includes('total') || q.includes('how much overall')) {
        const total = data.reduce((sum, e) => sum + e.amount, 0);
        answer = `The total historical maintenance expense is ₹${total}.`;
      }
      else if (q.includes('property') && q.includes('most')) {
        const byProp = data.reduce((acc, e) => {
          acc[e.propertyName] = (acc[e.propertyName] || 0) + e.amount;
          return acc;
        }, {} as Record<string, number>);
        
        let maxProp = '';
        let maxVal = 0;
        for (const [prop, val] of Object.entries(byProp)) {
          if (val > maxVal) {
            maxVal = val;
            maxProp = prop;
          }
        }
        if (maxProp) {
          answer = `The property with the highest expenses is ${maxProp} with ₹${maxVal} spent.`;
        }
      }
    } catch (e) {
      answer = "Something went wrong while analyzing the data.";
    }

    // Simulate thinking delay
    return new Promise<string>((resolve) => {
      setTimeout(() => resolve(answer), 1000);
    });
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', content: userMessage }]);
    
    setLoading(true);
    const answer = await processQuery(userMessage);
    
    setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: answer }]);
    setLoading(false);
  };

  return (
    <div className="page-content" style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 'calc(100vh - 80px)' }}>
      
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem', paddingBottom: '1rem' }}>
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            style={{ 
              display: 'flex', 
              alignItems: 'flex-start',
              gap: '0.75rem',
              flexDirection: msg.role === 'user' ? 'row-reverse' : 'row'
            }}
          >
            <div style={{ 
              width: '32px', height: '32px', borderRadius: '50%', 
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: msg.role === 'assistant' ? 'var(--primary-light)' : 'var(--border-color)',
              color: msg.role === 'assistant' ? 'var(--primary)' : 'var(--text-muted)',
              flexShrink: 0
            }}>
              {msg.role === 'assistant' ? <Bot size={18} /> : <User size={18} />}
            </div>
            
            <div style={{ 
              background: msg.role === 'user' ? 'var(--primary)' : 'var(--card-bg)',
              color: msg.role === 'user' ? 'white' : 'var(--text-main)',
              padding: '0.75rem 1rem',
              borderRadius: '16px',
              borderTopRightRadius: msg.role === 'user' ? '4px' : '16px',
              borderTopLeftRadius: msg.role === 'assistant' ? '4px' : '16px',
              maxWidth: '80%',
              boxShadow: '0 2px 4px rgb(0 0 0 / 0.05)',
              border: msg.role === 'assistant' ? '1px solid var(--border-color)' : 'none',
              whiteSpace: 'pre-wrap',
              fontSize: '0.95rem',
              lineHeight: '1.4'
            }}>
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)' }}>
            <div className="typing-dot" style={{ animation: 'bounce 1s infinite' }}>•••</div>
            <style>{`@keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }`}</style>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form 
        onSubmit={handleSend} 
        style={{ 
          marginTop: 'auto',
          padding: '1rem',
          background: 'var(--card-bg)',
          borderRadius: '16px',
          border: '1px solid var(--border-color)',
          display: 'flex',
          gap: '0.5rem',
          width: '100%',
          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)'
        }}
      >
        <input 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question..." 
          className="form-input"
          style={{ flex: 1, borderRadius: '24px', paddingLeft: '1.5rem', border: 'none', background: 'var(--bg-color)' }}
          disabled={loading}
        />
        <button 
          type="submit" 
          disabled={!input.trim() || loading}
          style={{ 
            width: '48px', height: '48px', borderRadius: '50%',
            background: input.trim() ? 'var(--primary)' : 'var(--border-color)',
            color: 'white', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: input.trim() ? 'pointer' : 'default',
            transition: 'all 0.2s', flexShrink: 0
          }}
        >
          <Send size={20} style={{ marginLeft: '2px' }} />
        </button>
      </form>

    </div>
  );
}
