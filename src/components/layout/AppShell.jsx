import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Sidebar from './Sidebar.jsx';
import RightSidebar from './RightSidebar.jsx';
import BottomNav from './BottomNav.jsx';
import CategoryPills from './CategoryPills.jsx';
import CreateSheet from './CreateSheet.jsx';
import PostComposerModal from '../feed/PostComposerModal.jsx';

export default function AppShell() {
  const { pathname } = useLocation();
  const showRight = pathname === '/' || pathname.startsWith('/u/');
  const showPills = ['/', '/explore', '/services', '/jobs'].includes(pathname);

  return (
    <div className="min-h-screen">
      <Navbar />
      {showPills && <div className="lg:hidden"><CategoryPills /></div>}
      <div className="mx-auto max-w-7xl flex gap-6 px-3 sm:px-4 lg:px-6 pt-4 pb-24 lg:pb-10">
        <aside className="hidden lg:block w-64 shrink-0">
          <div className="sticky top-20"><Sidebar /></div>
        </aside>
        <main className={`flex-1 min-w-0 w-full mx-auto ${showRight ? 'max-w-2xl' : 'max-w-4xl'}`}>
          <Outlet />
        </main>
        {showRight && (
          <aside className="hidden xl:block w-80 shrink-0">
            <div className="sticky top-20"><RightSidebar /></div>
          </aside>
        )}
      </div>
      <BottomNav />
      <CreateSheet />
      <PostComposerModal />
    </div>
  );
}
