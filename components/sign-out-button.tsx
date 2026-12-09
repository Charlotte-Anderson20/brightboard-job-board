'use client';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
export function SignOutButton() {
  const router = useRouter();
  return (
    <button
      className="btn btn-outline btn-small"
      onClick={async () => {
        await createClient().auth.signOut();
        router.push('/');
      }}
    >
      Sign out
    </button>
  );
}
