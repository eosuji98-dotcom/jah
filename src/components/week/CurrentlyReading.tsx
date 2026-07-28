'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Book } from '@/types';
import { getQuarterKey } from '@/lib/utils';

interface OLResult {
  key: string;
  title: string;
  author_name?: string[];
  cover_i?: number;
}

export default function CurrentlyReading() {
  const quarterKey = getQuarterKey(new Date());
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<OLResult[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  useEffect(() => {
    fetch(`/api/books?quarter=${quarterKey}`)
      .then(r => r.json())
      .then(data => { setBooks(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [quarterKey]);

  const currentBook = books.find(b => b.status === 'reading');

  async function searchBooks() {
    if (!searchQuery.trim()) return;
    setSearchLoading(true);
    try {
      const res = await fetch(`https://openlibrary.org/search.json?title=${encodeURIComponent(searchQuery)}&limit=8`);
      const data = await res.json();
      setSearchResults(data.docs || []);
    } catch {}
    setSearchLoading(false);
  }

  async function addBook(result: OLResult) {
    const coverUrl = result.cover_i ? `https://covers.openlibrary.org/b/id/${result.cover_i}-M.jpg` : '';
    const res = await fetch('/api/books', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        olKey: result.key,
        title: result.title,
        author: result.author_name?.[0] || '',
        coverUrl,
        quarterKey,
      }),
    });
    const book = await res.json();
    setBooks(prev => [...prev, book]);
    setShowSearch(false);
    setSearchQuery('');
    setSearchResults([]);
  }

  async function markFinished(id: string) {
    await fetch('/api/books', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: 'finished' }),
    });
    setBooks(prev => prev.map(b => b.id === id ? { ...b, status: 'finished' } : b));
  }

  return (
    <div className="scanline" style={{ background: '#dce4e9', border: '1px solid rgba(26,38,53,0.15)', padding: '16px' }}>
      <div style={{ letterSpacing: '3px', fontSize: '11px', color: 'rgba(26,38,53,0.5)', marginBottom: '12px' }}>// CURRENTLY READING</div>

      {loading ? (
        <div style={{ color: 'rgba(26,38,53,0.35)', fontSize: '12px', letterSpacing: '2px' }}>// LOADING...</div>
      ) : currentBook ? (
        <div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', marginBottom: '12px' }}>
            {currentBook.coverUrl ? (
              <Image
                src={currentBook.coverUrl}
                alt={currentBook.title}
                width={60}
                height={90}
                style={{ objectFit: 'cover', border: '1px solid rgba(26,38,53,0.15)' }}
              />
            ) : (
              <div style={{ width: '60px', height: '90px', background: 'rgba(26,38,53,0.06)', border: '1px solid rgba(26,38,53,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>📚</div>
            )}
            <div>
              <div style={{ fontSize: '13px', color: '#1a2635', marginBottom: '4px', letterSpacing: '1px' }}>{currentBook.title}</div>
              <div style={{ fontSize: '11px', color: 'rgba(26,38,53,0.45)', marginBottom: '8px' }}>{currentBook.author}</div>
              <button
                onClick={() => markFinished(currentBook.id)}
                style={{ background: 'rgba(21,128,61,0.1)', border: '1px solid rgba(21,128,61,0.3)', color: '#15803d', padding: '4px 10px', fontSize: '10px', letterSpacing: '1px' }}
              >
                FINISHED
              </button>
            </div>
          </div>
          <button
            onClick={() => setShowSearch(!showSearch)}
            style={{ background: 'transparent', border: '1px solid rgba(26,38,53,0.2)', color: 'rgba(26,38,53,0.45)', padding: '4px 10px', fontSize: '10px', letterSpacing: '1px', width: '100%' }}
          >
            CHANGE BOOK
          </button>
        </div>
      ) : (
        <div>
          <div style={{ color: 'rgba(26,38,53,0.3)', fontSize: '12px', marginBottom: '12px', letterSpacing: '1px' }}>// no book set</div>
          <button
            onClick={() => setShowSearch(true)}
            style={{ background: 'rgba(29,78,216,0.08)', border: '1px solid rgba(26,38,53,0.2)', color: '#1a2635', padding: '6px 14px', fontSize: '11px', letterSpacing: '1px' }}
          >
            + ADD BOOK
          </button>
        </div>
      )}

      {showSearch && (
        <div style={{ marginTop: '12px' }}>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && searchBooks()}
              placeholder="search by title..."
              style={{ flex: 1, padding: '6px 8px', fontSize: '12px' }}
            />
            <button
              onClick={searchBooks}
              style={{ background: 'rgba(29,78,216,0.1)', border: '1px solid rgba(26,38,53,0.2)', color: '#1a2635', padding: '6px 12px', fontSize: '11px' }}
            >
              SEARCH
            </button>
            <button
              onClick={() => { setShowSearch(false); setSearchResults([]); }}
              style={{ background: 'transparent', border: '1px solid rgba(26,38,53,0.2)', color: 'rgba(26,38,53,0.45)', padding: '6px 8px', fontSize: '11px' }}
            >
              ×
            </button>
          </div>
          {searchLoading && <div style={{ color: 'rgba(26,38,53,0.4)', fontSize: '11px' }}>searching...</div>}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '200px', overflowY: 'auto' }}>
            {searchResults.map(r => (
              <div
                key={r.key}
                onClick={() => addBook(r)}
                style={{ display: 'flex', gap: '8px', padding: '6px', cursor: 'pointer', border: '1px solid rgba(26,38,53,0.12)', alignItems: 'center' }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'rgba(26,38,53,0.35)')}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'rgba(26,38,53,0.12)')}
              >
                {r.cover_i ? (
                  <Image
                    src={`https://covers.openlibrary.org/b/id/${r.cover_i}-S.jpg`}
                    alt={r.title}
                    width={30}
                    height={44}
                    style={{ objectFit: 'cover' }}
                  />
                ) : (
                  <div style={{ width: '30px', height: '44px', background: 'rgba(26,38,53,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px' }}>📚</div>
                )}
                <div>
                  <div style={{ fontSize: '12px', color: '#1a2635' }}>{r.title}</div>
                  <div style={{ fontSize: '10px', color: 'rgba(26,38,53,0.45)' }}>{r.author_name?.[0] || 'Unknown'}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
