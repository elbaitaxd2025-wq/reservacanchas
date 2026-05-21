'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function Navbar() {

  const { user, logout } = useAuth();

  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.push('/');
  }

  return (

    <nav className="w-full bg-blue-600 text-white shadow-md">

      <div className="max-w-7xl mx-auto flex justify-between items-center px-6 py-4">

        {/* LOGO */}

        <Link
          href="/"
          className="text-2xl font-bold"
        >
          Reserva De Canchas Sinteticas de la Ciudad de Riberalta
        </Link>

        {/* MENU */}

        <div className="flex items-center gap-4">

          {user && (

            user.role === 'admin' ? (

              <Link
                href="/admin"
                className="hover:text-blue-200 transition font-medium"
              >
                Panel Admin
              </Link>

            ) : (

              <Link
                href="/user"
                className="hover:text-blue-200 transition font-medium"
              >
                Mi Panel
              </Link>

            )

          )}

          {/* BOTON SALIR */}

          {user && (

            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg font-semibold transition"
            >
              Salir
            </button>

          )}

        </div>

      </div>

    </nav>

  );
}