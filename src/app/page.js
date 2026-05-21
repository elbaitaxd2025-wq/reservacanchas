'use client';

import LoginForm from '@/components/LoginForm';

export default function HomePage() {
  return (
    <main className="flex-1 flex items-center justify-center bg-gray-50 p-4">
      <LoginForm />
    </main>
  );
}