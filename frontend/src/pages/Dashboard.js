import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import * as XLSX from 'xlsx';
import API from '../utils/api';
import LanguageSelector from '../components/LanguageSelector';
import BarChart from '../components/Charts/BarChart';
import PieChart from '../components/Charts/PieChart';
import LineChart from '../components/Charts/LineChart';

const Dashboard = () => {
  const { t } = useTranslation();
  const [transactions, setTransactions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [showCalculator, setShowCalculator] = useState(false);
  const [chartType, setChartType] = useState('pie');
  const [filter, setFilter] = useState('all');
  const [selectedCurrency, setSelectedCurrency] = useState('ETB');
  const [exchangeRates, setExchangeRates] = useState({ ETB: 55, USD: 1, EUR: 0.92 });
  const [formData, setFormData] = useState({
    type: 'expense',
    amount: '',
    originalCurrency: 'ETB',
    category: 'Food',
    description: '',
    date: new Date().toISOString().split('T')[0]
  });
  const [calcIncome, setCalcIncome] = useState([]);
  const [calcExpense, setCalcExpense] = useState([]);
  const [calcCurrent, setCalcCurrent] = useState('');
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    fetchTransactions();
    fetchExchangeRates();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await API.get('/transactions');
      setTransactions(res.data);
    } catch (err) { console.log('Error:', err); }
  };

  const fetchExchangeRates = async () => {
    try {
      const res = await API.get('/exchange-rates');
      setExchangeRates(res.data);
    } catch (err) { console.log('Using default rates'); }
  };

  const convertAmount = (amount, fromCurrency) => {
    if (!amount || fromCurrency === selectedCurrency) return amount;
    const inUSD = amount / (exchangeRates[fromCurrency] || 1);
    return inUSD * (exchangeRates[selectedCurrency] || 1);
  };

  const getFiltered = () => {
    if (filter === 'all') return transactions;
    const now = new Date();
    let start;
    if (filter === 'week') start = new Date(now.setDate(now.getDate() - 7));
    if (filter === 'month') start = new Date(now.setMonth(now.getMonth() - 1));
    if (filter === 'year') start = new Date(now.setFullYear(now.getFullYear() - 1));
    return transactions.filter(t => new Date(t.date) >= start);
  };

  const filtered = getFiltered();
  const totalIncome = filtered.filter(t => t.type === 'income').reduce((s, t) => s + convertAmount(t.amount, t.originalCurrency || 'ETB'), 0);
  const totalExpense = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + convertAmount(t.amount, t.originalCurrency || 'ETB'), 0);
  const balance = totalIncome - totalExpense;

  const categoryData = () => {
    const map = {};
    filtered.filter(t => t.type === 'expense').forEach(t => {
      const converted = convertAmount(t.amount, t.originalCurrency || 'ETB');
      map[t.category] = (map[t.category] || 0) + converted;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  };

  const trendData = () => {
    const map = {};
    filtered.forEach(t => {
      const date = new Date(t.date).toISOString().split('T')[0];
      if (!map[date]) map[date] = { date, income: 0, expense: 0 };
      const converted = convertAmount(t.amount, t.originalCurrency || 'ETB');
      if (t.type === 'income') map[date].income += converted;
      else map[date].expense += converted;
    });
    return Object.values(map).sort((a, b) => new Date(a.date) - new Date(b.date));
  };

  const addTransaction = async (e) => {
    e.preventDefault();
    try {
      await API.post('/transactions', { ...formData, amount: parseFloat(formData.amount) });
      setShowForm(false);
      setFormData({ type: 'expense', amount: '', originalCurrency: 'ETB', category: 'Food', description: '', date: new Date().toISOString().split('T')[0] });
      fetchTransactions();
    } catch (err) { alert('Failed to add'); }
  };

  const deleteTransaction = async (id) => {
    if (window.confirm(t('delete') + '?')) {
      await API.delete(`/transactions/${id}`);
      fetchTransactions();
    }
  };

  const exportToExcel = () => {
  const data = filtered.map(t => ({
    Date: new Date(t.date).toLocaleDateString(),
    Type: t.type,
    Category: t.category,
    Description: t.description || '',
    'Original Amount': `${t.amount} ${t.originalCurrency || 'ETB'}`,
    [`Amount in ${selectedCurrency}`]: convertAmount(t.amount, t.originalCurrency || 'ETB').toFixed(2)
  }));
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Transactions');
  XLSX.writeFile(wb, `transactions_${new Date().toISOString().split('T')[0]}.xlsx`);
};
  // Calculator functions
  const addCalcItem = () => {
    if (calcCurrent) {
      if (calcCurrent.startsWith('+')) setCalcIncome([...calcIncome, parseFloat(calcCurrent.substring(1))]);
      else if (calcCurrent.startsWith('-')) setCalcExpense([...calcExpense, parseFloat(calcCurrent.substring(1))]);
      setCalcCurrent('');
    }
  };
  const removeCalcIncome = (i) => setCalcIncome(calcIncome.filter((_, idx) => idx !== i));
  const removeCalcExpense = (i) => setCalcExpense(calcExpense.filter((_, idx) => idx !== i));
  const clearCalculator = () => { setCalcIncome([]); setCalcExpense([]); };
  const calcTotalIncome = calcIncome.reduce((s, v) => s + v, 0);
  const calcTotalExpense = calcExpense.reduce((s, v) => s + v, 0);
  const calcBalance = calcTotalIncome - calcTotalExpense;

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const currencySymbols = { ETB: 'Br', USD: '$', EUR: '€' };
  const cat = categoryData();
  const trend = trendData();

  return (
    <div>
      {/* Header */}
      <div style={styles.header}>
        <h1>💰 {t('appName')}</h1>
        <div style={styles.headerRight}>
          <LanguageSelector />
          <select value={selectedCurrency} onChange={(e) => setSelectedCurrency(e.target.value)} style={styles.currencySelect}>
            <option value="ETB">🇪🇹 ETB</option><option value="USD">🇺🇸 USD</option><option value="EUR">🇪🇺 EUR</option>
          </select>
          <button onClick={() => setShowCalculator(true)} style={styles.btnCalc}>🧮 {t('calculator')}</button>
          <button onClick={exportToExcel} style={styles.btnExport}>📊 {t('exportExcel')}</button>
          <button onClick={() => setShowForm(!showForm)} style={styles.btnAdd}>{showForm ? '✖ ' + t('cancel') : '+ ' + t('addTransaction')}</button>
          <button onClick={logout} style={styles.btnLogout}>🚪 {t('logout')}</button>
        </div>
      </div>

      <div style={styles.container}>
        {/* Welcome & Filter */}
        <div style={styles.welcome}>
          <span>👋 {t('welcome')}, {user.name}</span>
          <div><label>📅 {t('transactions')}: </label>
            <select value={filter} onChange={(e) => setFilter(e.target.value)} style={styles.filter}>
              <option value="all">All</option><option value="week">Week</option><option value="month">Month</option><option value="year">Year</option>
            </select>
          </div>
        </div>

        {/* Summary Cards */}
        <div style={styles.cards}>
          <div style={styles.card}><h3>💰 {t('balance')}</h3><p style={{ fontSize: 28, color: balance >= 0 ? '#10b981' : '#ef4444' }}>{currencySymbols[selectedCurrency]} {balance.toFixed(2)}</p></div>
          <div style={styles.card}><h3>📈 {t('income')}</h3><p style={{ fontSize: 28, color: '#10b981' }}>+{currencySymbols[selectedCurrency]} {totalIncome.toFixed(2)}</p></div>
          <div style={styles.card}><h3>📉 {t('expenses')}</h3><p style={{ fontSize: 28, color: '#ef4444' }}>-{currencySymbols[selectedCurrency]} {totalExpense.toFixed(2)}</p></div>
        </div>

        {/* Charts Section */}
        <div style={styles.chartSection}>
          <div style={styles.chartHeader}><h2>📊 {t('charts')}</h2>
            <div><button onClick={() => setChartType('pie')} style={{ ...styles.chartBtn, background: chartType === 'pie' ? '#4f46e5' : '#e5e7eb', color: chartType === 'pie' ? 'white' : 'black' }}>🥧 {t('pieChart')}</button>
            <button onClick={() => setChartType('bar')} style={{ ...styles.chartBtn, background: chartType === 'bar' ? '#4f46e5' : '#e5e7eb', color: chartType === 'bar' ? 'white' : 'black' }}>📊 {t('barChart')}</button>
            <button onClick={() => setChartType('line')} style={{ ...styles.chartBtn, background: chartType === 'line' ? '#4f46e5' : '#e5e7eb', color: chartType === 'line' ? 'white' : 'black' }}>📈 {t('lineChart')}</button></div>
          </div>
          <div style={styles.chartCard}>
            {cat.length > 0 ? (
              chartType === 'pie' ? <PieChart data={cat} title={t('spendingByCategory')} currency={currencySymbols[selectedCurrency]} />
              : chartType === 'bar' ? <BarChart data={cat} title={t('spendingByCategory')} currency={currencySymbols[selectedCurrency]} />
              : <LineChart data={trend} title={t('incomeVsExpense')} currency={currencySymbols[selectedCurrency]} />
            ) : <p style={{ textAlign: 'center', padding: 40 }}>{t('noTransactions')}</p>}
          </div>
        </div>

        {/* Add Transaction Form */}
        {showForm && (
          <form onSubmit={addTransaction} style={styles.form}>
            <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} style={styles.input}>
              <option value="expense">💸 {t('expenseType')}</option><option value="income">💰 {t('incomeType')}</option>
            </select>
            <select value={formData.originalCurrency} onChange={(e) => setFormData({ ...formData, originalCurrency: e.target.value })} style={styles.input}>
              <option value="ETB">🇪🇹 ETB</option><option value="USD">🇺🇸 USD</option><option value="EUR">🇪🇺 EUR</option>
            </select>
            <input type="number" placeholder={t('amount')} value={formData.amount} onChange={(e) => setFormData({ ...formData, amount: e.target.value })} style={styles.input} required />
            <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} style={styles.input}>
              <option>🍕 Food</option><option>🚗 Transport</option><option>🛍️ Shopping</option><option>💡 Bills</option><option>💰 Salary</option><option>📦 Other</option>
            </select>
            <input type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} style={styles.input} />
            <input type="text" placeholder={t('description')} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} style={{ ...styles.input, flex: 1 }} />
            <button type="submit" style={styles.btnSave}>💾 {t('save')}</button>
          </form>
        )}

        {/* Transactions Table */}
        <div style={styles.tableBox}>
          <h2>📋 {t('transactions')} ({filtered.length})</h2>
          <table style={styles.table}>
            <thead>
              <tr><th>{t('date')}</th><th>{t('category')}</th><th>{t('description')}</th><th>Original</th><th>{t('amount')}</th><th></th></tr>
            </thead>
            <tbody>
              {filtered.map(tx => (
                <tr key={tx._id}>
                  <td>{new Date(tx.date).toLocaleDateString()}</td>
                  <td>{tx.category}</td>
                  <td>{tx.description || '-'}</td>
                  <td style={{ fontSize: 12, color: '#6b7280' }}>{tx.originalCurrency || 'ETB'} {tx.amount}</td>
                  <td style={{ color: tx.type === 'income' ? '#10b981' : '#ef4444', fontWeight: 'bold' }}>
                    {tx.type === 'income' ? '+' : '-'}{currencySymbols[selectedCurrency]} {convertAmount(tx.amount, tx.originalCurrency || 'ETB').toFixed(2)}
                  </td>
                  <td><button onClick={() => deleteTransaction(tx._id)} style={styles.deleteBtn}>🗑️ {t('delete')}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <p style={{ textAlign: 'center', padding: 40 }}>{t('noTransactions')} 🚀</p>}
        </div>
      </div>

      {/* Calculator Modal */}
      {showCalculator && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}><h2>🧮 {t('calculator')}</h2><button onClick={() => setShowCalculator(false)} style={styles.closeBtn}>✖</button></div>
            <div style={{ display: 'flex', gap: 20 }}>
              <div style={{ flex: 1 }}>
                <h3 style={{ color: '#10b981' }}>💰 {t('income')}</h3>
                {calcIncome.map((v, i) => <div key={i}>+${v} <button onClick={() => removeCalcIncome(i)} style={styles.calcRemove}>✖</button></div>)}
                <input type="number" placeholder="+ Amount" value={calcCurrent.startsWith('+') ? calcCurrent.substring(1) : ''} onChange={(e) => setCalcCurrent('+' + e.target.value)} style={styles.calcInput} />
                <button onClick={addCalcItem} style={styles.calcAdd}>Add Income</button>
                <div>Total: ${calcTotalIncome}</div>
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ color: '#ef4444' }}>📉 {t('expenses')}</h3>
                {calcExpense.map((v, i) => <div key={i}>-${v} <button onClick={() => removeCalcExpense(i)} style={styles.calcRemove}>✖</button></div>)}
                <input type="number" placeholder="- Amount" value={calcCurrent.startsWith('-') ? calcCurrent.substring(1) : ''} onChange={(e) => setCalcCurrent('-' + e.target.value)} style={styles.calcInput} />
                <button onClick={addCalcItem} style={styles.calcAdd}>Add Expense</button>
                <div>Total: ${calcTotalExpense}</div>
              </div>
            </div>
            <div style={styles.calcBalance}><h3>Balance: <span style={{ color: calcBalance >= 0 ? '#10b981' : '#ef4444' }}>${calcBalance}</span></h3></div>
            <button onClick={clearCalculator} style={styles.clearBtn}>Clear All</button>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  header: { background: '#4f46e5', color: 'white', padding: '15px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 },
  headerRight: { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' },
  currencySelect: { padding: '8px 12px', borderRadius: '8px', border: 'none', cursor: 'pointer' },
  btnAdd: { background: 'white', color: '#4f46e5', padding: '8px 16px', border: 'none', borderRadius: '8px', cursor: 'pointer' },
  btnLogout: { background: '#ef4444', color: 'white', padding: '8px 16px', border: 'none', borderRadius: '8px', cursor: 'pointer' },
  btnExport: { background: '#f59e0b', color: 'white', padding: '8px 16px', border: 'none', borderRadius: '8px', cursor: 'pointer' },
  btnCalc: { background: '#10b981', color: 'white', padding: '8px 16px', border: 'none', borderRadius: '8px', cursor: 'pointer' },
  container: { maxWidth: 1200, margin: '30px auto', padding: '0 20px' },
  welcome: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, padding: '15px 20px', background: 'white', borderRadius: 12, flexWrap: 'wrap', gap: 10 },
  filter: { padding: '8px 12px', borderRadius: 8, border: '1px solid #ddd' },
  cards: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginBottom: 30 },
  card: { background: 'white', padding: '20px', borderRadius: 12, textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' },
  chartSection: { marginBottom: 30 },
  chartHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, flexWrap: 'wrap', gap: 10 },
  chartBtn: { padding: '8px 16px', border: 'none', borderRadius: 8, cursor: 'pointer', marginLeft: 5 },
  chartCard: { background: 'white', padding: 20, borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' },
  form: { background: 'white', padding: 20, borderRadius: 12, marginBottom: 30, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' },
  input: { padding: 10, border: '1px solid #ddd', borderRadius: 8, minWidth: 100 },
  btnSave: { background: '#10b981', color: 'white', padding: '10px 20px', border: 'none', borderRadius: 8, cursor: 'pointer' },
  tableBox: { background: 'white', borderRadius: 12, padding: 20, overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse' },
  deleteBtn: { background: '#ef4444', color: 'white', padding: '5px 10px', border: 'none', borderRadius: 5, cursor: 'pointer' },
  modal: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modalContent: { background: 'white', padding: 30, borderRadius: 20, width: 600, maxWidth: '90%', maxHeight: '80vh', overflow: 'auto' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  closeBtn: { background: 'none', border: 'none', fontSize: 24, cursor: 'pointer' },
  calcInput: { width: '100%', padding: 8, margin: '10px 0', border: '1px solid #ddd', borderRadius: 5 },
  calcAdd: { width: '100%', padding: 8, background: '#4f46e5', color: 'white', border: 'none', borderRadius: 5, cursor: 'pointer' },
  calcRemove: { background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', marginLeft: 10 },
  calcBalance: { marginTop: 20, padding: 15, background: '#f3f4f6', borderRadius: 12, textAlign: 'center' },
  clearBtn: { marginTop: 20, width: '100%', padding: 12, background: '#ef4444', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer' }
};

export default Dashboard;