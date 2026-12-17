import { CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';

import { api } from '@/api/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import { AuthLayout } from '../parts/AuthLayout';
import { CodeInput } from '../parts/CodeInput';
import { NewPasswordForm } from '../parts/NewPasswordForm';

/**
 * @screen V-02b Accept invitation (API #2, D-79): the emailed code (48 h) and the user's own first
 * password. Then sign in, set up two-factor sign-in, and continue.
 */
export function AcceptInvitePage() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [done, setDone] = useState(false);

  if (done)
    return (
      <AuthLayout title="Account ready" subtitle="Sign in with your email and the new password.">
        <div className="space-y-4">
          <p className="flex items-center gap-2 text-sm text-success">
            <CheckCircle2 className="size-5" /> Your invitation is accepted.
          </p>
          <Button asChild size="lg" className="w-full">
            <Link to="/sign-in">Sign in</Link>
          </Button>
        </div>
      </AuthLayout>
    );

  return (
    <AuthLayout title="Accept invitation" subtitle="Enter this email and the code from your invitation, then choose a password.">
      <NewPasswordForm
        submitLabel="Accept and set password"
        before={
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="invite-email">Email</Label>
              <Input
                id="invite-email"
                type="email"
                required
                autoComplete="username"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <CodeInput label="Invitation code" value={code} onChange={setCode} />
          </div>
        }
        onSubmit={async ({ next }) => {
          await api.aux('postAuthInvitationsAccept', {
            body: { email: email.trim(), code, newPassword: next },
            anonymous: true,
          });
          setDone(true);
        }}
      />
      <p className="mt-4 text-center text-xs text-muted-foreground">
        <Link to="/sign-in" className="font-medium text-primary hover:underline">
          Back to sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
