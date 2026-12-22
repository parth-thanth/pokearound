import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { EASE_ENTRANCE, EASE_STATE } from '../config/constants';
import { SITE } from '../config/site';
import { searchComponents } from '../data/menu';
import { useLabStore } from '../store/useLabStore';

export function SearchOverlay() {
  const open = useLabStore((s) => s.searchOpen);
  const setSearchOpen = useLabStore((s) => s.setSearchOpen);
  const selectComponent = useLabStore((s) => s.selectComponent);

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const results = useMemo(() => searchComponents(query), [query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      const id = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setSearchOpen(false);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((i) => (results.length ? (i + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((i) =>
          results.length ? (i - 1 + results.length) % results.length : 0
        );
      } else if (e.key === 'Enter' && results[selectedIndex]) {
        e.preventDefault();
        selectComponent(results[selectedIndex].id);
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, results, selectedIndex, setSearchOpen, selectComponent]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="search-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          className="fixed inset-0 z-[70] bg-black/45 flex items-start justify-center pt-[10vh] px-4"
          onClick={() => setSearchOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Search components"
          data-testid="search-overlay"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.3, ease: EASE_STATE }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[660px] bg-[#F5F5F3] dark:bg-[#222226] border border-black/12 dark:border-white/14 overflow-hidden"
          >
            {/* Input row */}
            <div className="flex items-center gap-3 px-5 h-[62px] border-b border-black/10 dark:border-white/10">
              <Search size={18} className="text-[#5A5A55] dark:text-[#9A9AA2] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={SITE.copy.searchPlaceholder}
                className="w-full bg-transparent text-[16px] text-[#111111] dark:text-[#F5F5F3] placeholder:text-[#5A5A55]/70 dark:placeholder:text-[#9A9AA2]/60 focus:outline-none"
                data-testid="search-input"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="btn-press p-1.5 text-[#5A5A55] dark:text-[#9A9AA2] hover:text-[#111111] dark:hover:text-[#F5F5F3] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Results list */}
            <div className="max-h-[58vh] overflow-y-auto divide-y divide-black/6 dark:divide-white/6">
              {results.length === 0 ? (
                <div className="px-6 py-12 text-center text-[14px] text-[#5A5A55] dark:text-[#9A9AA2]">
                  Nothing here. Try poking something else.
                </div>
              ) : (
                results.map((item, idx) => {
                  const isActive = idx === selectedIndex;
                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, delay: idx * 0.025, ease: EASE_ENTRANCE }}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => {
                        selectComponent(item.id);
                        window.scrollTo({ top: 0, behavior: 'auto' });
                      }}
                      className={`btn-press w-full px-6 py-4 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-black/[0.045] dark:bg-white/[0.06]'
                          : 'bg-transparent hover:bg-black/[0.03] dark:hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] uppercase tracking-[0.1em] text-[#5A5A55] dark:text-[#9A9AA2]">
                          {item.category} / {item.subcategory}
                        </p>
                        <p className="font-display text-[18px] font-semibold leading-snug text-[#111111] dark:text-[#F5F5F3]">
                          {item.name}
                        </p>
                      </div>
                      <ArrowUpRight
                        size={18}
                        className={`shrink-0 transition-transform duration-200 ${
                          isActive
                            ? 'text-[#22D3EE] translate-x-0.5 -translate-y-0.5'
                            : 'text-[#5A5A55]/50 dark:text-[#9A9AA2]/40'
                        }`}
                      />
                    </motion.button>
                  );
                })
              )}
            </div>

            {/* Minimal keyboard footer */}
            <div className="px-6 py-3 border-t border-black/10 dark:border-white/10 flex items-center justify-between text-[11px] text-[#5A5A55] dark:text-[#9A9AA2]">
              <span>{results.length} component{results.length === 1 ? '' : 's'}</span>
              <span className="font-mono-tabular">↑↓ Navigate · Enter Open · Esc Close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
