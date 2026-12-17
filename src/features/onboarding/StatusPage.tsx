import { CheckCircle2, KeyRound, Mail, RotateCcw, Upload } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';

import { applicantSession } from '@/api/applicant';
import { api } from '@/api/client';
import { errorMessage } from '@/api/errors';
import { OPS } from '@/api/ops';
import { uploadKyc } from '@/api/upload';
import { useVendorAction, useVendorQuery } from '@/api/vendor';
import { FormField } from '@/components/common/FormField';
import { EmptyState } from '@/components/common/states';
import { ActionButton } from '@/components/data/ActionButton';
import { DataTable, type Column } from '@/components/data/DataTable';
import { FilePickButton } from '@/components/data/FilePickButton';
import { Panel } from '@/components/data/Panel';
import { PendingBanner } from '@/components/data/PendingApi';
import { Pill } from '@/components/data/Pill';
import { Section } from '@/components/data/Section';
import type { StatTone } from '@/components/data/StatTiles';
import { StepTracker } from '@/components/data/StepTracker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { screenOf } from '@/config/lookup';
import { DOC_ACCEPT } from '@/lib/files';
import { formatDateTime } from '@/lib/format';
import { isEmail, isMobile } from '@/lib/validate';

import { PublicLayout } from './PublicLayout';
import type { ApplicationTrack, ApplicationView } from './types';

const SCREEN = 'V-02a';

const STATUS: Record<ApplicationTrack['status'], { label: string; tone: StatTone }> = {
  DRAFT: { label: 'Not submitted', tone: 'muted' },
  IN_REVIEW: { label: 'In review', tone: 'info' },
  PAUSED: { label: 'Waiting on you', tone: 'warning' },
  REJECTED: { label: 'Rejected', tone: 'danger' },
  APPROVED: { label: 'Approved', tone: 'success' },
};

type Check = ApplicationTrack['registryChecks'][number];
const RESULT: Record<Check['result'], StatTone> = { PASS: 'success', FAIL: 'danger', PENDING: 'muted' };

const CHECKS: Column<Check>[] = [
  { key: 'check', label: 'Check', cell: (r) => <span className="font-medium">{r.check}</span> },
  { key: 'source', label: 'Source', cell: (r) => r.source },
  { key: 'result', label: 'Result', cell: (r) => <Pill tone={RESULT[r.result]}>{r.result === 'PENDING' ? 'Waiting' : r.result === 'PASS' ? 'Passed' : 'Failed'}</Pill> },
  { key: 'at', label: 'Checked', cell: (r) => (r.checkedAt === null ? '—' : formatDateTime(r.checkedAt)) },
];

/** Re-upload of a document the reviewer sent back (API #33). */
function ReturnedDocument({ appId, doc, onDone }: { appId: string; doc: ApplicationTrack['returned'][number]; onDone: () => void }) {
  const reupload = useVendorAction('postVendorApplicationsByIdDocumentsByDocIdReupload');
  const [sending, setSending] = useState(false);
  const onFile = async (file: File) => {
    setSending(true);
    try {
      const receipt = await uploadKyc(file, appId);
      await reupload.run({ params: { id: appId, docId: doc.docId }, body: { receipt } });
      reupload.reset();
      toast.success('Uploaded: submit again from the documents page when all are done');
      onDone();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setSending(false);
    }
  };
  return (
    <li className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <p className="font-medium">{doc.document}</p>
        <p className="text-sm text-warning">{doc.reason}</p>
      </div>
      <FilePickButton action={{ ...reupload, busy: reupload.busy || sending }} size="sm" accept={DOC_ACCEPT} onFile={(file) => void onFile(file)}>
        <Upload /> Upload again
      </FilePickButton>
    </li>
  );
}

/** No session: ask for a resume link by mobile or email (the same answer whether it exists or not). */
function AskForLink() {
  const [value, setValue] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const byEmail = value.includes('@');
  const valid = byEmail ? isEmail(value) : isMobile(value);
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    void api
      .aux('postVendorApplicationsResumeLinkRequest', { anonymous: true, body: byEmail ? { email: value.trim() } : { mobile: value.trim() } })
      .then(() => setSent(true))
      .catch((err: unknown) => toast.error(errorMessage(err)))
      .finally(() => setBusy(false));
  };
  return (
    <Panel title="Open your application" hint="For your safety the status opens from an emailed link plus a code to the application mobile">
      {sent ? (
        <p className="flex items-center gap-2 text-sm text-success">
          <Mail className="size-4" /> If an application uses it, a link is on its way to the contact email (valid 72 hours).
        </p>
      ) : (
        <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <FormField id="who" label="Application mobile or contact email" required>
            <Input id="who" value={value} onChange={(e) => setValue(e.target.value)} autoComplete="email" />
          </FormField>
          <ActionButton action={{ pending: false, busy, op: OPS.postVendorApplicationsByIdResumeLink }} type="submit" disabled={!valid}>
            <Mail /> Email me a link
          </ActionButton>
        </form>
      )}
    </Panel>
  );
}

/** A resume link (`?t=`): a code to the mobile on file, then a new applicant session. */
function ResumeWithCode({ token, onOpened }: { token: string; onOpened: (v: ApplicationView) => void }) {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const started = useRef(false);
  const start = () => {
    setBusy(true);
    void api
      .aux<{ sentTo: string }>('postVendorApplicationsResumeStart', { anonymous: true, body: { token } })
      .then((r) => {
        setSentTo(r.data.sentTo);
        setProblem(null);
      })
      .catch((err: unknown) => setProblem(errorMessage(err)))
      .finally(() => setBusy(false));
  };
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    start();
  });
  const verify = () => {
    setBusy(true);
    void api
      .aux<ApplicationView>('postVendorApplicationsResumeVerify', { anonymous: true, body: { token, otp: code } })
      .then((r) => onOpened(r.data))
      .catch((err: unknown) => toast.error(errorMessage(err)))
      .finally(() => setBusy(false));
  };
  return (
    <Panel title="Confirm it is you" hint="We sent a code to the mobile number on the application">
      {problem !== null ? (
        <div className="space-y-3 text-sm">
          <p className="text-warning">{problem}</p>
          <Button asChild variant="outline">
            <Link to="/apply/status">Ask for a new link</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-end">
          <FormField id="code" label="Code" required help={sentTo === null ? 'Sending…' : `Sent to ${sentTo}`}>
            <Input id="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
          </FormField>
          <ActionButton action={{ pending: false, busy, op: OPS.getVendorApplicationsTrack }} disabled={code.length !== 6} onClick={verify}>
            <KeyRound /> Open
          </ActionButton>
          <Button variant="ghost" disabled={busy} onClick={start}>
            Send again
          </Button>
        </div>
      )}
    </Panel>
  );
}

/**
 * @screen V-02a Application status (Design Book p5). Opens only with the applicant session: a
 * resume link from the contact email plus a code to the application mobile (no number lookup).
 */
export function StatusPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const link = params.get('t');
  const [open, setOpen] = useState(applicantSession.get() !== null);
  const track = useVendorQuery<ApplicationTrack>('getVendorApplicationsTrack', {}, open);
  const reapply = useVendorAction<ApplicationView>('postVendorApplicationsByIdReapply');
  const t = track.data;
  const editable = t !== undefined && (t.rawStatus === 'DRAFT' || t.rawStatus === 'ABANDONED' || t.rawStatus === 'RETURNED');

  return (
    <PublicLayout>
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-bold tracking-tight">Track your application</h1>
          <p className="text-sm text-muted-foreground">Five stages: submitted, documents & KYC, registry checks, decision, account set up.</p>
        </div>
        <PendingBanner screen={screenOf(SCREEN)} />

        {!open && link !== null && (
          <ResumeWithCode
            token={link}
            onOpened={() => {
              setParams({}, { replace: true });
              setOpen(true);
            }}
          />
        )}
        {!open && link === null && <AskForLink />}

        {open && (
          <>
            <Section
              screen={SCREEN}
              title="5-stage tracker"
              label={t === undefined ? 'Progress' : `Application ${t.applicationNo}`}
              actions={t === undefined ? undefined : <Pill tone={STATUS[t.status].tone}>{STATUS[t.status].label}</Pill>}
              state={track}
            >
              {(d) => (
                <div className="space-y-4">
                  <StepTracker steps={d.stages} />
                  {d.returnNote !== null && <p className="rounded-xl bg-warning/10 px-3 py-2 text-sm text-warning">{d.returnNote}</p>}
                  {d.decisionReason !== null && <p className="rounded-xl bg-danger/10 px-3 py-2 text-sm text-danger">{d.decisionReason}</p>}
                  {editable && (
                    <Button asChild variant="outline">
                      <Link to={`${d.rawStatus === 'RETURNED' ? '/apply/documents' : '/apply'}?draft=${encodeURIComponent(d.applicationId)}`}>Continue the application</Link>
                    </Button>
                  )}
                  {d.status === 'APPROVED' && (
                    <p className="flex items-center gap-2 rounded-xl bg-success/10 px-3 py-2 text-sm text-success">
                      <CheckCircle2 className="size-4" /> Approved: the sign-in invitation is on its way to the contact email.
                      <Link to="/sign-in" className="ml-auto font-medium underline">
                        Sign in
                      </Link>
                    </p>
                  )}
                </div>
              )}
            </Section>

            <div className="grid gap-5 lg:grid-cols-2">
              <Section screen={SCREEN} title="Registry checks" hint="MCA, GST portal, CDSCO / State licensing" state={track} bodyClassName="px-0 py-0 sm:px-0">
                {(d) => <DataTable columns={CHECKS} rows={d.registryChecks} rowKey={(r) => `${r.check}-${r.checkedAt ?? ''}`} empty={<EmptyState compact title="No checks run yet" />} />}
              </Section>

              <Section screen={SCREEN} title="Returned document card" label="Documents sent back" state={track}>
                {(d) =>
                  d.returned.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Nothing sent back.</p>
                  ) : (
                    <ul className="-my-3 divide-y">
                      {d.returned.map((r) => (
                        <ReturnedDocument key={r.docId} appId={d.applicationId} doc={r} onDone={() => void track.refetch()} />
                      ))}
                    </ul>
                  )
                }
              </Section>
            </div>

            <Section screen={SCREEN} title="Apply again" state={track}>
              {(d) =>
                d.status !== 'REJECTED' ? (
                  <p className="text-sm text-muted-foreground">Open only when an application is rejected.</p>
                ) : (
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="text-sm text-muted-foreground">Start a new application with your earlier answers filled in.</p>
                    <ActionButton
                      action={reapply}
                      onClick={() =>
                        void reapply
                          .run({ params: { id: d.applicationId } })
                          .then((r) => {
                            reapply.reset();
                            void navigate(`/apply?draft=${encodeURIComponent(r.applicationId)}`);
                          })
                          .catch((e: unknown) => toast.error(errorMessage(e)))
                      }
                    >
                      <RotateCcw /> Apply again
                    </ActionButton>
                  </div>
                )
              }
            </Section>
          </>
        )}
        {!open && (
          <p className="text-center text-sm text-muted-foreground">
            No application yet?{' '}
            <Button asChild variant="link" className="h-auto p-0">
              <Link to="/apply">Apply to supply FarmX</Link>
            </Button>
          </p>
        )}
      </div>
    </PublicLayout>
  );
}
