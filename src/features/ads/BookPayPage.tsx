import { CreditCard, RotateCcw, Wallet as WalletIcon } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';

import { errorMessage } from '@/api/errors';
import { useVendorAction, useVendorQuery } from '@/api/vendor';
import { PageHeader } from '@/components/common/PageHeader';
import { ActionButton } from '@/components/data/ActionButton';
import { Section } from '@/components/data/Section';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';
import { formatDate, formatMoney, toNumber } from '@/lib/format';
import { PaymentCancelled } from '@/lib/razorpay';
import { useNow } from '@/lib/useNow';

import { BookingStepper } from './parts/BookingStepper';
import { payCheckout } from './parts/checkout';
import { PLACEMENT, stepUrl } from './parts/labels';
import { NoDraft } from './parts/NoDraft';
import { useDraft } from './parts/useDraft';
import type { PayStart, ReviewSummary } from './types';

const SCREEN = 'V-17b';
const money = (v: string | number) => formatMoney(toNumber(v), true);

/** @screen V-17b Book Ad Slot: review and pay (Design Book p22): GST split, wallet or Razorpay, verify. */
export function BookPayPage() {
  const navigate = useNavigate();
  const { bookingId, draft } = useDraft();
  const review = useVendorQuery<ReviewSummary>('getVendorAdsBookingsByIdReview', { params: { id: bookingId ?? '-' } }, bookingId !== null);
  const pay = useVendorAction<PayStart>('postVendorAdsBookingsByIdPay');
  const verify = useVendorAction('postVendorAdsBookingsByIdPayVerify');
  const [method, setMethod] = useState<'WALLET' | 'RAZORPAY'>('RAZORPAY');
  const [failed, setFailed] = useState<string | null>(null);
  const now = useNow(5000);

  if (bookingId === null) return <NoDraft />;
  const r = review.data;
  const total = r === undefined ? 0 : toNumber(r.booking.money.total);
  const walletOk = r?.payFromWallet.possible === true;
  const holdEnd = r?.booking.holdExpiresAt ?? draft.data?.holdExpiresAt ?? null;
  const expired = r !== undefined && (r.booking.status !== 'HELD' || (holdEnd !== null && new Date(holdEnd).getTime() <= now));

  const payNow = async () => {
    setFailed(null);
    try {
      const start = await pay.run({ params: { id: bookingId }, body: { method } });
      pay.reset();
      if (start.checkout !== undefined) {
        const result = await payCheckout(start.checkout, `Ad booking ${start.booking.bookingNo}`);
        await verify.run({ params: { id: bookingId }, body: result });
        verify.reset();
      }
      toast.success('Paid: the booking goes for authorization');
      void navigate(`/ads/bookings?booking=${encodeURIComponent(bookingId)}`);
    } catch (e) {
      if (e instanceof PaymentCancelled) toast.info('Payment cancelled: nothing was charged');
      else setFailed(errorMessage(e));
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Book an ad slot" description="Check the fares and tax, then pay from the wallet or by Razorpay" />
      <BookingStepper step={3} bookingId={bookingId} holdExpiresAt={holdEnd} />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Section screen={SCREEN} title="Booking summary" label="Summary" state={review}>
          {(s) => {
            const m = s.booking.money;
            return (
              <div className="space-y-4 text-sm">
                <p className="text-muted-foreground">
                  {s.booking.bookingNo} · {PLACEMENT[s.booking.placementCode]} · {s.booking.days.length} days
                  {s.booking.startDate !== null && ` from ${formatDate(s.booking.startDate)}`}
                </p>
                {s.problems.length > 0 && (
                  <ul className="list-disc space-y-0.5 rounded-xl bg-danger/10 py-2 pr-3 pl-7 text-danger">
                    {s.problems.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                )}
                <dl className="space-y-1.5">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Fares</dt>
                    <dd className="num">{money(m.subtotal)}</dd>
                  </div>
                  {toNumber(m.launchDiscount) > 0 && (
                    <div className="flex justify-between text-success">
                      <dt>Launch discount</dt>
                      <dd className="num">−{money(m.launchDiscount)}</dd>
                    </div>
                  )}
                  {toNumber(m.bonusUsed) > 0 && (
                    <div className="flex justify-between text-success">
                      <dt>Wallet bonus used</dt>
                      <dd className="num">−{money(m.bonusUsed)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Taxable value</dt>
                    <dd className="num">{money(m.taxable)}</dd>
                  </div>
                  {toNumber(m.igst) > 0 ? (
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">IGST</dt>
                      <dd className="num">{money(m.igst)}</dd>
                    </div>
                  ) : (
                    <>
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">CGST</dt>
                        <dd className="num">{money(m.cgst)}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">SGST</dt>
                        <dd className="num">{money(m.sgst)}</dd>
                      </div>
                    </>
                  )}
                  <div className="flex justify-between border-t pt-2 text-base font-bold">
                    <dt>Total</dt>
                    <dd className="num">{money(m.total)}</dd>
                  </div>
                </dl>
                <p className="text-xs text-muted-foreground">A GST tax invoice is issued when the payment is captured.</p>
              </div>
            );
          }}
        </Section>

        <Section screen={SCREEN} title="Wallet or Razorpay" label="Pay" state={review}>
          {(s) =>
            expired ? (
              <div className="space-y-3 text-sm">
                <p className="text-danger">The seat hold has ended: fares and seats must be held again.</p>
                <Button asChild variant="outline" className="w-full">
                  <Link to={stepUrl(1, bookingId)}>
                    <RotateCcw /> Pick the dates again
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <label className={cn('flex items-start gap-3 rounded-xl border p-3 text-sm', method === 'WALLET' && 'border-primary bg-primary-soft/50', !walletOk && 'opacity-60')}>
                  <input type="radio" name="method" checked={method === 'WALLET'} disabled={!walletOk} onChange={() => setMethod('WALLET')} className="mt-1 accent-[var(--primary)]" />
                  <span className="flex-1">
                    <span className="flex items-center gap-1.5 font-medium">
                      <WalletIcon className="size-4" /> Ad wallet
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      Cash {money(s.wallet.cash)} · bonus {money(s.wallet.bonus)}
                      {!walletOk && ` · short by ${money(s.payFromWallet.shortBy)}: `}
                      {!walletOk && (
                        <Link to="/ads/wallet" className="text-primary underline">
                          top up
                        </Link>
                      )}
                    </span>
                  </span>
                </label>
                <label className={cn('flex items-start gap-3 rounded-xl border p-3 text-sm', method === 'RAZORPAY' && 'border-primary bg-primary-soft/50')}>
                  <input type="radio" name="method" checked={method === 'RAZORPAY'} onChange={() => setMethod('RAZORPAY')} className="mt-1 accent-[var(--primary)]" />
                  <span>
                    <span className="flex items-center gap-1.5 font-medium">
                      <CreditCard className="size-4" /> Razorpay
                    </span>
                    <span className="block text-xs text-muted-foreground">UPI, card or net banking</span>
                  </span>
                </label>
                {failed !== null && <p className="rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">{failed} · You can try again.</p>}
                <ActionButton
                  action={{ pending: false, busy: pay.busy || verify.busy, op: pay.op }}
                  className="w-full"
                  disabled={total <= 0 || s.problems.length > 0}
                  onClick={() => void payNow()}
                >
                  Pay {total > 0 ? money(total) : ''}
                </ActionButton>
              </div>
            )
          }
        </Section>
      </div>
    </div>
  );
}
