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

    <nav className="w-full bg-blue-700 text-white shadow-xl">

      <div className="max-w-7xl mx-auto flex justify-between items-center px-8 py-8">

        {/* LOGO */}

        <Link
          href="/"
          className="text-3xl font-bold leading-tight"
        >

          Reserva De Canchas Sintéticas
          <br />
          de la Ciudad de Riberalta

        </Link>

        {/* MENU */}

        <div className="flex items-center gap-6">

          {user && (

            user.role === 'admin' ? (

              <Link
                href="/admin"
                className="hover:text-blue-200 transition font-semibold text-lg"
              >
                Panel Admin
              </Link>

            ) : (

              <Link
                href="/user"
                className="hover:text-blue-200 transition font-semibold text-lg"
              >
                Mi Panel
              </Link>

            )

          )}

          {/* BOTON SALIR */}

          {user && (

            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 px-6 py-3 rounded-xl font-bold transition"
            >

              Salir

            </button>

          )}

        </div>

      </div>

    </nav>

  );
}