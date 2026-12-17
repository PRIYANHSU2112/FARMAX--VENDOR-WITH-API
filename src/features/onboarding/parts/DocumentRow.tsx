import { CheckCircle2, FileText, Trash2, TriangleAlert, Upload } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { errorMessage } from '@/api/errors';
import { uploadKyc } from '@/api/upload';
import { useVendorAction } from '@/api/vendor';
import { ActionButton } from '@/components/data/ActionButton';
import { FilePickButton } from '@/components/data/FilePickButton';
import { Pill } from '@/components/data/Pill';
import { cn } from '@/lib/cn';
import { DOC_ACCEPT } from '@/lib/files';

import type { DocumentType, UploadedDocument } from '../types';

const STATE: Record<UploadedDocument['status'], { label: string; tone: 'muted' | 'success' | 'warning' }> = {
  UPLOADED: { label: 'Waiting for review', tone: 'muted' },
  ACCEPTED: { label: 'Accepted', tone: 'success' },
  RETURNED: { label: 'Sent back', tone: 'warning' },
};

/** One checklist line: the document type, the stored file and the reviewer's verdict (no OCR). */
export function DocumentRow({
  appId,
  type,
  required,
  doc,
  locked,
  onChange,
}: {
  appId: string | null;
  type: DocumentType;
  required: boolean;
  doc: UploadedDocument | undefined;
  /** Submitted: files change only through a return (status page). */
  locked: boolean;
  onChange: () => void;
}) {
  const upload = useVendorAction<UploadedDocument>('postVendorApplicationsByIdDocuments');
  const remove = useVendorAction('deleteVendorApplicationsByIdDocumentsByDocId');
  const reupload = useVendorAction('postVendorApplicationsByIdDocumentsByDocIdReupload');
  const [sending, setSending] = useState(false);
  const fail = (e: unknown) => toast.error(errorMessage(e));
  const bad = doc !== undefined && (doc.status === 'RETURNED' || doc.problem !== null);

  const onFile = async (file: File) => {
    if (appId === null) return;
    setSending(true);
    try {
      const receipt = await uploadKyc(file, appId);
      // A file the reviewer sent back is replaced through #33 (keeps the history link).
      if (doc?.status === 'RETURNED') {
        await reupload.run({ params: { id: appId, docId: doc.docId }, body: { receipt } });
        reupload.reset();
      } else {
        await upload.run({ params: { id: appId }, body: { type: type.code, receipt } });
        upload.reset();
      }
      onChange();
    } catch (e) {
      fail(e);
    } finally {
      setSending(false);
    }
  };

  return (
    <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start">
      <span
        className={cn(
          'grid size-10 shrink-0 place-items-center rounded-xl',
          doc === undefined ? 'bg-surface-muted text-muted-foreground' : bad ? 'bg-warning/12 text-warning' : 'bg-success/12 text-success',
        )}
      >
        {doc === undefined ? <FileText className="size-5" /> : bad ? <TriangleAlert className="size-5" /> : <CheckCircle2 className="size-5" />}
      </span>
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-medium">{type.label}</p>
          {required ? <Pill tone="primary">Required</Pill> : <Pill>Where it applies</Pill>}
          {doc !== undefined && <Pill tone={STATE[doc.status].tone}>{STATE[doc.status].label}</Pill>}
        </div>
        {doc === undefined ? (
          <p className="text-sm text-muted-foreground">Not uploaded · PDF, JPG or PNG</p>
        ) : (
          <>
            <p className="truncate text-sm text-muted-foreground">{doc.fileName}</p>
            {doc.problem !== null && <p className="text-sm text-warning">{doc.problem}</p>}
            {doc.returnReason !== null && <p className="text-sm text-warning">{doc.returnReason}</p>}
          </>
        )}
      </div>
      {!locked && (
        <div className="flex shrink-0 gap-2">
          <FilePickButton
            action={{ ...upload, busy: upload.busy || reupload.busy || sending }}
            size="sm"
            variant={doc === undefined ? 'primary' : 'outline'}
            accept={DOC_ACCEPT}
            disabled={appId === null || doc?.status === 'ACCEPTED'}
            onFile={(file) => void onFile(file)}
          >
            <Upload /> {doc === undefined ? 'Upload' : 'Replace'}
          </FilePickButton>
          {doc?.status === 'UPLOADED' && (
            <ActionButton
              action={remove}
              size="sm"
              variant="ghost"
              aria-label={`Remove ${type.label}`}
              onClick={() =>
                void remove
                  .run({ params: { id: appId ?? '', docId: doc.docId } })
                  .then(() => {
                    remove.reset();
                    onChange();
                  })
                  .catch(fail)
              }
            >
              <Trash2 />
            </ActionButton>
          )}
        </div>
      )}
    </li>
  );
}
