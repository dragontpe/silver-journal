import { useState } from 'react';
import Sidebar from './Sidebar';
import type { NavPage } from '../../types';

interface Props {
  children: (page: NavPage) => React.ReactNode;
}

export default function AppLayout({ children }: Props) {
  const [page, setPage] = useState<NavPage>('sessions');
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex h-full">
      <Sidebar current={page} onChange={setPage} collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      <main className="flex-1 flex flex-col overflow-hidden">
        {children(page)}
      </main>
    </div>
  );
}
