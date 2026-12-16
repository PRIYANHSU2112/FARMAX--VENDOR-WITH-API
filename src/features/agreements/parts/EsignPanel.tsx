import { CheckCircle2, MessageSquareLock, PenLine, XCircle } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { api } from '@/api/client';
import { errorMessage } from '@/api/errors';
import { useVendorAction } from '@/api/vendor';
import { ActionButton } from '@/components/data/ActionButton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatDateTime } from '@/lib/format';

import type { AgreementDetail, EsignStart } from '../types';

/**
 * OTP-confirmed acceptance (manual fallback for Aadhaar e-sign): risk-clause tick → a code to your
 * own verified mobile (API #39) → accept with the code (API #40). Or decline with a reason.
 */
export function EsignPanel({ agreement: a, onSigned }: { agreement: AgreementDetail; onSigned: () => void }) {
  const start = useVendorAction<EsignStart>('postVendorAgreementsByIdEsignInitiate');
  const complete = useVendorAction('postVendorAgreementsByIdEsignComplete');
  const [declineBusy, setDeclineBusy] = useState(false);
  const [ack, setAck] = useState(false);
  const [txn, setTxn] = useState<EsignStart | null>(null);
  const [otp, setOtp] = useState('');
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState('');
  const fail = (e: unknown) => toast.error(errorMessage(e));

  if (a.status !== 'SENT')
    return (
      <div className="space-y-2 text-sm">
        {a.acceptedAt !== null ? (
          <>
            <p className="flex items-center gap-2 font-medium text-success">
              <CheckCircle2 className="size-4" /> Accepted {formatDateTime(a.acceptedAt)}
            </p>
            <p className="text-muted-foreground">
              OTP-confirmed acceptance{a.acceptedName === null ? '' : ` by ${a.acceptedName}`}
              {a.acceptedPhone === null ? '' : ` · code sent to ${a.acceptedPhone}`}
            </p>
            <p className="text-muted-foreground">
              {a.countersignedAt === null ? 'Waiting for the FarmX countersignature.' : `Countersigned by FarmX ${formatDateTime(a.countersignedAt)}`}
            </p>
          </>
        ) : (
          <p className="flex items-center gap-2 text-muted-foreground">
            <XCircle className="size-4" /> {a.status === 'DECLINED' ? `You declined this agreement${a.declineReason === null ? '' : `: ${a.declineReason}`}` : 'Not accepted.'}
          </p>
        )}
        {a.terminationReason !== null && <p className="text-danger">Terminated: {a.terminationReason}</p>}
      </div>
    );

  const risks = a.clauses.filter((c) => c.risk).length;
  return (
    <div className="space-y-4 text-sm">
      <label className="flex items-start gap-2.5">
        <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} disabled={txn !== null} className="mt-0.5 size-4 accent-[var(--primary)]" />
        <span className="text-muted-foreground">
          I have read the {risks === 1 ? 'highlighted risk clause' : `${String(risks)} highlighted risk clauses`} and accept them.
        </span>
      </label>
      {txn === null ? (
        <ActionButton
          action={start}
          className="w-full"
          disabled={!ack}
          onClick={() =>
            void start
              .run({ params: { id: a.agreementId }, body: { riskClausesAcknowledged: true } })
              .then((t) => {
                start.reset();
                setTxn(t);
              })
              .catch(fail)
          }
        >
          <MessageSquareLock /> Send code to my mobile
        </ActionButton>
      ) : (
        <div className="space-y-3">
          <p className="text-muted-foreground">Enter the code sent to {txn.sentTo}. Your name, the time and this exact version are recorded.</p>
          <Input aria-label="Code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} />
          <ActionButton
            action={complete}
            className="w-full"
            disabled={otp.length !== 6}
            onClick={() =>
              void complete
                .run({ params: { id: a.agreementId }, body: { txnId: txn.txnId, otp } })
                .then(() => {
                  complete.reset();
                  toast.success('Agreement accepted. FarmX countersigns next.');
                  onSigned();
                })
                .catch(fail)
            }
          >
            <PenLine /> Accept agreement
          </ActionButton>
        </div>
      )}
      <div className="border-t pt-3">
        {declining ? (
          <div className="space-y-2">
            <Input aria-label="Reason for declining" placeholder="Why you decline (FarmX sees this)" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} />
            <Button
              variant="outline"
              className="w-full"
              disabled={reason.trim().length < 5 || declineBusy}
              onClick={() => {
                setDeclineBusy(true);
                void api
                  .aux('postVendorAgreementsByIdDecline', { params: { id: a.agreementId }, body: { reason: reason.trim() } })
                  .then(() => {
                    toast.success('Declined. FarmX will contact you.');
                    onSigned();
                  })
                  .catch(fail)
                  .finally(() => setDeclineBusy(false));
              }}
            >
              <XCircle /> Decline agreement
            </Button>
          </div>
        ) : (
          <button type="button" className="text-xs text-muted-foreground underline" onClick={() => setDeclining(true)}>
            Decline this agreement
          </button>
        )}
      </div>
    </div>
  );
}
