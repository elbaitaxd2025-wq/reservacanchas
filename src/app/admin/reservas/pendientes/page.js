'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';   // ← Agregado
import { supabase } from '@/lib/supabase';

export default function ReservasPendientes() {
  const router = useRouter();   // ← Agregado

  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cargarPendientes = async () => {
      const { data: reservasData, error } = await supabase
        .from('reservas')
        .select('*')
        .eq('estado', 'pendiente')
        .order('fecha', { ascending: true });

      if (error) {
        console.error("Error:", error);
      } else {
        // Traer nombres de usuarios
        if (reservasData?.length > 0) {
          const userIds = [...new Set(reservasData.map(r => r.usuario_id))];
          
          const { data: usuariosData } = await supabase
            .from('usuarios')
            .select('usuarios_id, nombre, email')
            .in('usuarios_id', userIds);

          const reservasConUsuario = reservasData.map(reserva => {
            const usuario = usuariosData?.find(u => u.usuarios_id === reserva.usuario_id);
            return { 
              ...reserva, 
              usuario: usuario || { nombre: 'Sin nombre', email: '' } 
            };
          });

          setReservas(reservasConUsuario);
        } else {
          setReservas(reservasData || []);
        }
      }
      setLoading(false);
    };

    cargarPendientes();
  }, []);

  const confirmarReserva = async (id) => {
    if (!confirm("¿Confirmar esta reserva?")) return;

    const { error } = await supabase
      .from('reservas')
      .update({ estado: 'confirmada' })
      .eq('reservas_id', id);

    if (error) {
      alert("Error al confirmar la reserva");
    } else {
      alert("Reserva confirmada correctamente");
      setReservas(reservas.filter(r => r.reservas_id !== id));
    }
  };

  if (loading) return <div className="p-10 text-center text-xl">Cargando reservas pendientes...</div>;

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      
      {/* Botón Volver - Estilo consistente */}
      <button
        onClick={() => router.back()}
        className="mb-8 w-fit bg-white/90 hover:bg-white text-black px-6 py-3 rounded-2xl font-semibold flex items-center gap-2 transition shadow-md"
      >
        ← Volver
      </button>

      <h1 className="text-3xl font-bold mb-8 text-gray-900">Reservas Pendientes</h1>

      {reservas.length === 0 ? (
        <p className="text-center text-gray-500 py-20 text-xl">No hay reservas pendientes en este momento.</p>
      ) : (
        <div className="space-y-4">
          {reservas.map((reserva) => (
            <div key={reserva.reservas_id} className="bg-white p-6 rounded-2xl shadow">
              <div className="flex justify-between items-start">
                <div className="text-gray-900">
                  <p className="font-semibold text-lg">Reserva #{reserva.reservas_id}</p>
                  
                  <p className="mt-2">
                    <strong>Usuario:</strong> {reserva.usuario?.nombre || 'Sin nombre'}
                    <span className="text-gray-600 text-sm ml-2">({reserva.usuario?.email})</span>
                  </p>

                  <p><strong>Cancha ID:</strong> {reserva.cancha_id}</p>
                  <p><strong>Fecha:</strong> {reserva.fecha} | <strong>Hora:</strong> {reserva.horario}</p>
                </div>

                <button
                  onClick={() => confirmarReserva(reserva.reservas_id)}
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-medium transition"
                >
                  Confirmar Reserva
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}