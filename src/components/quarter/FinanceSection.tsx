'use client';

import { useState, useEffect } from 'react';
import { CreditCard, SavingsGoal } from '@/types';

export default function FinanceSection() {
  const [cards, setCards] = useState<CreditCard[]>([]);
  const [savings, setSavings] = useState<SavingsGoal[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingCard, setEditingCard] = useState<string | null>(null);
  const [editingBalance, setEditingBalance] = useState('');
  const [editingSaving, setEditingSaving] = useState<string | null>(null);
  const [editingAmount, setEditingAmount] = useState('');
  const [showAddCard, setShowAddCard] = useState(false);
  const [showAddSaving, setShowAddSaving] = useState(false);
  const [newCard, setNewCard] = useState({ name: '', balance: '', originalBalance: '', creditLimit: '', color: '#ffb830' });
  const [newSaving, setNewSaving] = useState({ name: '', currentAmount: '', goalAmount: '', color: '#88ff88' });

  useEffect(() => {
    fetch('/api/finance')
      .then(r => r.json())
      .then(data => {
        setCards(data.creditCards || []);
        setSavings(data.savingsGoals || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function updateCardBalance(id: string, balance: string) {
    const res = await fetch('/api/finance', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'card', id, balance }),
    });
    const updated = await res.json();
    setCards(prev => prev.map(c => c.id === id ? updated : c));
    setEditingCard(null);
  }

  async function updateSavingAmount(id: string, currentAmount: string) {
    const res = await fetch('/api/finance', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'savings', id, currentAmount }),
    });
    const updated = await res.json();
    setSavings(prev => prev.map(s => s.id === id ? updated : s));
    setEditingSaving(null);
  }

  async function deleteCard(id: string) {
    await fetch(`/api/finance?type=card&id=${id}`, { method: 'DELETE' });
    setCards(prev => prev.filter(c => c.id !== id));
  }

  async function deleteSaving(id: string) {
    await fetch(`/api/finance?type=savings&id=${id}`, { method: 'DELETE' });
    setSavings(prev => prev.filter(s => s.id !== id));
  }

  async function addCard() {
    const res = await fetch('/api/finance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'card', ...newCard, sortOrder: cards.length }),
    });
    const card = await res.json();
    setCards(prev => [...prev, card]);
    setNewCard({ name: '', balance: '', originalBalance: '', creditLimit: '', color: '#ffb830' });
    setShowAddCard(false);
  }

  async function addSaving() {
    const res = await fetch('/api/finance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'savings', ...newSaving }),
    });
    const saving = await res.json();
    setSavings(prev => [...prev, saving]);
    setNewSaving({ name: '', currentAmount: '', goalAmount: '', color: '#88ff88' });
    setShowAddSaving(false);
  }

  const totalDebt = cards.reduce((s, c) => s + parseFloat(c.balance || '0'), 0);

  const cardStyle = { background: 'rgb(12,6,1)', border: '1px solid rgba(255,152,32,0.25)', padding: '12px', marginBottom: '8px' };
  const inputStyle = { padding: '4px 8px', fontSize: '12px', width: '100%', marginBottom: '4px' };
  const btnStyle = { background: 'rgba(255,184,48,0.08)', border: '1px solid rgba(255,152,32,0.25)', color: '#ffb830', padding: '4px 12px', fontSize: '11px', letterSpacing: '1px', cursor: 'pointer' };

  if (loading) return <div style={{ color: 'rgba(255,184,48,0.4)', letterSpacing: '2px' }}>// LOADING...</div>;

  return (
    <div>
      <div style={{ letterSpacing: '3px', fontSize: '11px', color: 'rgba(255,184,48,0.6)', marginBottom: '16px' }}>// FINANCE</div>

      {/* Credit Cards */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ fontSize: '10px', letterSpacing: '2px', color: 'rgba(255,184,48,0.4)', marginBottom: '10px' }}>CREDIT CARDS</div>
        {cards.map(card => {
          const balance = parseFloat(card.balance || '0');
          const limit = parseFloat(card.creditLimit || '0');
          const original = parseFloat(card.originalBalance || '0');
          const usagePct = limit > 0 ? Math.min((balance / limit) * 100, 100) : 0;
          const paidPct = original > 0 ? Math.max(((original - balance) / original) * 100, 0) : 0;
          return (
            <div key={card.id} style={cardStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '12px', color: card.color || '#ffb830', letterSpacing: '1px' }}>{card.name}</span>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  {editingCard === card.id ? (
                    <>
                      <input
                        value={editingBalance}
                        onChange={e => setEditingBalance(e.target.value)}
                        style={{ width: '100px', padding: '2px 6px', fontSize: '13px' }}
                        onKeyDown={e => e.key === 'Enter' && updateCardBalance(card.id, editingBalance)}
                        autoFocus
                      />
                      <button onClick={() => updateCardBalance(card.id, editingBalance)} style={{ ...btnStyle, padding: '2px 8px', fontSize: '10px' }}>SAVE</button>
                      <button onClick={() => setEditingCard(null)} style={{ background: 'none', border: 'none', color: 'rgba(255,184,48,0.4)', fontSize: '12px' }}>×</button>
                    </>
                  ) : (
                    <>
                      <span
                        onClick={() => { setEditingCard(card.id); setEditingBalance(card.balance); }}
                        style={{ fontSize: '14px', color: '#ffb830', cursor: 'pointer', borderBottom: '1px dashed rgba(255,152,32,0.3)' }}
                      >
                        ${balance.toFixed(2)}
                      </span>
                      <button onClick={() => deleteCard(card.id)} style={{ background: 'none', border: 'none', color: 'rgba(255,100,68,0.4)', fontSize: '12px', cursor: 'pointer' }}>×</button>
                    </>
                  )}
                </div>
              </div>
              {limit > 0 && (
                <div>
                  <div style={{ fontSize: '9px', color: 'rgba(255,184,48,0.3)', marginBottom: '3px' }}>{usagePct.toFixed(0)}% of ${limit.toFixed(0)} limit</div>
                  <div style={{ height: '3px', background: 'rgba(255,152,32,0.15)' }}>
                    <div style={{ height: '100%', width: `${usagePct}%`, background: usagePct > 70 ? '#ff6644' : card.color || '#ffb830', transition: 'width 0.3s' }} />
                  </div>
                </div>
              )}
              {original > 0 && (
                <div style={{ marginTop: '4px' }}>
                  <div style={{ fontSize: '9px', color: 'rgba(255,184,48,0.3)', marginBottom: '3px' }}>{paidPct.toFixed(0)}% paid off (from ${original.toFixed(0)})</div>
                  <div style={{ height: '2px', background: 'rgba(255,152,32,0.1)' }}>
                    <div style={{ height: '100%', width: `${paidPct}%`, background: '#88ff88', transition: 'width 0.3s' }} />
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {showAddCard ? (
          <div style={cardStyle}>
            <input style={inputStyle} placeholder="Card name" value={newCard.name} onChange={e => setNewCard(f => ({ ...f, name: e.target.value }))} />
            <input style={inputStyle} placeholder="Current balance" type="number" value={newCard.balance} onChange={e => setNewCard(f => ({ ...f, balance: e.target.value }))} />
            <input style={inputStyle} placeholder="Original balance" type="number" value={newCard.originalBalance} onChange={e => setNewCard(f => ({ ...f, originalBalance: e.target.value }))} />
            <input style={inputStyle} placeholder="Credit limit" type="number" value={newCard.creditLimit} onChange={e => setNewCard(f => ({ ...f, creditLimit: e.target.value }))} />
            <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
              <button onClick={addCard} style={btnStyle}>ADD</button>
              <button onClick={() => setShowAddCard(false)} style={{ ...btnStyle, color: 'rgba(255,184,48,0.4)' }}>CANCEL</button>
            </div>
          </div>
        ) : (
          <button onClick={() => setShowAddCard(true)} style={{ ...btnStyle, width: '100%', fontSize: '11px', letterSpacing: '2px' }}>+ ADD CARD</button>
        )}

        <div style={{ marginTop: '12px', padding: '8px', border: '1px solid rgba(255,100,68,0.2)', background: 'rgba(255,100,68,0.05)' }}>
          <span style={{ fontSize: '10px', color: 'rgba(255,184,48,0.5)', letterSpacing: '2px' }}>TOTAL DEBT: </span>
          <span style={{ fontSize: '16px', color: '#ff6644', letterSpacing: '2px' }}>${totalDebt.toFixed(2)}</span>
        </div>
      </div>

      {/* Savings Goals */}
      <div>
        <div style={{ fontSize: '10px', letterSpacing: '2px', color: 'rgba(255,184,48,0.4)', marginBottom: '10px' }}>SAVINGS GOALS</div>
        {savings.map(goal => {
          const current = parseFloat(goal.currentAmount || '0');
          const target = parseFloat(goal.goalAmount || '0');
          const pct = target > 0 ? Math.min((current / target) * 100, 100) : 0;
          return (
            <div key={goal.id} style={cardStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '12px', color: goal.color || '#88ff88', letterSpacing: '1px' }}>{goal.name}</span>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  {editingSaving === goal.id ? (
                    <>
                      <input
                        value={editingAmount}
                        onChange={e => setEditingAmount(e.target.value)}
                        style={{ width: '100px', padding: '2px 6px', fontSize: '13px' }}
                        onKeyDown={e => e.key === 'Enter' && updateSavingAmount(goal.id, editingAmount)}
                        autoFocus
                      />
                      <button onClick={() => updateSavingAmount(goal.id, editingAmount)} style={{ ...btnStyle, padding: '2px 8px', fontSize: '10px' }}>SAVE</button>
                      <button onClick={() => setEditingSaving(null)} style={{ background: 'none', border: 'none', color: 'rgba(255,184,48,0.4)', fontSize: '12px' }}>×</button>
                    </>
                  ) : (
                    <>
                      <span
                        onClick={() => { setEditingSaving(goal.id); setEditingAmount(goal.currentAmount); }}
                        style={{ fontSize: '14px', color: goal.color || '#88ff88', cursor: 'pointer', borderBottom: '1px dashed rgba(255,152,32,0.3)' }}
                      >
                        ${current.toFixed(2)}
                      </span>
                      <span style={{ fontSize: '11px', color: 'rgba(255,184,48,0.4)' }}>/ ${parseFloat(goal.goalAmount || '0').toFixed(0)}</span>
                      <button onClick={() => deleteSaving(goal.id)} style={{ background: 'none', border: 'none', color: 'rgba(255,100,68,0.4)', fontSize: '12px', cursor: 'pointer' }}>×</button>
                    </>
                  )}
                </div>
              </div>
              <div style={{ fontSize: '9px', color: 'rgba(255,184,48,0.3)', marginBottom: '3px' }}>{pct.toFixed(0)}% saved</div>
              <div style={{ height: '3px', background: 'rgba(255,152,32,0.15)' }}>
                <div style={{ height: '100%', width: `${pct}%`, background: goal.color || '#88ff88', transition: 'width 0.3s' }} />
              </div>
            </div>
          );
        })}

        {showAddSaving ? (
          <div style={cardStyle}>
            <input style={inputStyle} placeholder="Goal name" value={newSaving.name} onChange={e => setNewSaving(f => ({ ...f, name: e.target.value }))} />
            <input style={inputStyle} placeholder="Current amount" type="number" value={newSaving.currentAmount} onChange={e => setNewSaving(f => ({ ...f, currentAmount: e.target.value }))} />
            <input style={inputStyle} placeholder="Target amount" type="number" value={newSaving.goalAmount} onChange={e => setNewSaving(f => ({ ...f, goalAmount: e.target.value }))} />
            <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
              <button onClick={addSaving} style={btnStyle}>ADD</button>
              <button onClick={() => setShowAddSaving(false)} style={{ ...btnStyle, color: 'rgba(255,184,48,0.4)' }}>CANCEL</button>
            </div>
          </div>
        ) : (
          <button onClick={() => setShowAddSaving(true)} style={{ ...btnStyle, width: '100%', fontSize: '11px', letterSpacing: '2px' }}>+ ADD SAVINGS GOAL</button>
        )}
      </div>
    </div>
  );
}
