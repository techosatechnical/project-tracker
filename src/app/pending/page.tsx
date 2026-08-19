'use client';

import { useAuth } from '@/lib/firebase/auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Clock, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';

export default function PendingPage() {
  const { user, loading, signOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (!loading && user?.status === 'approved') {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  const handleSignOut = async () => {
    await signOut();
  };

  if (loading || !user) {
    return null;
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-indigo-100/40 via-slate-50 to-white relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-slate-200/[0.04] bg-position-[bottom_1px_center] mask-[linear-gradient(to_bottom,transparent,black)]"></div>
      
      <div className="relative z-10 flex flex-col items-center w-full px-4">
        <Card className="w-full max-w-105 border-0 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)] bg-white/80 backdrop-blur-3xl ring-1 ring-slate-200/50">
          <CardContent className="flex flex-col p-8 space-y-6 items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 mb-2">
              <Clock className="h-8 w-8 text-amber-600" />
            </div>
            
            <div className="space-y-2">
              <h2 className="text-2xl font-semibold text-slate-800 tracking-tight">Approval Pending</h2>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">
                Your account is currently waiting for administrator approval. You will be able to access the dashboard once an admin approves your request.
              </p>
            </div>

            <Button onClick={handleSignOut} variant="outline" className="w-full h-12 text-base mt-4">
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
