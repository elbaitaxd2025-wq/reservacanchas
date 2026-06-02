'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import LoginForm from '@/components/LoginForm';

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [showLogin, setShowLogin] = useState(true);

  useEffect(() => {
    if (!loading) {
      if (user) {

        // ADMIN
        if (user.role === 'admin') {
          router.push('/admin');
        }

        // DUEÑO DE CANCHA
        else if (user.role === 'dueno') {
          router.push('/dueno');
        }

        // CLIENTE
        else if (user.role === 'user') {
          router.push('/user');
        }

        // CUALQUIER OTRO CASO
        else {
          router.push('/');
        }

      } else {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setShowLogin(true);
      }
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-2xl">Cargando...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <main className="flex-1 flex items-center justify-center bg-gray-50 p-4">
        <LoginForm />
      </main>
    );
  }

  return null;
}