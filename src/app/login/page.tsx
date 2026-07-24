'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { loginAction, registerAction } from '@/actions/auth';
import { Megaphone, Lock, User, ArrowRight, UserPlus } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    const formData = new FormData(e.currentTarget);
    const action = isRegistering ? registerAction : loginAction;
    const res = await action(formData);

    if (res?.error) {
      setError(res.error);
      setIsLoading(false);
    } else {
      router.push('/dashboard');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
      <div className="card" style={{ width: '100%', maxWidth: '420px', zIndex: 10 }}>
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div style={{ display: 'inline-flex', padding: '1rem', background: 'var(--primary-accent-light)', borderRadius: '50%', marginBottom: '1.5rem', boxShadow: '0 0 20px rgba(16, 185, 129, 0.2)' }}>
            <Megaphone color="var(--primary-accent)" size={48} />
          </div>
          <h1 className="heading-1" style={{ fontSize: '2rem' }}>Startup Portal</h1>
          <p className="text-body">{isRegistering ? 'Create a new account' : 'Sign in to access your workspace'}</p>
        </div>

        {error && (
          <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#fca5a5', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '0.875rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', fontSize: '0.9rem', textAlign: 'center' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.8)', border: '1px solid rgba(0,0,0,0.1)', borderRadius: 'var(--radius-md)', padding: '0.5rem 1rem', transition: 'all 0.3s' }} className="focus-within-ring">
            <User size={20} color="var(--text-muted)" style={{ marginRight: '0.75rem' }} />
            <input 
              name="username" 
              type="text" 
              placeholder="Username" 
              required 
              style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', color: 'var(--text-main)', fontFamily: 'inherit', fontSize: '1rem', padding: '0.5rem 0' }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.8)', border: '1px solid rgba(0,0,0,0.1)', borderRadius: 'var(--radius-md)', padding: '0.5rem 1rem', transition: 'all 0.3s' }} className="focus-within-ring">
            <Lock size={20} color="var(--text-muted)" style={{ marginRight: '0.75rem' }} />
            <input 
              name="password" 
              type="password" 
              placeholder="Password" 
              required 
              style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', color: 'var(--text-main)', fontFamily: 'inherit', fontSize: '1rem', padding: '0.5rem 0' }}
            />
          </div>

          <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '0.5rem', padding: '1rem', fontSize: '1.1rem' }} disabled={isLoading}>
            {isLoading ? 'Processing...' : (isRegistering ? 'Create Account' : 'Sign In')}
            {!isLoading && <ArrowRight size={20} />}
          </button>
        </form>

        <div style={{ marginTop: '2rem', textAlign: 'center' }}>
          <p className="text-small" style={{ color: 'var(--text-muted)' }}>
            {isRegistering ? 'Already have an account?' : "Don't have an account?"}
          </p>
          <button 
            onClick={() => { setError(''); setIsRegistering(!isRegistering); }}
            className="btn-secondary" 
            style={{ width: '100%', marginTop: '0.75rem' }}
          >
            {isRegistering ? 'Sign In Instead' : 'Register Now'}
          </button>
        </div>
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        .focus-within-ring:focus-within {
          border-color: var(--primary-accent) !important;
          box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.15);
          background: #ffffff !important;
        }
      `}} />
    </div>
  );
}
