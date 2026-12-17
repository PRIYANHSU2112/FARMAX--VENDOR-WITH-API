/**
 * D-79 vendor applicant session (no account yet): vendor-service answers it in `X-Application-Token`
 * on create / reapply / resume and renews it on every answer (30 min). Kept in memory only, never in
 * storage: after a reload the applicant asks for a resume link (email + mobile code).
 */
export const APPLICANT_HEADER = 'X-Application-Token';
const PREFIX = '/v1/vendor-applications';

let token: string | null = null;

export const applicantSession = {
  get: (): string | null => token,
  set: (value: string | null): void => {
    token = value;
  },
  /** Only onboarding routes carry it. */
  appliesTo: (path: string): boolean => path.startsWith(PREFIX),
};
