'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function ReservasPage() {
  const router = useRouter();

  const [canchas, setCanchas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function cargarCanchas() {
      const { data, error } = await supabase
        .from('canchas')
        .select(`
          *,
          cancha_imagenes (
            imagen_id,
            imagen_url
          )
        `)
        .eq('estado', true)
        .order('nombre');

      if (error) {
        console.log(error);
      } else {
        setCanchas(data || []);
      }

      setLoading(false);
    }

    cargarCanchas();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-black text-2xl">
          Cargando canchas...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto px-6 py-8">
        
        {/* Botón Volver */}
        <button
          onClick={() => router.back()}
          className="mb-8 w-fit bg-white/90 hover:bg-white text-black px-6 py-3 rounded-2xl font-semibold flex items-center gap-2 transition shadow-md"
        >
          ← Volver
        </button>

        <h1 className="text-4xl font-bold text-black mb-10">
          Reservar Cancha
        </h1>

        {/* TARJETAS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {canchas.map((cancha) => (
            <div
              key={cancha.canchas_id}
              onClick={() =>
                router.push(`/reservas/${cancha.canchas_id}`)
              }
              className="bg-white rounded-2xl overflow-hidden shadow-lg cursor-pointer hover:shadow-2xl hover:scale-[1.02] transition"
            >
              {/* IMAGEN */}
              <div className="relative w-full h-64 bg-black">
                <Image
                  src={
                    cancha.cancha_imagenes?.[0]?.imagen_url ||
                    'https://via.placeholder.com/600x400'
                  }
                  alt={cancha.nombre}
                  sizes="(max-width: 768px) 100vw, 33vw"
                  fill
                  className="object-cover"
                />
              </div>

              {/* INFO */}
              <div className="p-5">
                <h2 className="text-2xl font-bold text-black">
                  {cancha.nombre}
                </h2>

                <p className="text-gray-700 mt-2 line-clamp-2">
                  {cancha.descripcion}
                </p>

                <p className="text-green-600 text-2xl font-bold mt-4">
                  Bs. {cancha.precio}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}