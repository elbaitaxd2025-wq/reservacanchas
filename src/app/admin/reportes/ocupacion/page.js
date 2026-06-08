'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function ReporteOcupacionPage() {
  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    obtenerReservas();
  }, []);

  async function obtenerReservas() {
    const { data, error } = await supabase
      .from('reservas')
      .select('reservas_id, fecha, horario, cancha_id, estado');

    if (error) {
      console.log(error);
      setReservas([]);
    } else {
      setReservas(data || []);
    }

    setLoading(false);
  }

  if (loading) {
    return (
      <p className="p-10 text-black">
        Cargando reporte de ocupaci�n...
      </p>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-10 text-black">
      <h1 className="text-4xl font-bold mb-8">
        Reporte de Ocupaci�n
      </h1>

      <div className="bg-white rounded-2xl shadow overflow-hidden">
        <table className="w-full text-black">
          <thead className="bg-gray-200">
            <tr>
              <th className="p-4 text-left">ID Reserva</th>
              <th className="p-4 text-left">Fecha</th>
              <th className="p-4 text-left">Horario</th>
              <th className="p-4 text-left">Cancha</th>
              <th className="p-4 text-left">Estado</th>
            </tr>
          </thead>
          <tbody>
            {reservas.map((reserva) => (
              <tr key={reserva.reservas_id} className="border-t">
                <td className="p-4">{reserva.reservas_id}</td>
                <td className="p-4">{reserva.fecha}</td>
                <td className="p-4">{reserva.horario}</td>
                <td className="p-4">{reserva.cancha_id}</td>
                <td className="p-4">{reserva.estado}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
