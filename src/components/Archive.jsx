import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowUpRight, Bookmark, Check, ImagePlus, Search } from 'lucide-react';
import { useArchive } from '../hooks/useArchive.js';
import { readJSON, writeJSON } from '../lib/storage.js';
import { readImageFile } from '../lib/imageTools.js';
import ArchiveDetail from './ArchiveDetail.jsx';

const SAVED_KEY = 'rrs-board-saved';
const REFS_KEY = 'rrs-board-references';
const ALL = 'All';

export default function Archive({ onEnquire }) {
  const archive = useArchive();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(ALL);
  const [boardOnly, setBoardOnly] = useState(false);
  const [saved, setSaved] = useState(() => readJSON(SAVED_KEY, []));
  const [references, setReferences] = useState(() => readJSON(REFS_KEY, []));
  const [selected, setSelected] = useState(null);
  const [notice, setNotice] = useState('');
  const triggerRef = useRef(null);

  const categories = useMemo(() => {
    const found = new Set(archive.items.map((item) => item.category));
    return [ALL, ...Array.from(found).sort()];
  }, [archive.items]);

  const everything = useMemo(() => {
    const refs = references.map((ref) => ({ ...ref, category: 'Your reference', isReference: true }));
    return [...archive.items, ...refs];
  }, [archive.items, references]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return everything.filter((item) => {
      if (boardOnly && !saved.includes(item.id)) return false;
      if (!boardOnly && item.isReference) return false;
      if (!item.isReference && category !== ALL && item.category !== category) return false;
      if (!term) return true;
      return `${item.title} ${item.category} ${item.placement} ${item.description}`.toLowerCase().includes(term);
    });
  }, [everything, boardOnly, saved, category, query]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(''), 4200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const toggleSave = (id) => {
    const next = saved.includes(id) ? saved.filter((value) => value !== id) : [...saved, id];
    setSaved(next);
    if (!writeJSON(SAVED_KEY, next)) setNotice('Your browser is not storing saved pieces right now.');
  };

  const addReference = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const { dataUrl, width, height } = await readImageFile(file);
      const ref = {
        id: `ref-${Date.now()}`,
        title: file.name.replace(/\.[^.]+$/, '').slice(0, 80) || 'Your reference',
        image: dataUrl,
        width,
        height,
        placement: '',
        description: 'A reference you added to your board. It stays in this browser only.',
      };
      const nextRefs = [ref, ...references];
      const nextSaved = [ref.id, ...saved];
      setReferences(nextRefs);
      setSaved(nextSaved);
      const storedRefs = writeJSON(REFS_KEY, nextRefs);
      writeJSON(SAVED_KEY, nextSaved);
      setNotice(storedRefs ? 'Reference added to your board.' : 'Reference shown for now, but your browser is full and it will not be kept after you leave.');
      setBoardOnly(true);
    } catch {
      setNotice('We could not read that image. Try a JPG or PNG.');
    }
  };

  const removeReference = (id) => {
    const nextRefs = references.filter((ref) => ref.id !== id);
    const nextSaved = saved.filter((value) => value !== id);
    setReferences(nextRefs);
    setSaved(nextSaved);
    writeJSON(REFS_KEY, nextRefs);
    writeJSON(SAVED_KEY, nextSaved);
    setSelected(null);
    setNotice('Reference removed from your board.');
  };

  const openItem = (item, trigger) => {
    triggerRef.current = trigger || null;
    setSelected(item);
  };

  const closeItem = () => {
    setSelected(null);
    window.requestAnimationFrame(() => triggerRef.current?.focus?.());
  };

  const resetFilters = () => { setQuery(''); setCategory(ALL); setBoardOnly(false); };

  const archiveEmpty = archive.status === 'empty';
  const archiveError = archive.status === 'error';

  return (
    <section className="section archive" id="archive" aria-labelledby="archive-title">
      <div className="section-head section-head-row">
        <div>
          <p className="eyebrow">The archive</p>
          <h2 id="archive-title">Black and grey, <em>seen on skin.</em></h2>
        </div>
        <p className="section-lede">
          Completed pieces from the studio. Save the work you connect with, add your own references, then start an enquiry from any piece.
        </p>
      </div>

      <div className="archive-tools">
        <label className="search-field">
          <Search size={18} aria-hidden="true" />
          <span className="visually-hidden">Search the archive</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search a subject, style or placement"
            disabled={archive.status !== 'ready' && !boardOnly}
          />
        </label>
        <label className="button-ghost file-button">
          <ImagePlus size={16} aria-hidden="true" /> Add a reference
          <input type="file" accept="image/*" onChange={addReference} />
        </label>
      </div>

      <div className="filter-row" role="group" aria-label="Filter the archive">
        {archive.status === 'ready' && <div className="chips">
          {categories.map((item) => (
            <button
              type="button"
              key={item}
              className={`chip ${category === item && !boardOnly ? 'is-active' : ''}`}
              aria-pressed={category === item && !boardOnly}
              onClick={() => { setCategory(item); setBoardOnly(false); }}
              disabled={archive.status !== 'ready'}
            >
              {item}
            </button>
          ))}
        </div>}
        <button
          type="button"
          className={`board-toggle ${boardOnly ? 'is-active' : ''}`}
          aria-pressed={boardOnly}
          onClick={() => setBoardOnly((value) => !value)}
        >
          <Bookmark size={15} aria-hidden="true" /> My board <span className="count">{saved.length}</span>
        </button>
      </div>

      {notice && <p className="notice" role="status">{notice}</p>}

      {archive.status === 'loading' && (
        <div className="skeleton-grid" aria-label="Loading the archive" role="status">
          {[0, 1, 2, 3, 4, 5].map((i) => <span key={i} className={`skeleton s-${i % 3}`} />)}
        </div>
      )}

      {archiveError && !boardOnly && (
        <div className="state-panel" role="alert">
          <AlertCircle size={22} className="state-icon" aria-hidden="true" />
          <h3>The archive did not load.</h3>
          <p>Refresh the page to try again, or message us on Instagram to see recent work.</p>
        </div>
      )}

      {archiveEmpty && !boardOnly && (
        <div className="state-panel">
          <span className="state-kicker">Archive opening soon</span>
          <h3>Completed work will appear here.</h3>
          <p>Follow the studio on Instagram for the latest pieces, or start an enquiry and bring your own idea.</p>
          <button type="button" className="text-link text-button" onClick={() => onEnquire('tattoo')}>Start an enquiry <ArrowUpRight size={16} aria-hidden="true" /></button>
        </div>
      )}

      {(archive.status === 'ready' || boardOnly) && visible.length > 0 && (
        <ul className="pin-grid">
          {visible.map((item, index) => {
            const isSaved = saved.includes(item.id);
            return (
              <li className="pin" key={item.id}>
                <button
                  type="button"
                  className="pin-image"
                  onClick={(event) => openItem(item, event.currentTarget)}
                  aria-label={`Open ${item.title}`}
                >
                  <img
                    src={item.image}
                    alt={item.alt || item.title}
                    width={item.width}
                    height={item.height}
                    loading={index < 4 ? 'eager' : 'lazy'}
                    decoding="async"
                  />
                </button>
                <div className="pin-meta">
                  <div>
                    <p className="pin-kicker">{item.category}{item.placement ? <> <span aria-hidden="true">/</span> {item.placement}</> : null}</p>
                    <h3 className="pin-title">{item.title}</h3>
                  </div>
                  <button
                    type="button"
                    className={`save-button ${isSaved ? 'is-saved' : ''}`}
                    onClick={() => toggleSave(item.id)}
                    aria-pressed={isSaved}
                    aria-label={`${isSaved ? 'Remove' : 'Save'} ${item.title} ${isSaved ? 'from' : 'to'} my board`}
                  >
                    {isSaved ? <Check size={16} /> : <Bookmark size={16} />}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {(archive.status === 'ready' || boardOnly) && visible.length === 0 && (
        <div className="state-panel">
          <span className="state-kicker">{boardOnly ? 'Your board is empty' : 'No matches'}</span>
          <h3>{boardOnly ? 'Save a few pieces to start your board.' : 'Try another subject or style.'}</h3>
          <p>{boardOnly ? 'Tap the bookmark on any piece. Saved pieces stay in this browser.' : 'Clear the search to see the full archive.'}</p>
          <button type="button" className="text-button" onClick={resetFilters}>
            {boardOnly ? 'Back to the archive' : 'Clear filters'}
          </button>
        </div>
      )}

      {selected && (
        <ArchiveDetail
          item={selected}
          isSaved={saved.includes(selected.id)}
          onToggleSave={() => toggleSave(selected.id)}
          onRemoveReference={selected.isReference ? () => removeReference(selected.id) : null}
          onEnquire={() => { closeItem(); onEnquire('tattoo', selected.title); }}
          onClose={closeItem}
        />
      )}
    </section>
  );
}
