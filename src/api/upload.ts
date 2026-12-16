import { api, buildQuery } from './client';
import { getDemo } from './demo';
import { ApiError, toApiError } from './errors';
import { OPS } from './ops';
import { API_BASE, session, type Session } from './session';

export interface UploadOptions {
  /** 0–1 */
  onProgress?: (share: number) => void;
  signal?: AbortSignal;
  /** D-79 applicant upload ticket (no account): sent as X-Applicant-Ticket instead of a token. */
  ticket?: string;
}

export interface UploadDeps {
  xhr: () => XMLHttpRequest;
  session: Pick<Session, 'token' | 'refresh'>;
  baseUrl: string;
  timeoutMs: number;
}

/** Answer of media-service (POST /v1/upload). */
export interface Uploaded {
  key: string;
  url?: string;
  thumbUrl?: string;
  size: number;
  /** purpose=ad_creative: signed proof for ads-service. */
  receipt?: string;
}

/** File upload with progress (fetch cannot report it); token, refresh and errors as in client.ts. */
export function createUploader(deps: UploadDeps) {
  const send = (path: string, form: FormData, token: string | null, o: UploadOptions) =>
    new Promise<Response>((resolve, reject) => {
      const xhr = deps.xhr();
      const abort = () => xhr.abort();
      const done = () => o.signal?.removeEventListener('abort', abort);
      const fail = (code: string, message: string) => {
        done();
        reject(new ApiError({ status: 0, code, message }));
      };
      if (o.signal?.aborted === true) {
        fail('ABORTED', 'Upload cancelled');
        return;
      }
      xhr.open('POST', `${deps.baseUrl}${path}`);
      xhr.timeout = deps.timeoutMs;
      xhr.setRequestHeader('Accept', 'application/json');
      if (o.ticket !== undefined) xhr.setRequestHeader('X-Applicant-Ticket', o.ticket);
      else if (token !== null) xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable && e.total > 0) o.onProgress?.(e.loaded / e.total);
      };
      xhr.onload = () => {
        done();
        const headers = new Headers();
        for (const k of ['retry-after', 'x-request-id', 'content-type']) {
          const v = xhr.getResponseHeader(k);
          if (v !== null) headers.set(k, v);
        }
        resolve(new Response(xhr.responseText, { status: xhr.status, headers }));
      };
      xhr.onerror = () => fail('NETWORK', 'Cannot reach the server');
      xhr.ontimeout = () => fail('TIMEOUT', 'The upload took too long');
      xhr.onabort = () => fail('ABORTED', 'Upload cancelled');
      o.signal?.addEventListener('abort', abort);
      xhr.send(form);
    });

  return async <T>(path: string, form: FormData, o: UploadOptions = {}): Promise<T> => {
    const used = o.ticket === undefined ? deps.session.token : null;
    let res = await send(path, form, used, o);
    // One refresh, then exactly one replay: the first try was refused before the file was kept.
    if (res.status === 401 && o.ticket === undefined) res = await send(path, form, await deps.session.refresh(used), o);
    if (!res.ok) throw await toApiError(res, false);
    return ((await res.json()) as { data: T }).data;
  };
}

const upload = createUploader({
  xhr: () => new XMLHttpRequest(),
  session,
  baseUrl: API_BASE,
  timeoutMs: 180_000,
});

/**
 * Ad creative (picture or MP4) through media-service (API #146, POST /v1/upload?purpose=ad_creative):
 * answers the public URL and the signed receipt (1 h) that renditions and the brand kit take.
 * Company documents (PAN, GST, licences, invoices) never go this way: they use a private purpose.
 */
/* @part C-03 · File uploads */
export async function uploadCreative(file: File, o: UploadOptions = {}): Promise<{ url: string; receipt: string }> {
  const form = new FormData();
  form.append('file', file, file.name);
  // Demo accounts keep the picture in the browser (the gateway does not know them).
  const sample = getDemo()?.upload(file, session.token) ?? null;
  const done = await (sample ??
    upload<Uploaded>(`${OPS.postVendorCreativesAssets.live.path}${buildQuery({ purpose: 'ad_creative' })}`, form, o));
  if (done.url === undefined) throw new Error('The upload did not return a link');
  return { url: done.url, receipt: done.receipt ?? done.key };
}

/**
 * Private document (PDF / photo) through media-service (API #14, POST /v1/upload?purpose=<private>):
 * no public URL; answers the storage key and the signed receipt the owning service takes.
 */
export async function uploadDocument(file: File, purpose: string, o: UploadOptions = {}): Promise<{ key: string; receipt: string }> {
  const form = new FormData();
  form.append('file', file, file.name);
  const sample = getDemo()?.upload(file, session.token) ?? null;
  const done = await (sample ?? upload<Uploaded>(`${OPS.postFilesPresign.live.path}${buildQuery({ purpose })}`, form, o));
  if (done.receipt === undefined && sample === null) throw new Error('The upload did not return a receipt');
  return { key: done.key, receipt: done.receipt ?? done.key };
}

/**
 * D-79 applicant KYC file (no account): a 5-minute ticket from the application session, then
 * POST /v1/upload?purpose=vendor_kyc with X-Applicant-Ticket. Answers the signed receipt that
 * #28 / #30 / #33 take.
 */
export async function uploadKyc(file: File, applicationId: string, o: UploadOptions = {}): Promise<string> {
  const form = new FormData();
  form.append('file', file, file.name);
  const sample = getDemo()?.upload(file, null) ?? null;
  if (sample !== null) {
    const s = await sample;
    return s.receipt ?? s.key;
  }
  const { data } = await api.aux<{ ticket: string }>('postVendorApplicationsByIdUploadTicket', { params: { id: applicationId }, anonymous: true });
  const done = await upload<Uploaded>(`${OPS.postFilesPresign.live.path}${buildQuery({ purpose: 'vendor_kyc' })}`, form, { ...o, ticket: data.ticket });
  if (done.receipt === undefined) throw new Error('The upload did not return a receipt');
  return done.receipt;
}
