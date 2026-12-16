import { Paperclip, Send, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';

import { errorMessage } from '@/api/errors';
import { uploadDocument } from '@/api/upload';
import { useVendorAction } from '@/api/vendor';
import { FormField } from '@/components/common/FormField';
import { ActionButton } from '@/components/data/ActionButton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet } from '@/components/ui/sheet';
import { DOC_ACCEPT } from '@/lib/files';

import type { CatalogueItem } from '../types';

/** Reason codes vendor-service accepts for #53. */
const REASONS = [
  ['WRONG_VALUE', 'The value is wrong'],
  ['MISSING_VALUE', 'The value is missing'],
  ['REGULATORY_UPDATE', 'Regulatory or label update'],
  ['PACK_CHANGE', 'Pack or packaging changed'],
  ['SPELLING', 'Spelling or formatting'],
  ['OTHER', 'Other'],
] as const;

/** Ask FarmX to change one field (API #53): the value it should be, a reason and optional evidence. */
export function CorrectionSheet({ item, field, onClose, onSent }: { item: CatalogueItem; field: string; onClose: () => void; onSent: () => void }) {
  const send = useVendorAction('postVendorCatalogueItemsByIdCorrections');
  const [fieldKey, setFieldKey] = useState(field);
  const [value, setValue] = useState('');
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const current = item.fields.find((f) => f.key === fieldKey);
  const close = () => {
    send.reset();
    onClose();
  };
  const submit = async () => {
    setUploading(file !== null);
    try {
      const receipt = file === null ? null : (await uploadDocument(file, 'vendor_document')).receipt;
      await send.run({ params: { id: item.itemId }, body: { fieldKey, requested: value.trim(), reasonCode: reason, note: note.trim() === '' ? null : note.trim(), receipt } });
      send.reset();
      toast.success('Sent to the FarmX catalogue team');
      onSent();
    } finally {
      setUploading(false);
    }
  };

  return (
    <Sheet
      open
      onOpenChange={(o) => !o && close()}
      title="Request a correction"
      description={`${item.name} · ${item.pack}`}
      footer={
        <ActionButton
          action={{ ...send, busy: send.busy || uploading }}
          className="w-full"
          disabled={value.trim() === '' || reason === '' || value.trim() === (current?.value ?? '')}
          onClick={() => void submit().catch((e: unknown) => toast.error(errorMessage(e)))}
        >
          <Send /> Send correction
        </ActionButton>
      }
    >
      <div className="space-y-4">
        <FormField id="cor-field" label="Field" required>
          <select id="cor-field" value={fieldKey} onChange={(e) => setFieldKey(e.target.value)} className="field-input">
            {item.fields.map((f) => (
              <option key={f.key} value={f.key}>
                {f.label}
              </option>
            ))}
          </select>
        </FormField>
        <p className="rounded-xl bg-surface-muted px-3 py-2 text-sm">
          <span className="text-muted-foreground">Now: </span>
          {current?.value ?? '—'}
        </p>
        <FormField id="cor-value" label="Correct value" required>
          <Input id="cor-value" value={value} maxLength={2000} onChange={(e) => setValue(e.target.value)} />
        </FormField>
        <FormField id="cor-reason" label="Reason" required>
          <select id="cor-reason" value={reason} onChange={(e) => setReason(e.target.value)} className="field-input">
            <option value="">Choose…</option>
            {REASONS.map(([code, label]) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </select>
        </FormField>
        <FormField id="cor-note" label="Note for FarmX">
          <Input id="cor-note" value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} placeholder="e.g. new label from March 2027" />
        </FormField>
        <div className="space-y-1.5">
          <p className="text-sm font-medium">Evidence file</p>
          <input
            ref={picker}
            type="file"
            hidden
            accept={DOC_ACCEPT}
            onChange={(e) => {
              setFile(e.target.files?.[0] ?? null);
              e.target.value = '';
            }}
          />
          {file === null ? (
            <Button type="button" size="sm" variant="outline" onClick={() => picker.current?.click()}>
              <Paperclip /> Attach label, certificate or letter
            </Button>
          ) : (
            <p className="flex items-center gap-2 text-sm">
              <Paperclip className="size-4 text-muted-foreground" /> <span className="truncate">{file.name}</span>
              <Button type="button" size="sm" variant="ghost" aria-label="Remove file" onClick={() => setFile(null)}>
                <X />
              </Button>
            </p>
          )}
          <p className="text-xs text-muted-foreground">PDF or photo, kept private for the FarmX catalogue team.</p>
        </div>
      </div>
    </Sheet>
  );
}
