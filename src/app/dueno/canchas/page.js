/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';

export default function CanchasPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [canchas, setCanchas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchCanchas();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function fetchCanchas() {
    try {
      setLoading(true);

      const { data: usuarioDB, error: usuarioError } = await supabase
        .from('usuarios')
        .select('usuarios_id')
        .eq('email', user.email)
        .single();

      if (usuarioError) {
        console.error('Error obteniendo usuario:', usuarioError);
        return;
      }

      const { data, error } = await supabase
        .from('canchas')
        .select(`
          *,
          cancha_imagenes (
            imagen_id,
            imagen_url
          )
        `)
        .eq('usuario_id', usuarioDB.usuarios_id)
        .order('canchas_id', { ascending: false });

      if (error) {
        console.error('Error obteniendo canchas:', error);
        return;
      }

      setCanchas(data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  async function eliminarCancha(id) {
    const confirmar = window.confirm('¿Deseas eliminar esta cancha?');
    if (!confirmar) return;

    const { error } = await supabase
      .from('canchas')
      .delete()
      .eq('canchas_id', id);

    if (error) {
      alert('Error al eliminar');
      return;
    }

    setCanchas((prev) => prev.filter((c) => c.canchas_id !== id));
  }

  if (loading) {
    return (
      <div className="p-8">
        <p>Cargando canchas...</p>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Botón Volver */}
      <button
        onClick={() => router.back()}
        className="mb-8 w-fit bg-white/90 hover:bg-white text-black px-6 py-3 rounded-2xl font-semibold flex items-center gap-2 transition shadow-md"
      >
        ← Volver
      </button>

      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Mis Canchas</h1>

        <Link
          href="/dueno/canchas/nueva"
          className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition"
        >
          + Nueva Cancha
        </Link>
      </div>

      {canchas.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-10 text-center">
          <p className="text-gray-500">
            Aún no tienes canchas registradas.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {canchas.map((cancha) => (
            <div
              key={cancha.canchas_id}
              className="bg-white rounded-xl overflow-hidden shadow-lg"
            >
              <img
                src={
                  cancha.cancha_imagenes?.[0]?.imagen_url ||
                  '/placeholder-cancha.jpg'
                }
                sizes="(max-width: 768px) 100vw, 33vw"
                alt={cancha.nombre}
                className="w-full h-56 object-cover"
              />

              <div className="p-5">
                <h2 className="text-xl font-bold">{cancha.nombre}</h2>

                <p className="text-gray-500 mt-1">{cancha.categoria}</p>

                <p className="text-green-600 font-bold mt-2">
                  Bs. {cancha.precio}
                </p>

                <p className="text-gray-500 text-sm mt-2">
                  📍 {cancha.ubicacion}
                </p>

                <p className="text-gray-600 mt-3 line-clamp-3">
                  {cancha.descripcion}
                </p>

                <div className="grid grid-cols-2 gap-2 mt-5">
                  <Link
                    href={`/dueno/canchas/editor/${cancha.canchas_id}`}
                    className="bg-blue-600 text-white text-center py-2 rounded-lg hover:bg-blue-700 transition"
                  >
                    Editar
                  </Link>

                  <button
                    onClick={() => eliminarCancha(cancha.canchas_id)}
                    className="bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}