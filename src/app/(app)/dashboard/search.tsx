'use client';

import { createClient } from '@/lib/supabase/client';
import { GlassInput } from '@/components/glass';
import { Search } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export function DashboardSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const timeout = setTimeout(async () => {
      setSearching(true);
      const { data } = await supabase
        .from('sets')
        .select('id, title, description')
        .ilike('title', `%${query}%`)
        .limit(5);
      setResults(data || []);
      setSearching(false);
    }, 300);
    return () => clearTimeout(timeout);
  }, [query]);

  return (
    <div className="relative">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-purple-400" />
        <input
          className="flex h-11 w-full rounded-xl border border-purple-200/40 bg-white/60 pl-10 pr-4 text-sm backdrop-blur-sm placeholder:text-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500/40"
          placeholder="Search your sets..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      {query.trim() && (
        <div className="absolute top-full z-20 mt-2 w-full">
          <div className="glass-strong rounded-xl p-2 shadow-lg">
            {searching ? (
              <p className="px-3 py-2 text-sm text-purple-400">Searching...</p>
            ) : results.length === 0 ? (
              <p className="px-3 py-2 text-sm text-purple-400">No results</p>
            ) : (
              results.map((set) => (
                <Link
                  key={set.id}
                  href={`/sets/${set.id}`}
                  onClick={() => setQuery('')}
                  className="block rounded-lg px-3 py-2 text-sm hover:bg-purple-50 transition-colors"
                >
                  <span className="font-medium text-purple-900">
                    {set.title}
                  </span>
                  {set.description && (
                    <span className="ml-2 text-purple-400 line-clamp-1">
                      {set.description}
                    </span>
                  )}
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
