'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';

export default function CanchasPage() {
  const { user } = useAuth();
  const [canchas, setCanchas] = useState([]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    if (user) fetchCanchas();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function fetchCanchas() {
    const { data } = await supabase
      .from('canchas')
      .select('*')
      .eq('usuario_id', user.id)
      .order('created_at', { ascending: false });

    setCanchas(data || []);
  }

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Mis Canchas</h1>
        <Link
          href="/dueno/canchas/nueva"
          className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700"
        >
          + Nueva Cancha
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {canchas.map((cancha) => (
          <div key={cancha.canchas_id} className="bg-white p-6 rounded-xl shadow">
            <h3 className="text-xl font-semibold">{cancha.nombre}</h3>
            <p className="text-gray-600">{cancha.tipo} • ${cancha.precio_hora}/hora</p>
            <p className="text-sm text-gray-500 mt-2">{cancha.ubicacion}</p>

            <div className="mt-4 flex gap-3">
              <Link
                href={`/dueno/canchas/editor/${cancha.canchas_id}`}
                className="flex-1 text-center bg-blue-600 text-white py-2 rounded-lg"
              >
                Editar
              </Link>
              <button
                onClick={() => {/* agregar eliminar */}}
                className="flex-1 text-center bg-red-600 text-white py-2 rounded-lg"
              >
                Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}