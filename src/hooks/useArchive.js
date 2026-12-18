import { useEffect, useState } from 'react';

const SOURCE = '/inspiration.json';

// Keep only entries that can actually be displayed. Everything else is skipped rather than shown broken.
export function normaliseItems(raw) {
  const list = Array.isArray(raw?.items) ? raw.items : [];
  return list
    .filter((item) => item && typeof item.id === 'string' && typeof item.title === 'string' && typeof item.image === 'string')
    .map((item) => ({
      id: item.id,
      title: item.title.trim(),
      category: typeof item.category === 'string' && item.category.trim() ? item.category.trim() : 'Other',
      placement: typeof item.placement === 'string' ? item.placement.trim() : '',
      description: typeof item.description === 'string' ? item.description.trim() : '',
      alt: typeof item.alt === 'string' && item.alt.trim() ? item.alt.trim() : item.title.trim(),
      image: item.image,
      width: Number(item.width) || undefined,
      height: Number(item.height) || undefined,
    }));
}

export function useArchive() {
  const [state, setState] = useState({ status: 'loading', items: [] });

  useEffect(() => {
    const controller = new AbortController();
    fetch(SOURCE, { signal: controller.signal, cache: 'no-cache' })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((json) => {
        const items = normaliseItems(json);
        setState({ status: items.length ? 'ready' : 'empty', items });
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setState({ status: 'error', items: [] });
      });
    return () => controller.abort();
  }, []);

  return state;
}
