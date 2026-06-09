'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';   // ← Añadido
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

export default function Historial() {
  const { user } = useAuth();
  const router = useRouter();   // ← Añadido

  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const cargarHistorial = async () => {
      const { data, error } = await supabase
        .from('reservas')
        .select(`
          *,
          cancha:canchas(nombre, descripcion)
        `)
        .eq('usuario_id', user.id)
        .order('fecha', { ascending: false });

      if (error) console.error(error);
      else setReservas(data || []);
      
      setLoading(false);
    };

    cargarHistorial();
  }, [user]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center text-2xl">
      Cargando historial...
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-6">
        
        {/* Botón Volver */}
        <button
          onClick={() => router.back()}
          className="mb-8 w-fit bg-white/90 hover:bg-white text-black px-6 py-3 rounded-2xl font-semibold flex items-center gap-2 transition shadow-md"
        >
          ← Volver
        </button>

        <h1 className="text-4xl font-bold mb-8">Historial de Reservas</h1>

        {reservas.length === 0 ? (
          <p className="text-center text-xl text-gray-500 py-20">
            No tienes reservas en tu historial aún.
          </p>
        ) : (
          <div className="space-y-6">
            {reservas.map((reserva) => (
              <div 
                key={reserva.reservas_id} 
                className="bg-white rounded-2xl shadow p-6"
              >
                <div className="flex justify-between">
                  <div>
                    <h3 className="text-xl font-bold">{reserva.cancha?.nombre}</h3>
                    <p className="text-gray-600">{reserva.fecha} - {reserva.horario}</p>
                  </div>
                  <span className="px-5 py-2 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                    {reserva.estado}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}