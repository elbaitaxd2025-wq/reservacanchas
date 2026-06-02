'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';

export default function NuevaCancha() {
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    nombre: '',
    tipo: 'Fútbol',
    precio_hora: '',
    ubicacion: '',
    descripcion: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase
      .from('canchas')
      .insert([{ ...form, usuario_id: user.id }]);

    if (!error) {
      router.push('/dueno/canchas');
    } else {
      alert('Error al crear la cancha');
    }
    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8">Nueva Cancha</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label>Nombre de la Cancha</label>
          <input
            type="text"
            value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            className="w-full p-3 border rounded-lg"
            required
          />
        </div>

        <div>
          <label>Tipo de Cancha</label>
          <select
            value={form.tipo}
            onChange={(e) => setForm({ ...form, tipo: e.target.value })}
            className="w-full p-3 border rounded-lg"
          >
            <option>Fútbol</option>
            <option>Básquet</option>
            <option>Pádel</option>
            <option>Vóley</option>
            <option>Tenis</option>
          </select>
        </div>

        <div>
          <label>Precio por Hora ($)</label>
          <input
            type="number"
            value={form.precio_hora}
            onChange={(e) => setForm({ ...form, precio_hora: e.target.value })}
            className="w-full p-3 border rounded-lg"
            required
          />
        </div>

        <div>
          <label>Ubicación</label>
          <input
            type="text"
            value={form.ubicacion}
            onChange={(e) => setForm({ ...form, ubicacion: e.target.value })}
            className="w-full p-3 border rounded-lg"
          />
        </div>

        <div>
          <label>Descripción</label>
          <textarea
            value={form.descripcion}
            onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
            className="w-full p-3 border rounded-lg h-32"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-green-600 text-white py-4 rounded-lg text-lg font-semibold hover:bg-green-700"
        >
          {loading ? 'Creando...' : 'Crear Cancha'}
        </button>
      </form>
    </div>
  );
}