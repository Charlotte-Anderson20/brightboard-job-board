'use client';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
export function DeleteJobButton({ id }: { id: string }) {
  const router = useRouter();
  return (
    <button
      className="btn btn-outline"
      style={{ color: '#a34' }}
      onClick={async () => {
        if (!confirm('Delete this job listing? This cannot be undone.')) return;
        const { error } = await createClient()
          .from('jobs')
          .delete()
          .eq('id', id);
        if (!error) router.push('/dashboard');
      }}
    >
      Delete listing
    </button>
  );
}
