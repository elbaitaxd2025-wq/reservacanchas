'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';        // ← Añadido
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

export default function Perfil() {
  const { user } = useAuth();
  const router = useRouter();                       // ← Añadido

  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    telefono: '',
  });

  const [loading, setLoading] = useState(false);

  // Cargar datos del usuario
  useEffect(() => {
    if (user) {
      setFormData({
        nombre: user.nombre || user.email?.split('@')[0] || '',
        email: user.email || '',
        telefono: user.telefono || '',
      });
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);

    const { error } = await supabase
      .from('usuarios')
      .update({
        nombre: formData.nombre,
        telefono: formData.telefono,
      })
      .eq('usuarios_id', user.usuarios_id || user.id);

    if (error) {
      console.error(error);
      alert('Error al actualizar el perfil');
    } else {
      alert('Perfil actualizado correctamente');
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-6">
        
        {/* Botón Volver */}
        <button
          onClick={() => router.back()}
          className="mb-8 w-fit bg-white/90 hover:bg-white text-black px-6 py-3 rounded-2xl font-semibold flex items-center gap-2 transition shadow-md"
        >
          ← Volver
        </button>

        <h1 className="text-4xl font-bold mb-8">Mi Perfil</h1>

        <div className="bg-white rounded-2xl shadow p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div>
              <label className="block text-sm font-medium mb-2">Nombre Completo</label>
              <input
                type="text"
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Correo Electrónico</label>
              <input
                type="email"
                value={formData.email}
                disabled
                className="w-full border border-gray-300 rounded-xl p-3 bg-gray-100 cursor-not-allowed"
              />
            </div>

            {/* Nuevo campo: Teléfono */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Número de Teléfono
              </label>
              <input
                type="tel"
                value={formData.telefono}
                onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                placeholder="+591 71234567"
                className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <p className="text-xs text-gray-500 mt-1">
                Solo lo verán los dueños de cancha cuando reserves
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-semibold py-4 rounded-xl transition"
            >
              {loading ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}