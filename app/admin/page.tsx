import type { Metadata } from 'next';
import AdminPanel from '@/components/admin/AdminPanel';

export const metadata: Metadata = {
  title: 'Admin',
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div id="after-film" className="theme-light relative z-10 min-h-dvh">
      <div className="frame pb-24 pt-28">
        <AdminPanel />
      </div>
    </div>
  );
}
