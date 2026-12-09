
'use client';

import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export function SignOutButton() {
  const router = useRouter();

  return (
    <button
      type="button"
      className="btn btn-outline btn-small dashboard-signout-btn"
      onClick={async () => {
        await createClient().auth.signOut();
        router.push('/');
      }}
    >
      Sign out
    </button>
  );
}
