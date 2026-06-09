'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';   // ← Agregado
import { supabase } from '@/lib/supabase';

export default function HistorialReservasPage() {
  const router = useRouter();   // ← Agregado

  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    obtenerReservas();
  }, []);

  async function obtenerReservas() {
    const { data, error } = await supabase
      .from('reservas')
      .select(`
        reservas_id,
        fecha,
        horario,
        estado,
        usuario_id,
        cancha_id
      `);

    if (error) {
      console.log(error);
      setLoading(false);
      return;
    }

    // Obtener usuarios
    const { data: usuariosData } = await supabase
      .from('usuarios')
      .select('*');

    // Obtener canchas
    const { data: canchasData } = await supabase
      .from('canchas')
      .select('*');

    // Unir datos manualmente
    const reservasCompletas = data.map((reserva) => {
      const usuario = usuariosData.find(
        (u) => u.usuarios_id === reserva.usuario_id
      );

      const cancha = canchasData.find(
        (c) => c.canchas_id === reserva.cancha_id
      );

      return {
        ...reserva,
        usuario,
        cancha,
      };
    });

    setReservas(reservasCompletas);
    setLoading(false);
  }

  if (loading) {
    return (
      <p className="p-10 text-black">
        Cargando historial...
      </p>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-10 text-black">
      
      {/* Botón Volver - Estilo consistente */}
      <button
        onClick={() => router.back()}
        className="mb-8 w-fit bg-white/90 hover:bg-white text-black px-6 py-3 rounded-2xl font-semibold flex items-center gap-2 transition shadow-md"
      >
        ← Volver
      </button>

      <h1 className="text-4xl font-bold mb-8">
        Historial de Reservas
      </h1>

      <div className="bg-white rounded-2xl shadow overflow-hidden">
        <table className="w-full text-black">
          <thead className="bg-gray-200">
            <tr>
              <th className="p-4 text-left">Usuario</th>
              <th className="p-4 text-left">Email</th>
              <th className="p-4 text-left">Cancha</th>
              <th className="p-4 text-left">Fecha</th>
              <th className="p-4 text-left">Horario</th>
              <th className="p-4 text-left">Estado</th>
            </tr>
          </thead>

          <tbody>
            {reservas.map((reserva) => (
              <tr
                key={reserva.reservas_id}
                className="border-t"
              >
                <td className="p-4">
                  {reserva.usuario?.nombre}
                </td>

                <td className="p-4">
                  {reserva.usuario?.email}
                </td>

                <td className="p-4">
                  {reserva.cancha?.nombre}
                </td>

                <td className="p-4">
                  {reserva.fecha}
                </td>

                <td className="p-4">
                  {reserva.horario}
                </td>

                <td className="p-4">
                  <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
                    {reserva.estado}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}