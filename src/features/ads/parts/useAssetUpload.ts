import { useCallback, useRef } from 'react';

import { uploadCreative, type UploadOptions } from '@/api/upload';
import type { FileRule } from '@/lib/files';
import { IMAGE_MAX_BYTES, MB } from '@/lib/files';

/** Ad pictures: compressed in the browser, public by nature (farmers see them). */
export const CREATIVE_RULE: FileRule = { kinds: ['image'], maxBytes: { image: IMAGE_MAX_BYTES }, maxSide: 2400, recommended: '1200×628' };
/** MP4 for video placements; the server checks length against the template limits. */
export const VIDEO_RULE: FileRule = { kinds: ['video'], maxBytes: { video: 50 * MB } };

/**
 * Upload for FileUpload (it keeps URLs): remembers the signed receipt of each URL, which the
 * brand kit and renditions send instead of the URL (receipts last 1 h, so save soon after).
 */
export function useAssetUpload() {
  const receipts = useRef(new Map<string, string>());
  const upload = useCallback(async (file: File, o: UploadOptions) => {
    const { url, receipt } = await uploadCreative(file, o);
    receipts.current.set(url, receipt);
    return url;
  }, []);
  const receiptOf = useCallback((url: string) => receipts.current.get(url), []);
  return { upload, receiptOf };
}
