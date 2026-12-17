import { FileText, Gift, Wallet as WalletIcon } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { errorMessage } from '@/api/errors';
import { useVendorAction, useVendorList, useVendorQuery } from '@/api/vendor';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/states';
import { ActionButton } from '@/components/data/ActionButton';
import { type Column } from '@/components/data/DataTable';
import { DownloadButton } from '@/components/data/DownloadButton';
import { ListPanel } from '@/components/data/ListPanel';
import { Pill } from '@/components/data/Pill';
import { Section } from '@/components/data/Section';
import type { StatTone } from '@/components/data/StatTiles';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/cn';
import { formatDateTime, formatMoney, toNumber } from '@/lib/format';
import { PaymentCancelled } from '@/lib/razorpay';

import { AdsTabs } from './parts/AdsTabs';
import { payCheckout } from './parts/checkout';
import type { LedgerRow, TopUp, Wallet } from './types';

const SCREEN = 'V-20b';
const money = (v: string | number) => formatMoney(toNumber(v), true);
const ENTRY: Record<LedgerRow['kind'], { label: string; tone: StatTone }> = {
  TOP_UP: { label: 'Top-up', tone: 'success' },
  BONUS: { label: 'Bonus', tone: 'primary' },
  BOOKING: { label: 'Booking', tone: 'info' },
  REFUND: { label: 'Refund', tone: 'success' },
  CREDIT: { label: 'Credit', tone: 'primary' },
  RELEASE: { label: 'Released', tone: 'muted' },
  PAYOUT: { label: 'Paid out', tone: 'muted' },
  BONUS_FORFEITED: { label: 'Bonus ended', tone: 'muted' },
};

const COLUMNS: Column<LedgerRow>[] = [
  { key: 'at', label: 'Date', cell: (r) => formatDateTime(r.createdAt) },
  {
    key: 'type',
    label: 'Type',
    cell: (r) => (
      <span className="flex items-center gap-1.5">
        <Pill tone={ENTRY[r.kind].tone}>{ENTRY[r.kind].label}</Pill>
        <span className="text-xs text-muted-foreground">{r.bucket === 'BONUS' ? 'bonus' : 'cash'}</span>
      </span>
    ),
  },
  { key: 'desc', label: 'Note', minWidth: 200, cell: (r) => <span className="text-sm">{r.reason ?? '—'}</span> },
  {
    key: 'amount',
    label: 'Amount',
    align: 'right',
    cell: (r) => <span className={cn('num font-semibold', toNumber(r.amount) < 0 ? 'text-danger' : 'text-success')}>{toNumber(r.amount) > 0 ? `+${money(r.amount)}` : money(r.amount)}</span>,
  },
  { key: 'balance', label: 'Cash · bonus after', align: 'right', cell: (r) => <span className="num">{money(r.cashAfter)} · {money(r.bonusAfter)}</span> },
  {
    key: 'invoice',
    label: 'Invoice',
    cell: (r) =>
      r.invoiceId === null ? (
        '—'
      ) : (
        <DownloadButton op="getVendorAdsInvoicesById" input={{ params: { id: r.invoiceId } }} name={`farmx-ad-invoice-${r.id}.pdf`} size="sm" variant="ghost">
          <FileText /> PDF
        </DownloadButton>
      ),
  },
];

/** @screen V-20b Ad wallet ledger (Design Book p23): cash and bonus, Razorpay top-up, ledger with invoices. */
export function WalletPage() {
  const wallet = useVendorQuery<Wallet>('getVendorAdsWallet');
  const topup = useVendorAction<TopUp>('postVendorAdsWalletTopups');
  const verify = useVendorAction<TopUp>('postVendorAdsWalletTopupsVerify');
  const [amount, setAmount] = useState('');
  const ledger = useVendorList<LedgerRow>('getVendorAdsWalletLedger');
  const rupees = /^\d{1,7}$/.test(amount) ? Number(amount) : 0;
  const presets = [5000, 10000, 25000, 50000];

  const pay = async () => {
    try {
      const start = await topup.run({ body: { amount: rupees.toFixed(2) } });
      topup.reset();
      const result = await payCheckout(start.checkout, `Ad wallet top-up ${start.checkout.paymentNo}`);
      const done = await verify.run({ params: { id: start.id }, body: result });
      verify.reset();
      toast.success(toNumber(done.bonus) > 0 ? `Wallet topped up, with ${money(done.bonus)} bonus` : 'Wallet topped up');
      setAmount('');
      void wallet.refetch();
      void ledger.refetch();
    } catch (e) {
      if (e instanceof PaymentCancelled) toast.info('Payment cancelled: nothing was charged');
      else toast.error(errorMessage(e));
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Ad wallet" description="Prepaid balance for ad bookings; bigger top-ups earn a bonus" />
      <AdsTabs active="wallet" />

      <div className="grid gap-5 lg:grid-cols-2">
        <Section screen={SCREEN} title="Balance and bonus rules" label="Balance" state={wallet}>
          {(w) => (
            <div className="space-y-4">
              <p className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-xl bg-primary-soft text-primary">
                  <WalletIcon className="size-5" />
                </span>
                <span>
                  <span className="block text-xs text-muted-foreground">Cash</span>
                  <span className="num font-display text-3xl font-bold">{money(w.cash)}</span>
                </span>
              </p>
              <p className="flex items-center gap-2 text-sm">
                <Gift className="size-4 text-success" /> Bonus <span className="num font-semibold">{money(w.bonus)}</span>
                <span className="text-xs text-muted-foreground">used before cash on bookings</span>
              </p>
              {w.closed && <p className="rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">This wallet is closed.</p>}
            </div>
          )}
        </Section>

        <Section screen={SCREEN} title="Top-up" label="Add money" state={wallet}>
          {() => (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {presets.map((p) => (
                  <Button key={p} size="sm" variant={rupees === p ? 'primary' : 'outline'} onClick={() => setAmount(String(p))}>
                    {money(p)}
                  </Button>
                ))}
              </div>
              <label className="block space-y-1.5 text-sm font-medium">
                Amount in rupees
                <Input inputMode="numeric" value={amount} maxLength={7} placeholder="Whole rupees" onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))} />
              </label>
              <p className="flex items-center gap-2 rounded-xl bg-surface-muted px-3 py-2 text-sm text-muted-foreground">
                <Gift className="size-4 shrink-0" /> A running top-up bonus is added after the payment.
              </p>
              <ActionButton
                action={{ pending: false, busy: topup.busy || verify.busy, op: topup.op }}
                className="w-full"
                disabled={rupees <= 0 || wallet.data?.closed === true}
                onClick={() => void pay()}
              >
                Pay {rupees > 0 ? money(rupees) : ''} by Razorpay
              </ActionButton>
            </div>
          )}
        </Section>
      </div>

      <ListPanel
        screen={SCREEN}
        title="Ledger"
        label="Wallet ledger"
        source={ledger}
        columns={COLUMNS}
        rowKey={(r) => r.id}
        empty={<EmptyState compact title="No wallet entries yet" />}
      />
    </div>
  );
}
