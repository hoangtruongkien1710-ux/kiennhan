import { redirect } from 'next/navigation';
import { isAuthed } from '@/lib/auth';
import { listPages, loadPage } from '@/lib/db';
import Builder from './builder/Builder';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  if (!(await isAuthed())) redirect('/admin/login');
  const [state, pages] = await Promise.all([loadPage(true, ''), listPages()]);
  return <Builder initial={state} initialPages={pages} />;
}
