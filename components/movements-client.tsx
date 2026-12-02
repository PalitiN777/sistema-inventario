'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { registerStockMovement } from '@/actions/inventory';
import { MovementType } from '@prisma/client';
import { MovementsHistory, MovementRecord } from '@/components/movements-history';
import { ProductPicker, PickerProduct } from '@/components/product-picker';
import { RecentMovementsCard } from '@/components/recent-movements-card';
import { ClearCartModal } from '@/components/clear-cart-modal';
import { OperationSetupCard } from '@/components/operation-setup-card';
import { ScanCartCard, CartItem } from '@/components/scan-cart-card';
import { ActiveOperationBar } from '@/components/active-operation-bar';
import { Button } from '@/components/ui/primitives';
import { Barcode, History, PackageCheck, X } from 'lucide-react';

export function MovementsClient({
  products,
  warehouses,
  movements,
  defaultUserId,
  initialType,
  initialProductId,
}: {
  products: PickerProduct[];
  warehouses: { id: string; name: string }[];
  movements: MovementRecord[];
  defaultUserId: string;
  initialType?: MovementType;
  initialProductId?: string;
}) {
  const router = useRouter();
  const initialProduct = initialProductId ? products.find((p) => p.id === initialProductId) : null;

  const [tab, setTab] = React.useState<'bipagem' | 'historico'>('bipagem');
  const [setupDone, setSetupDone] = React.useState(false);
  const [isReplenishment, setIsReplenishment] = React.useState(Boolean(initialProduct));
  const [scanInput, setScanInput] = React.useState('');
  const [movType, setMovType] = React.useState<MovementType | ''>(initialProduct && initialType ? initialType : '');
  const [fromWh, setFromWh] = React.useState('');
  const [toWh, setToWh] = React.useState('');
  const [reason, setReason] = React.useState(initialProduct ? 'Reposição de estoque mínimo' : '');
  const [cart, setCart] = React.useState<CartItem[]>(
    initialProduct ? [{ product: initialProduct, quantity: 1 }] : []
  );
  const [loading, setLoading] = React.useState(false);
  const [confirmClear, setConfirmClear] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const fromName = warehouses.find((w) => w.id === fromWh)?.name || '';
  const toName = warehouses.find((w) => w.id === toWh)?.name || '';

  function clearPreselectedItem() {
    setCart([]);
    setReason('');
    setMovType('');
    setFromWh('');
    setToWh('');
    setIsReplenishment(false);
    router.replace('/movimentacoes');
  }

  function addProductToCart(found: PickerProduct) {
    setFeedback(null);
    const checkOrigin = (movType === 'SAIDA' || movType === 'TRANSFERENCIA') && Boolean(fromWh);
    const maxAvail = checkOrigin ? (found.stockByWarehouse?.[fromWh] ?? 0) : Infinity;

    if (checkOrigin && maxAvail <= 0) {
      setFeedback({ type: 'err', msg: `"${found.name}" está zerado em ${fromName}.` });
      return;
    }

    setCart((prev) => {
      const exists = prev.find((i) => i.product.id === found.id);
      if (exists) {
        if (checkOrigin && exists.quantity + 1 > maxAvail) {
          setFeedback({ type: 'err', msg: `Saldo máximo disponível em ${fromName}: ${maxAvail} ${found.unit}.` });
          return prev;
        }
        return prev.map((i) => (i.product.id === found.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { product: found, quantity: 1 }];
    });
  }

  function updateQuantity(productId: string, newQty: number) {
    if (newQty <= 0) {
      setCart((prev) => prev.filter((x) => x.product.id !== productId));
      return;
    }
    setCart((prev) => prev.map((x) => (x.product.id === productId ? { ...x, quantity: newQty } : x)));
  }

  function updateBatch(productId: string, field: 'batchCode' | 'expirationDate', val: string) {
    setCart((prev) => prev.map((x) => (x.product.id === productId ? { ...x, [field]: val } : x)));
  }

  function handleScan(e: React.FormEvent) {
    e.preventDefault();
    const code = scanInput.trim().toLowerCase().replace(/[-\s_]+/g, '');
    if (!code) return;
    const found = products.find(
      (p) =>
        p.sku.toLowerCase().replace(/[-\s_]+/g, '') === code ||
        p.id.toLowerCase() === code ||
        p.barcode?.toLowerCase() === code ||
        p.name.toLowerCase().replace(/[-\s_]+/g, '').includes(code)
    );
    if (!found) {
      setFeedback({ type: 'err', msg: `Produto não encontrado para "${scanInput}".` });
      setScanInput('');
      return;
    }
    addProductToCart(found);
    setScanInput('');
  }

  async function handleConfirmAll() {
    if (cart.length === 0 || !movType) return;
    setLoading(true);
    setFeedback(null);

    for (const item of cart) {
      const res = await registerStockMovement({
        type: movType,
        quantity: item.quantity,
        unitCost: item.product.costPrice,
        reason: reason || `Operação (${movType})`,
        userId: defaultUserId,
        productId: item.product.id,
        fromWarehouseId: movType === 'SAIDA' || movType === 'TRANSFERENCIA' ? fromWh : null,
        toWarehouseId: movType === 'ENTRADA' || movType === 'TRANSFERENCIA' ? toWh : null,
        batchCode: item.batchCode,
        expirationDate: item.expirationDate,
      });

      if (!res.ok) {
        setFeedback({ type: 'err', msg: `${item.product.name}: ${res.error}` });
        setLoading(false);
        return;
      }
    }

    setCart([]);
    setReason('');
    setMovType('');
    setFromWh('');
    setToWh('');
    setIsReplenishment(false);
    setSetupDone(false);
    setFeedback({ type: 'ok', msg: 'Movimentações registradas com sucesso!' });
    setLoading(false);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Movimentações de Estoque</h1>
          <p className="text-sm text-zinc-500">Defina a operação e a loja antes de bipar ou selecionar os itens.</p>
        </div>
        <div className="flex gap-2 rounded-lg border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900">
          <Button variant={tab === 'bipagem' ? 'default' : 'ghost'} size="sm" onClick={() => setTab('bipagem')} className="gap-2">
            <Barcode className="h-4 w-4" /> Operação Rápida
          </Button>
          <Button variant={tab === 'historico' ? 'default' : 'ghost'} size="sm" onClick={() => setTab('historico')} className="gap-2">
            <History className="h-4 w-4" /> Histórico
          </Button>
        </div>
      </div>

      {tab === 'bipagem' ? (
        !setupDone ? (
          <div className="space-y-6">
            {feedback && (
              <div className={`mx-auto max-w-xl rounded-md p-3 text-sm ${feedback.type === 'ok' ? 'bg-emerald-500/15 text-emerald-600' : 'bg-red-500/15 text-red-600'}`}>
                {feedback.msg}
              </div>
            )}
            {isReplenishment && cart.length > 0 && (
              <div className="mx-auto flex max-w-xl items-center justify-between gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-400">
                <div className="flex items-center gap-2.5">
                  <PackageCheck className="h-4 w-4 shrink-0" />
                  <span>Item pré-selecionado: <strong>{cart[0].product.sku} — {cart[0].product.name}</strong>.</span>
                </div>
                <Button type="button" variant="ghost" size="sm" onClick={clearPreselectedItem} className="h-7 shrink-0 gap-1 text-xs text-red-400 hover:bg-red-500/15">
                  <X className="h-3.5 w-3.5" /> Remover item
                </Button>
              </div>
            )}
            <OperationSetupCard
              movType={movType} setMovType={setMovType}
              fromWh={fromWh} setFromWh={setFromWh}
              toWh={toWh} setToWh={setToWh}
              reason={reason} setReason={setReason}
              warehouses={warehouses}
              isReplenishment={isReplenishment}
              onStart={() => { setFeedback(null); setSetupDone(true); }}
            />
            <RecentMovementsCard movements={movements} />
          </div>
        ) : (
          <div className="space-y-6">
            <ActiveOperationBar
              movType={movType} fromName={fromName} toName={toName} reason={reason}
              cartCount={cart.length} loading={loading}
              onChangeSetup={() => setSetupDone(false)}
              onConfirm={handleConfirmAll}
            />
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
              <ScanCartCard
                cart={cart} movType={movType} scanInput={scanInput} setScanInput={setScanInput}
                onScan={handleScan} onUpdateQty={updateQuantity} onUpdateBatch={updateBatch}
                onRemoveItem={(id) => setCart((p) => p.filter((x) => x.product.id !== id))}
                onOpenClear={() => setConfirmClear(true)} feedback={feedback}
              />
              <ProductPicker
                products={products}
                onSelect={addProductToCart}
                movType={movType}
                fromWarehouseId={fromWh}
                warehouseName={fromName}
              />
            </div>
            <RecentMovementsCard movements={movements} />
          </div>
        )
      ) : (
        <MovementsHistory movements={movements} />
      )}

      <ClearCartModal
        open={confirmClear} count={cart.length}
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => { setCart([]); setFeedback(null); setConfirmClear(false); }}
      />
    </div>
  );
}
