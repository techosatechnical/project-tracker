'use client';

import { useAuth } from '@/lib/firebase/auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { ArrowRight, GraduationCap } from 'lucide-react';
import Image from 'next/image';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';

export default function LoginPage() {
  const { user, loading, signInWithGoogle } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  const handleLogin = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) {
    return null;
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-indigo-100/40 via-slate-50 to-white relative overflow-hidden">
      {/* Subtle decorative background elements */}
      <div className="absolute inset-0 bg-grid-slate-200/[0.04] bg-position-[bottom_1px_center] mask-[linear-gradient(to_bottom,transparent,black)]"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-150 h-150 bg-indigo-500/10 rounded-full blur-3xl opacity-50"></div>

      <div className="relative z-10 flex flex-col items-center w-full px-4">
        <div className="mb-8 flex h-24 w-24 items-center justify-center rounded-2xl p-2">
          <Image src="/logo.png" alt="Project Tracker Logo" width={80} height={80} className="object-contain" />
        </div>

        <div className="text-center mb-10 space-y-3">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Project Tracker</h1>
          <p className="text-lg text-slate-500 max-w-sm mx-auto">The premier management platform for schools and technical events.</p>
        </div>

        <Card className="w-full max-w-105 border-0 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)] bg-white/80 backdrop-blur-3xl ring-1 ring-slate-200/50">
          <CardContent className="flex flex-col p-8 space-y-8">
            <div className="space-y-2 text-center">
              <h2 className="text-2xl font-semibold text-slate-800 tracking-tight">Welcome Back</h2>
              <p className="text-sm text-slate-500 font-medium">Securely sign in to access your dashboard</p>
            </div>

            <Button onClick={handleLogin} size="lg" className="w-full h-12 text-base group shadow-md shadow-indigo-600/10">
              Continue with Google
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
