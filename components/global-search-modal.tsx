'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { QUICK_PAGES } from '@/lib/search-pages';
import { fetchGlobalSearchData } from '@/actions/search';
import { ArrowRight, Boxes, Search, UserCheck, X } from 'lucide-react';

export interface GlobalSearchData {
  products: { id: string; sku: string; barcode: string | null; name: string }[];
  warehouses: { id: string; name: string; location: string | null }[];
  suppliers: { id: string; name: string; contact: string | null }[];
  categories: { id: string; name: string }[];
  users?: { id: string; name: string; email: string; role: string }[];
}

function normalize(text: string) {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[-\s_]+/g, '');
}

export function GlobalSearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = React.useState('');
  const [data, setData] = React.useState<GlobalSearchData>({
    products: [],
    warehouses: [],
    suppliers: [],
    categories: [],
    users: [],
  });

  React.useEffect(() => {
    if (open) {
      setQuery('');
      fetchGlobalSearchData().then(setData).catch(() => {});
    }
  }, [open]);

  if (!open) return null;

  const qNorm = normalize(query);
  const pages = QUICK_PAGES.filter((p) => !qNorm || normalize(p.label).includes(qNorm) || normalize(p.keywords).includes(qNorm));
  const products = data.products.filter((p) => !qNorm || normalize(p.name).includes(qNorm) || normalize(p.sku).includes(qNorm) || (p.barcode && normalize(p.barcode).includes(qNorm)));
  const warehouses = data.warehouses.filter((w) => !qNorm || normalize(w.name).includes(qNorm) || (w.location && normalize(w.location).includes(qNorm)));
  const suppliers = data.suppliers.filter((s) => !qNorm || normalize(s.name).includes(qNorm) || (s.contact && normalize(s.contact).includes(qNorm)));
  const categories = data.categories.filter((c) => !qNorm || normalize(c.name).includes(qNorm));
  const users = (data.users || []).filter((u) => !qNorm || normalize(u.name).includes(qNorm) || normalize(u.email).includes(qNorm));

  const hasAny = pages.length > 0 || products.length > 0 || warehouses.length > 0 || suppliers.length > 0 || categories.length > 0 || users.length > 0;

  function go(href: string) {
    onClose();
    router.push(href);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-16">
      <div className="w-full max-w-2xl overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
          <Search className="mr-3 h-4 w-4 text-zinc-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Pesquisar produtos, SKU, equipe, lojas, ações rápidas, validade..."
            className="w-full bg-transparent text-sm outline-none"
          />
          <button type="button" onClick={onClose} className="text-zinc-400 hover:text-zinc-600"><X className="h-4 w-4" /></button>
        </div>

        <div className="max-h-[65vh] space-y-5 overflow-y-auto p-4">
          {!hasAny && <p className="py-8 text-center text-sm text-zinc-500">Nenhum resultado encontrado para "{query}".</p>}

          {pages.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">Ações Rápidas & Telas ({pages.length})</p>
              <div className="space-y-1">
                {pages.map((p) => {
                  const Icon = p.icon;
                  return (
                    <button key={p.href} type="button" onClick={() => go(p.href)} className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800">
                      <span className="flex items-center gap-2.5 font-medium"><Icon className="h-4 w-4 text-emerald-500" />{p.label}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-zinc-400" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {products.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">Produtos ({products.length})</p>
              <div className="space-y-1">
                {products.slice(0, 12).map((p) => (
                  <button key={p.id} type="button" onClick={() => go('/produtos')} className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800">
                    <span><span className="font-mono text-xs text-emerald-500">{p.sku}</span> — <span className="font-medium">{p.name}</span></span>
                    {p.barcode && <span className="font-mono text-xs text-zinc-400">{p.barcode}</span>}
                  </button>
                ))}
              </div>
            </div>
          )}

          {users.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">Equipe & Usuários ({users.length})</p>
              <div className="space-y-1">
                {users.map((u) => (
                  <button key={u.id} type="button" onClick={() => go('/usuarios')} className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800">
                    <span className="flex items-center gap-2 font-medium"><UserCheck className="h-4 w-4 text-amber-500" />{u.name}</span>
                    <span className="text-xs text-zinc-400">{u.email}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {warehouses.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">Depósitos & Lojas ({warehouses.length})</p>
              <div className="space-y-1">
                {warehouses.map((w) => (
                  <button key={w.id} type="button" onClick={() => go('/depositos')} className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800">
                    <span className="flex items-center gap-2 font-medium"><Boxes className="h-4 w-4 text-blue-500" />{w.name}</span>
                    <span className="text-xs text-zinc-400">{w.location || ''}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {suppliers.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">Fornecedores ({suppliers.length})</p>
              <div className="space-y-1">
                {suppliers.map((s) => (
                  <button key={s.id} type="button" onClick={() => go('/fornecedores')} className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800">
                    <span className="font-medium">{s.name}</span>
                    <span className="text-xs text-zinc-400">{s.contact || ''}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {categories.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">Categorias ({categories.length})</p>
              <div className="space-y-1">
                {categories.map((c) => (
                  <button key={c.id} type="button" onClick={() => go('/categorias')} className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800">
                    <span className="font-medium">{c.name}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-zinc-400" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
