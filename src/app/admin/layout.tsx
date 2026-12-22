import type { ReactNode } from 'react';
import './admin.css';

export const metadata = { title: 'Quản trị · Kỷ niệm', robots: { index: false } };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return children;
}
