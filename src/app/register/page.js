'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function RegisterPage() {

  const router = useRouter();

  const [nombre, setNombre] = useState('');

  const [email, setEmail] = useState('');

  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState('');

  async function handleRegister(e) {

    e.preventDefault();

    setError('');

    if (!nombre || !email || !password) {

      setError('Completa todos los campos');
      return;
    }

    setLoading(true);

    try {

      // VERIFICAR DUPLICADOS

      const { data: existe } = await supabase
        .from('usuarios')
        .select('*')
        .eq('email', email)
        .single();

      if (existe) {

        setError('Ese correo ya está registrado');
        setLoading(false);
        return;
      }

      // INSERTAR USER

      const { error } = await supabase
        .from('usuarios')
        .insert([
          {
            nombre,
            email,
            password,
            rol: 'user',
          },
        ]);

      if (error) {

        setError(error.message);

      } else {

        alert('Usuario registrado correctamente');

        router.push('/login');
      }

    } catch (err) {

      setError('Error inesperado');

    }

    setLoading(false);
  }

  return (

    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-6">

      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-8">

        <h1 className="text-4xl font-bold text-center text-black mb-8">
          Registrarse
        </h1>

        {error && (

          <div className="bg-red-100 border border-red-300 text-red-700 px-4 py-3 rounded-xl mb-6">
            {error}
          </div>

        )}

        <form
          onSubmit={handleRegister}
          className="space-y-5"
        >

          <div>

            <label className="block text-black font-semibold mb-2">
              Nombre
            </label>

            <input
              type="text"
              value={nombre}
              onChange={(e) =>
                setNombre(e.target.value)
              }
              className="w-full px-4 py-4 rounded-xl border border-gray-300 text-black"
            />

          </div>

          <div>

            <label className="block text-black font-semibold mb-2">
              Correo
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              className="w-full px-4 py-4 rounded-xl border border-gray-300 text-black"
            />

          </div>

          <div>

            <label className="block text-black font-semibold mb-2">
              Contraseña
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              className="w-full px-4 py-4 rounded-xl border border-gray-300 text-black"
            />

          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl font-bold"
          >

            {loading
              ? 'Registrando...'
              : 'Crear Cuenta'}

          </button>

        </form>

      </div>

    </div>
  );
}