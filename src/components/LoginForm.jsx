'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {

  const router = useRouter();

  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState('');

  async function handleSubmit(e) {

    e.preventDefault();

    setError('');

    if (!email || !password) {

      setError('Completa todos los campos');
      return;
    }

    setLoading(true);

    try {

      const user = await login(email, password);

      alert("login correcto");

      window.location.href = '/admin';

      if (user.role === 'admin') {

        router.push('/admin');

      } else {

        router.push('/user');
      }

    } catch (err) {

      setError(
        err.message || 'Error al iniciar sesión'
      );

    } finally {

      setLoading(false);
    }
  }

  return (

    <div className="min-h-screen flex bg-gray-100">

      {/* IZQUIERDA */}

      <div className="hidden lg:flex lg:w-1/2 bg-blue-700 relative overflow-hidden">

        <div className="absolute inset-0 bg-black/20"></div>

        <div className="relative z-10 flex flex-col justify-center px-16 text-white">

          <h1 className="text-5xl font-extrabold leading-tight mb-6">

            Reserva tus canchas
            <br />
            de forma rápida

          </h1>

          <p className="text-xl text-blue-100 leading-relaxed max-w-lg">

            Gestiona reservas, horarios y pagos
            en un sistema moderno y profesional.

          </p>

        </div>

      </div>

      {/* DERECHA */}

      <div className="w-full lg:w-1/2 flex items-center justify-center bg-gray-100 px-6 py-10">

        <div className="w-full max-w-md">

          <div className="bg-white rounded-3xl shadow-2xl p-8">

            {/* LOGO */}

            <div className="flex justify-center mb-6">

              <div className="w-20 h-20 rounded-2xl bg-blue-600 flex items-center justify-center text-white text-4xl shadow-lg">
                ⚽
              </div>

            </div>

            {/* TITULO */}

            <h2 className="text-4xl font-bold text-center text-black mb-2">
              Bienvenido
            </h2>

            <p className="text-center text-gray-600 mb-8">
              Inicia sesión para continuar
            </p>

            {/* ERROR */}

            {error && (

              <div className="bg-red-100 border border-red-300 text-red-700 px-4 py-3 rounded-xl mb-6">
                {error}
              </div>

            )}

            {/* FORM */}

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >

              {/* EMAIL */}

              <div>

                <label className="block text-black font-semibold mb-2">
                  Correo Electrónico
                </label>

                <input
                  type="email"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  placeholder="correo@email.com"
                  className="w-full px-4 py-4 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500 text-black"
                  required
                />

              </div>

              {/* PASSWORD */}

              <div>

                <label className="block text-black font-semibold mb-2">
                  Contraseña
                </label>

                <div className="relative">

                  <input
                    type={
                      showPassword
                        ? 'text'
                        : 'password'
                    }
                    value={password}
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                    placeholder="••••••••"
                    className="w-full px-4 py-4 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-blue-500 text-black pr-14"
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-2xl"
                  >

                    {showPassword ? '🙈' : '👁️'}

                  </button>

                </div>

              </div>

              {/* BOTON LOGIN */}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 transition text-white py-4 rounded-xl font-bold text-lg shadow-lg disabled:bg-blue-300"
              >

                {loading
                  ? 'Ingresando...'
                  : 'Entrar al Sistema'}

              </button>

              {/* BOTON REGISTRARSE */}

              <button
                type="button"
                onClick={() => router.push('/register')}
                className="w-full bg-gray-200 hover:bg-gray-300 transition text-black py-4 rounded-xl font-bold text-lg"
              >

                Registrarse

              </button>

            </form>

            {/* FOOTER */}

            <p className="text-center text-gray-500 mt-8 text-sm">
              Sistema de Reservas Deportivas © 2026 siuuuu
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}