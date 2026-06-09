'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

export default function ReservasDuenoPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      cargarReservas();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function cargarReservas() {
    try {
      setLoading(true);

      // Obtener ID del dueño
      const { data: usuarioDB, error: usuarioError } = await supabase
        .from('usuarios')
        .select('usuarios_id')
        .eq('email', user.email)
        .single();

      if (usuarioError || !usuarioDB) {
        console.error("Error obteniendo usuario:", usuarioError);
        alert("Error: No se pudo obtener tu información");
        return;
      }

      // Obtener canchas del dueño
      const { data: canchas, error: canchasError } = await supabase
        .from('canchas')
        .select('canchas_id, nombre')
        .eq('usuario_id', usuarioDB.usuarios_id);

      if (canchasError) {
        console.error("Error obteniendo canchas:", canchasError);
        return;
      }

      if (!canchas || canchas.length === 0) {
        setReservas([]);
        return;
      }

      const canchaIds = canchas.map(c => c.canchas_id);

      // ✅ CONSULTA CORREGIDA con foreign key explícito
      const { data: reservasData, error: reservasError } = await supabase
        .from('reservas')
        .select(`
          *,
          usuarios!usuario_id (
            nombre,
            telefono
          )
        `)
        .in('cancha_id', canchaIds)
        .order('fecha', { ascending: false });

      if (reservasError) {
        console.error("Error cargando reservas:", reservasError);
        alert("Error al cargar reservas: " + reservasError.message);
        return;
      }

      const reservasConCancha = reservasData.map(reserva => ({
        ...reserva,
        nombreCancha: canchas.find(c => c.canchas_id === reserva.cancha_id)?.nombre || 'Cancha'
      }));

      setReservas(reservasConCancha);
    } catch (error) {
      console.error("Error general:", error);
      alert("Ocurrió un error inesperado");
    } finally {
      setLoading(false);
    }
  }

  async function actualizarEstado(id, estado) {
    const { error } = await supabase
      .from('reservas')
      .update({ estado })
      .eq('reservas_id', id);

    if (error) {
      alert('Error al actualizar');
      console.error(error);
      return;
    }

    cargarReservas();
  }

  async function eliminarReserva(id) {
    const { error } = await supabase
      .from('reservas')
      .delete()
      .eq('reservas_id', id);

    if (error) {
      alert('Error al eliminar la reserva');
    } else {
      cargarReservas();
    }
  }

  if (loading) {
    return (
      <div className="p-10">
        <h2>Cargando reservas...</h2>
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

      <h1 className="text-3xl font-bold mb-8">
        Reservas de Mis Canchas
      </h1>

      {reservas.length === 0 ? (
        <div className="bg-white p-8 rounded-xl shadow">
          <p>No existen reservas.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reservas.map((r) => (
            <div
              key={r.reservas_id}
              className="bg-white rounded-xl shadow p-5"
            >
              <h3 className="text-xl font-bold">{r.nombreCancha}</h3>

              <div className="mt-3 space-y-1 text-gray-700">
                <p><strong>Cliente:</strong> {r.usuarios?.nombre || 'Sin nombre'}</p>
                <p><strong>Teléfono:</strong> {r.usuarios?.telefono || 'No registrado'}</p>
                <p><strong>Fecha:</strong> {r.fecha}</p>
                <p><strong>Horario:</strong> {r.horario}</p>
                <p><strong>Estado:</strong> <span className="capitalize font-medium">{r.estado}</span></p>
              </div>

              <div className="flex flex-wrap gap-3 mt-5">
                <button
                  onClick={() => actualizarEstado(r.reservas_id, 'confirmada')}
                  disabled={r.estado === 'confirmada'}
                  className={`px-6 py-2.5 rounded-lg text-white font-medium transition ${
                    r.estado === 'confirmada'
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-green-600 hover:bg-green-700'
                  }`}
                >
                  {r.estado === 'confirmada' ? '✅ Confirmado' : 'Confirmar'}
                </button>

                <button
                  onClick={() => {
                    if (confirm(`¿Cancelar y eliminar esta reserva?`)) {
                      eliminarReserva(r.reservas_id);
                    }
                  }}
                  className="bg-red-600 hover:bg-red-700 text-white px-6 py-2.5 rounded-lg font-medium transition"
                >
                  Cancelar y Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}