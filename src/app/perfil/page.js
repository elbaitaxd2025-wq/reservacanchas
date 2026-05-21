'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

export default function Perfil() {
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
  });

  // Cargar datos del usuario
  useEffect(() => {
    if (user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormData({
        nombre: user.nombre || user.email?.split('@')[0] || '',
        email: user.email || '',
      });
    }
  }, [user]);

  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Perfil actualizado (próximamente conectado con Supabase)");
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-6">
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

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-4 rounded-xl transition"
            >
              Guardar Cambios
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}