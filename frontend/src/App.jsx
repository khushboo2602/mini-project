import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';

const API_URL = 'http://localhost:5000/api';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];

function App() {
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Form state
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [transRes, sumRes] = await Promise.all([
        axios.get(`${API_URL}/transactions`),
        axios.get(`${API_URL}/summary`)
      ]);
      setTransactions(transRes.data);
      setSummary(sumRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || !description || !date) return;
    
    setIsSubmitting(true);
    try {
      await axios.post(`${API_URL}/transactions`, {
        amount: parseFloat(amount),
        description,
        transaction_date: date
      });
      // Reset form
      setAmount('');
      setDescription('');
      setDate(new Date().toISOString().split('T')[0]);
      // Refresh data
      await fetchData();
    } catch (error) {
      console.error("Error adding transaction:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/transactions/${id}`);
      await fetchData();
    } catch (error) {
      console.error("Error deleting transaction", error);
    }
  };

  // Prepare chart data
  const chartData = summary?.spending_by_category?.map(item => ({
    name: item.category,
    value: parseFloat(item.total)
  })) || [];

  return (
    <div className="app-container">
      <header className="header">
        <h1>AI Smart Expense Tracker</h1>
        <p>Intelligent financial tracking with predictive insights</p>
      </header>

      {loading && !transactions.length ? (
        <div className="loader"></div>
      ) : (
        <div className="grid">
          {/* LEFT COLUMN: Add form & Prediction */}
          <div className="left-panel">
            <div className="glass-panel" style={{ marginBottom: '24px' }}>
              <h3>Add New Expense</h3>
              <form onSubmit={handleSubmit}>
                <div>
                  <label className="input-label">Amount ($)</label>
                  <input 
                    type="number" 
                    step="0.01" 
                    className="input-field" 
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    placeholder="e.g. 15.50"
                    required 
                  />
                </div>
                <div>
                  <label className="input-label">Description</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="e.g. Groceries at Walmart"
                    required 
                  />
                </div>
                <div>
                  <label className="input-label">Date</label>
                  <input 
                    type="date" 
                    className="input-field" 
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    required 
                  />
                </div>
                <button type="submit" className="btn" style={{ width: '100%' }} disabled={isSubmitting}>
                  {isSubmitting ? 'Processing AI...' : 'Add Expense'}
                </button>
              </form>
            </div>

            {summary?.prediction && (
              <div className="glass-panel" style={{ background: 'linear-gradient(145deg, rgba(30, 41, 59, 0.8), rgba(15, 23, 42, 0.9))', borderColor: 'rgba(167, 139, 250, 0.3)' }}>
                <h3 style={{ color: '#a78bfa', marginTop: 0 }}>AI Insight</h3>
                <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                  Based on your spending patterns, your predicted total expenditure for next month is:
                </p>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f8fafc', marginTop: '10px' }}>
                  ${summary.prediction.predicted_next_month_total}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Chart & Transaction List */}
          <div className="right-panel">
            <div className="glass-panel" style={{ marginBottom: '24px', minHeight: '300px' }}>
              <h3 style={{ marginTop: 0 }}>Spending Overview</h3>
              {chartData.length > 0 ? (
                <div style={{ height: 250 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <RechartsTooltip 
                        contentStyle={{ background: 'rgba(30, 41, 59, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                        itemStyle={{ color: '#fff' }}
                      />
                      <Legend verticalAlign="bottom" height={36}/>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '80px' }}>No expenses for this month yet.</p>
              )}
            </div>

            <div className="glass-panel">
              <h3 style={{ marginTop: 0 }}>Recent Transactions</h3>
              {transactions.length > 0 ? (
                <ul className="transaction-list">
                  {transactions.map(t => (
                    <li key={t.id} className="transaction-item">
                      <div className="t-details">
                        <h4>{t.description}</h4>
                        <p>{new Date(t.transaction_date).toLocaleDateString()}</p>
                        <span className="badge">AI: {t.category || t.assigned_category}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <div className="t-amount">-${parseFloat(t.amount).toFixed(2)}</div>
                        <button onClick={() => handleDelete(t.id)} className="btn btn-danger" style={{ padding: '6px 10px', fontSize: '0.8rem' }}>x</button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No transactions recorded.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
