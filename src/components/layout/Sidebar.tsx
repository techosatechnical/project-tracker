'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/firebase/auth';
import { LayoutDashboard, GraduationCap, FolderKanban, Calendar, LogOut, Plus, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Schools', href: '/schools', icon: GraduationCap },
  { name: 'Projects', href: '/projects', icon: FolderKanban, hasAdd: true },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();

  const filteredNavItems = user?.role === 'Admin' 
    ? [...navItems, { name: 'Users', href: '/users', icon: Users }] 
    : navItems;

  return (
    <div className="flex flex-col h-full bg-white/60 backdrop-blur-2xl border-r border-slate-200/50">
      <div className="p-6 flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900 hidden md:block">Project Tracker</h1>
        <Link
          href="/calendar"
          className={cn(
            "hidden md:flex p-2 rounded-xl transition-all duration-200 text-slate-500 hover:bg-white hover:text-indigo-600 hover:shadow-sm",
            pathname.startsWith('/calendar') && "bg-blue-600 text-white shadow-md shadow-blue-600/20 hover:bg-blue-600 hover:text-white"
          )}
          title="Calendar"
        >
          <Calendar className="h-5 w-5" />
        </Link>
      </div>

      <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
        {filteredNavItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <div key={item.name} className="flex items-center gap-1">
              <Link
                href={item.href}
                className={cn(
                  'flex items-center px-3 py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 flex-1',
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                    : 'text-slate-600 hover:bg-white hover:text-slate-900 hover:shadow-sm'
                )}
              >
                <item.icon
                  className={cn('mr-3 h-5 w-5 transition-colors', isActive ? 'text-white' : 'text-slate-400')}
                  aria-hidden="true"
                />
                {item.name}
              </Link>
              {item.hasAdd && (
                <Link
                  href={`${item.href}/new`}
                  className={cn(
                    'p-2.5 rounded-xl transition-all duration-200 shrink-0 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 hover:shadow-sm',
                    pathname === `${item.href}/new` && "bg-indigo-600 text-white shadow-md shadow-indigo-600/20 hover:bg-indigo-700"
                  )}
                  title={`Add ${item.name}`}
                >
                  <Plus className="h-4 w-4" />
                </Link>
              )}
            </div>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200">
        <div className="flex items-center mb-4 px-2">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-900 truncate">{user?.name}</p>
            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
          </div>
        </div>
        <Button
          variant="outline"
          className="w-full justify-start hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors"
          onClick={() => signOut()}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign out
        </Button>
      </div>
    </div>
  );
}
