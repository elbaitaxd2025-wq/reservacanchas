'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function RegisterPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    password: '',
    telefono: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleRegister(e) {
    e.preventDefault();
    setError('');

    const { nombre, email, password, telefono } = formData;

    // Validaciones
    if (!nombre || !email || !password || !telefono) {
      setError('Todos los campos son obligatorios');
      return;
    }

    if (telefono.length < 8) {
      setError('El número de teléfono debe tener al menos 8 dígitos');
      return;
    }

    setLoading(true);

    try {
      // Verificar si el correo ya existe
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

      // Insertar nuevo usuario
      const { error: insertError } = await supabase
        .from('usuarios')
        .insert([
          {
            nombre,
            email,
            password,
            telefono,
            rol: 'user',
          },
        ]);

      if (insertError) {
        setError(insertError.message);
      } else {
        alert('¡Registro exitoso! Ahora puedes iniciar sesión.');
        router.push('/login');
      }
    } catch (err) {
      setError('Error inesperado al registrar');
      console.error(err);
    }

    setLoading(false);
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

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

        <form onSubmit={handleRegister} className="space-y-5">
          <div>
            <label className="block text-black font-semibold mb-2">
              Nombre Completo *
            </label>
            <input
              type="text"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              className="w-full px-4 py-4 rounded-xl border border-gray-300 text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-black font-semibold mb-2">
              Correo Electrónico *
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-4 rounded-xl border border-gray-300 text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-black font-semibold mb-2">
              Número de Teléfono *
            </label>
            <input
              type="tel"
              name="telefono"
              value={formData.telefono}
              onChange={handleChange}
              placeholder="+591 71234567"
              className="w-full px-4 py-4 rounded-xl border border-gray-300 text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Este número será visible para los dueños de cancha
            </p>
          </div>

          <div>
            <label className="block text-black font-semibold mb-2">
              Contraseña *
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-4 py-4 rounded-xl border border-gray-300 text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white py-4 rounded-xl font-bold transition"
          >
            {loading ? 'Registrando...' : 'Crear Cuenta'}
          </button>
        </form>
      </div>
    </div>
  );
}