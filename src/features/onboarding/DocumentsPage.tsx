import { ArrowLeft, BadgeCheck, FileText, Send, Upload } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';

import { errorMessage } from '@/api/errors';
import { uploadKyc } from '@/api/upload';
import { useVendorAction, useVendorQuery } from '@/api/vendor';
import { DatePicker } from '@/components/common/DatePicker';
import { FullPageState } from '@/components/common/states';
import { ActionButton } from '@/components/data/ActionButton';
import { FilePickButton } from '@/components/data/FilePickButton';
import { PendingBanner } from '@/components/data/PendingApi';
import { Pill } from '@/components/data/Pill';
import { Section } from '@/components/data/Section';
import { isoDay } from '@/components/data/dateRange';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { screenOf } from '@/config/lookup';
import { cn } from '@/lib/cn';
import { DOC_ACCEPT } from '@/lib/files';
import { formatDate } from '@/lib/format';

import { DocumentRow } from './parts/DocumentRow';
import { PublicLayout } from './PublicLayout';
import type { ApplicationView, Certification, DocumentType } from './types';

const SCREEN = 'V-01b';
const EDITABLE = new Set(['DRAFT', 'ABANDONED', 'RETURNED']);

/**
 * @screen V-01b Uploads (Design Book p4): document checklist, licences / certifications with validity,
 * badge preview, submit with consent. No OCR: a FarmX reviewer reads each file (D-79 manual fallback).
 */
export function DocumentsPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = params.get('draft');
  const app = useVendorQuery<ApplicationView>('getVendorApplicationsById', { params: { id: id ?? '-' } }, id !== null);
  const types = useVendorQuery<DocumentType[]>('getMasterDocumentTypes');
  const certify = useVendorAction<Certification>('postVendorApplicationsByIdCertifications');
  const submit = useVendorAction<ApplicationView>('postVendorApplicationsByIdSubmit');
  const [certType, setCertType] = useState('');
  const [certNo, setCertNo] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [sending, setSending] = useState(false);
  const [consent, setConsent] = useState(false);

  if (id === null)
    return (
      <PublicLayout>
        <FullPageState
          icon={FileText}
          title="Start with the application"
          text="Documents belong to an application: fill in the company details first."
          action={
            <Button asChild>
              <Link to="/apply">Start an application</Link>
            </Button>
          }
        />
      </PublicLayout>
    );

  const a = app.data;
  const docs = a?.documents ?? [];
  const certs = a?.certifications ?? [];
  const required = new Set((a?.required ?? []).map((r) => r.key));
  const docTypes = (types.data ?? []).filter((t) => t.kind === 'DOCUMENT');
  const certTypes = (types.data ?? []).filter((t) => t.kind !== 'DOCUMENT');
  const chosen = certTypes.find((t) => t.code === certType);
  const neededLicences = (a?.required ?? []).filter((r) => r.kind !== 'DOCUMENT' && !certs.some((c) => c.type === r.key && c.status !== 'RETURNED'));
  const locked = a !== undefined && !EDITABLE.has(a.status);
  const fail = (e: unknown) => toast.error(errorMessage(e));

  const addCert = async (file: File) => {
    setSending(true);
    try {
      const receipt = await uploadKyc(file, id);
      await certify.run({
        params: { id },
        body: { type: certType, receipt, ...(certNo.trim() === '' ? {} : { number: certNo.trim() }), ...(validUntil === '' ? {} : { validUntil }) },
      });
      certify.reset();
      setCertType('');
      setCertNo('');
      setValidUntil('');
      void app.refetch();
    } catch (e) {
      fail(e);
    } finally {
      setSending(false);
    }
  };

  return (
    <PublicLayout>
      <div className="space-y-6">
        <div className="space-y-1">
          <Link to={`/apply?draft=${encodeURIComponent(id)}`} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
            <ArrowLeft className="size-4" /> Back to the application
          </Link>
          <h1 className="font-display text-3xl font-bold tracking-tight">Documents and certifications</h1>
          <p className="text-sm text-muted-foreground">
            {a === undefined ? 'Upload each document once; a FarmX reviewer reads it and checks it against the registries.' : `Application ${a.applicationNo} · ${a.companyName}`}
          </p>
        </div>
        <PendingBanner screen={screenOf(SCREEN)} />
        {app.error !== null && <p className="rounded-xl bg-warning/10 px-3 py-2 text-sm text-warning">{errorMessage(app.error)}</p>}

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-5">
            <Section screen={SCREEN} title="Mandatory document checklist" label="Company documents" hint="A reviewer types and checks CIN, GSTIN and PAN from the files" state={types}>
              {() => (
                <ul className="-my-4 divide-y">
                  {docTypes.map((t) => (
                    <DocumentRow
                      key={t.code}
                      appId={id}
                      type={t}
                      required={required.has(t.code)}
                      doc={docs.find((d) => d.type === t.code)}
                      locked={locked}
                      onChange={() => void app.refetch()}
                    />
                  ))}
                </ul>
              )}
            </Section>

            <Section screen={SCREEN} title="Certifications with validity date" label="Licences and certifications" hint="Licences your categories need, plus GMP, ISO and similar (badges once verified)" state={types}>
              {() => (
                <div className="space-y-4">
                  {neededLicences.length > 0 && (
                    <p className="rounded-xl bg-warning/10 px-3 py-2 text-sm text-warning">Needed for your categories: {neededLicences.map((r) => r.label).join(', ')}</p>
                  )}
                  {!locked && (
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_160px_180px_auto] lg:items-end">
                      <label className="space-y-1.5 text-sm font-medium">
                        Licence / certification
                        <select value={certType} onChange={(e) => setCertType(e.target.value)} className="field-input font-normal">
                          <option value="">Choose…</option>
                          {certTypes.map((t) => (
                            <option key={t.code} value={t.code}>
                              {t.label}
                              {required.has(t.code) ? ' (required)' : ''}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="space-y-1.5 text-sm font-medium">
                        Number
                        <Input value={certNo} maxLength={60} onChange={(e) => setCertNo(e.target.value)} className="font-normal" />
                      </label>
                      <div className="space-y-1.5 text-sm font-medium">
                        <span>Valid until{chosen?.requiresExpiry === true ? '' : ' (if any)'}</span>
                        <DatePicker value={validUntil} onChange={setValidUntil} min={isoDay(new Date())} label="Valid until" />
                      </div>
                      <FilePickButton
                        action={{ ...certify, busy: certify.busy || sending }}
                        accept={DOC_ACCEPT}
                        disabled={certType === '' || (chosen?.requiresExpiry === true && validUntil === '')}
                        onFile={(file) => void addCert(file)}
                      >
                        <Upload /> Add file
                      </FilePickButton>
                    </div>
                  )}
                  {certs.length > 0 && (
                    <ul className="divide-y rounded-xl border">
                      {certs.map((c) => (
                        <li key={c.certId} className="flex flex-wrap items-center gap-2 px-3 py-2.5 text-sm">
                          <span className="font-medium">{c.label}</span>
                          {c.number !== null && <span className="font-mono text-xs">{c.number}</span>}
                          <span className="truncate text-muted-foreground">{c.fileName}</span>
                          {c.validUntil !== null && <span className="ml-auto text-xs text-muted-foreground">valid until {formatDate(c.validUntil)}</span>}
                          <Pill tone={c.verified ? 'success' : c.status === 'RETURNED' ? 'warning' : 'muted'}>{c.verified ? 'Verified' : c.status === 'RETURNED' ? 'Sent back' : 'Checking'}</Pill>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </Section>
          </div>

          <aside className="space-y-5">
            <Section screen={SCREEN} title="Storefront badge preview" label="Badges buyers will see" state={app}>
              {(v) =>
                v.certifications.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Add a certification to earn a badge.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {v.certifications.map((c) => (
                      <span
                        key={c.certId}
                        title={c.verified ? undefined : 'Shown once verified'}
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold',
                          c.verified ? 'border-success/30 bg-success/10 text-success' : 'border-dashed text-muted-foreground opacity-60 grayscale',
                        )}
                      >
                        <BadgeCheck className="size-4" /> {c.label}
                      </span>
                    ))}
                  </div>
                )
              }
            </Section>

            <Section screen={SCREEN} title="Submit with consent" label="Send for review" state={app}>
              {(v) =>
                locked ? (
                  <div className="space-y-3 text-sm">
                    <p className="text-muted-foreground">Submitted {v.submittedAt === null ? '' : formatDate(v.submittedAt)}: FarmX is reviewing it.</p>
                    <Button asChild variant="outline" className="w-full">
                      <Link to="/apply/status">Track the application</Link>
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4 text-sm">
                    {v.missing.length > 0 && <p className="rounded-xl bg-warning/10 px-3 py-2 text-warning">Still needed: {v.missing.join(' · ')}</p>}
                    <label className="flex items-start gap-2.5">
                      <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-4 accent-[var(--primary)]" />
                      <span className="text-muted-foreground">The documents are true copies, and FarmX may verify them with the MCA, GST and licensing registries.</span>
                    </label>
                    <ActionButton
                      action={submit}
                      className="w-full"
                      disabled={!v.canSubmit || !consent}
                      onClick={() =>
                        void submit
                          .run({ params: { id }, body: { consent: true, expectedVersion: v.version } })
                          .then(() => {
                            submit.reset();
                            void navigate('/apply/status');
                          })
                          .catch(fail)
                      }
                    >
                      <Send /> {v.status === 'RETURNED' ? 'Send back for review' : 'Submit application'}
                    </ActionButton>
                  </div>
                )
              }
            </Section>
          </aside>
        </div>
      </div>
    </PublicLayout>
  );
}
