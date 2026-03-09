import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Home, PlusCircle, History as HistoryIcon, MessageSquare } from 'lucide-react';

import Dashboard from './pages/Dashboard';
import AddExpense from './pages/AddExpense';
import History from './pages/History';
import AiAssistant from './pages/AiAssistant';

const Navigation = () => {
  const location = useLocation();
  
  return (
    <nav className="bottom-nav">
      <Link to="/" className={`nav-item ${location.pathname === '/' ? 'active' : ''}`}>
        <Home size={24} />
        <span>Dashboard</span>
      </Link>
      <Link to="/add" className={`nav-item ${location.pathname === '/add' ? 'active' : ''}`}>
        <PlusCircle size={24} />
        <span>Add</span>
      </Link>
      <Link to="/history" className={`nav-item ${location.pathname === '/history' ? 'active' : ''}`}>
        <HistoryIcon size={24} />
        <span>History</span>
      </Link>
      <Link to="/ai" className={`nav-item ${location.pathname === '/ai' ? 'active' : ''}`}>
        <MessageSquare size={24} />
        <span>AI Agent</span>
      </Link>
    </nav>
  );
};

const Header = () => {
  const location = useLocation();
  
  const getTitle = () => {
    switch(location.pathname) {
      case '/': return 'Dashboard';
      case '/add': return 'Add Expense';
      case '/history': return 'Expense History';
      case '/ai': return 'AI Assistant';
      default: return 'PG Tracker';
    }
  }

  return (
    <header className="app-header">
      <div className="app-title">{getTitle()}</div>
    </header>
  );
};

function App() {
  return (
    <BrowserRouter>
      <div className="app-container">
        <Navigation />
        <main className="main-content">
          <Header />
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/add" element={<AddExpense />} />
            <Route path="/history" element={<History />} />
            <Route path="/ai" element={<AiAssistant />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
