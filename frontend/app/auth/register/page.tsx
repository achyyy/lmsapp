'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BookOpen, Mail, Lock, User } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '@/components/common/Button';
import { register } from '@/lib/auth';
import ThemeToggle from '@/components/common/ThemeToggle';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      toast.success('Welcome to LearnPath!');
      router.push('/');
    } catch (err: unknown) {
      const axErr = err as { response?: { data?: { errors?: Record<string, string[]>; message?: string } } };
      if (axErr.response?.data?.errors) {
        setErrors(axErr.response.data.errors);
      } else {
        toast.error(axErr.response?.data?.message || 'Registration failed. Try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-56px)] flex items-center justify-center px-4 py-12 page-enter">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3"
            style={{ background: 'var(--accent-primary)' }}>
            <BookOpen size={22} color="white" />
          </div>
          <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Create your account</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Join LearnPath and start learning today</p>
        </div>

        {/* Card */}
        <div className="card p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label block mb-1.5">Full Name</label>
              <div className="relative">
                <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                <input
                  type="text" placeholder="John Doe" className="input pl-9"
                  value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              {errors.name && <p className="text-xs mt-1" style={{ color: 'var(--error)' }}>{errors.name[0]}</p>}
            </div>

            <div>
              <label className="label block mb-1.5">Email</label>
              <div className="relative">
                <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                <input
                  type="email" placeholder="you@example.com" className="input pl-9"
                  value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              {errors.email && <p className="text-xs mt-1" style={{ color: 'var(--error)' }}>{errors.email[0]}</p>}
            </div>

            <div>
              <label className="label block mb-1.5">Password</label>
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                <input
                  type="password" placeholder="At least 8 characters" className="input pl-9"
                  value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>
              {errors.password && <p className="text-xs mt-1" style={{ color: 'var(--error)' }}>{errors.password[0]}</p>}
            </div>

            <Button type="submit" variant="primary" className="w-full mt-2" loading={loading}>
              Create Account
            </Button>
          </form>

          <p className="text-center text-xs mt-5" style={{ color: 'var(--text-muted)' }}>
            Already have an account?{' '}
            <Link href="/auth/login" className="font-semibold" style={{ color: 'var(--accent-primary)' }}>
              Sign in
            </Link>
          </p>
        </div>

        <div className="flex justify-center mt-4">
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}
