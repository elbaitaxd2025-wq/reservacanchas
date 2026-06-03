'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

export default function ReservarMisCanchasPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [canchas, setCanchas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      // eslint-disable-next-line react-hooks/immutability
      cargarCanchas();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function cargarCanchas() {
    try {
      setLoading(true);

      // Buscar el usuario en tu tabla usuarios
      const { data: usuarioDB, error: usuarioError } = await supabase
        .from('usuarios')
        .select('usuarios_id')
        .eq('email', user.email)
        .single();

      if (usuarioError) {
        console.error(usuarioError);
        return;
      }

      // Traer SOLO las canchas del dueño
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
        .eq('estado', true)
        .order('nombre');

      if (error) {
        console.error(error);
        return;
      }

      setCanchas(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-2xl text-black">
        Cargando canchas...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto px-6 py-8">

        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold text-black">
            Reservar Mis Canchas
          </h1>

          <button
            onClick={() => router.push('/dueno')}
            className="bg-gray-700 text-white px-5 py-2 rounded-xl"
          >
            Volver
          </button>
        </div>

        {canchas.length === 0 ? (
          <div className="bg-white p-10 rounded-2xl shadow text-center">
            <p className="text-gray-600 text-lg">
              No tienes canchas registradas.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

            {canchas.map((cancha) => (
              <div
                key={cancha.canchas_id}
                onClick={() =>
                  router.push(`/dueno/reservar/${cancha.canchas_id}`)
                }
                className="bg-white rounded-2xl overflow-hidden shadow-lg cursor-pointer hover:shadow-2xl hover:scale-[1.02] transition"
              >
                <div className="relative w-full h-64 bg-gray-200">

                  <Image
                    src={
                      cancha.cancha_imagenes?.[0]?.imagen_url ||
                      cancha.portada_url ||
                      '/cancha-default.jpg'
                      }
                    alt={cancha.nombre}
                     sizes="(max-width: 768px) 100vw, 33vw"
                    fill
                    className="object-cover"
                  />

                </div>

                <div className="p-5">

                  <h2 className="text-2xl font-bold text-black">
                    {cancha.nombre}
                  </h2>

                  <p className="text-gray-500 mt-2">
                    {cancha.categoria}
                  </p>

                  <p className="text-green-600 text-2xl font-bold mt-3">
                    Bs. {cancha.precio}
                  </p>

                  <p className="text-gray-500 mt-2">
                    📍 {cancha.ubicacion}
                  </p>

                  <p className="text-gray-600 mt-3 line-clamp-3">
                    {cancha.descripcion}
                  </p>

                </div>
              </div>
            ))}

          </div>
        )}
      </div>
    </div>
  );
}