'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

export default function MisReservas() {
  const { user } = useAuth();
  const router = useRouter();

  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      console.log("No hay usuario logueado");
      return;
    }

    console.log("Usuario actual:", user.id);

    const cargarReservas = async () => {
      const { data, error } = await supabase
        .from('reservas')
        .select('*')                    // Primero cargamos sin join para probar
        .eq('usuario_id', user.id)
        .order('fecha', { ascending: false });

      if (error) {
        console.error("Error cargando reservas:", error);
        alert("Error: " + error.message);
      } else {
        console.log("Reservas encontradas:", data);
        setReservas(data || []);
      }
      setLoading(false);
    };

    cargarReservas();
  }, [user]);

  const cancelarReserva = async (id) => {
    if (!confirm("¿Cancelar esta reserva?")) return;

    const { error } = await supabase
      .from('reservas')
      .update({ estado: 'cancelada' })
      .eq('reservas_id', id);

    if (error) alert("Error: " + error.message);
    else {
      alert("Reserva cancelada");
      setReservas(reservas.filter(r => r.reservas_id !== id));
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-2xl">Cargando reservas...</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-6">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold">Mis Reservas</h1>
          <button
            onClick={() => router.push('/reservas')}
            className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700"
          >
            + Nueva Reserva
          </button>
        </div>

        {reservas.length === 0 ? (
          <div className="bg-white rounded-2xl shadow p-16 text-center">
            <p className="text-xl text-gray-500">Aún no tienes reservas realizadas.</p>
            <button
              onClick={() => router.push('/reservas')}
              className="mt-6 bg-blue-600 text-white px-8 py-3 rounded-xl hover:bg-blue-700"
            >
              Hacer mi primera reserva
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {reservas.map((reserva) => (
              <div key={reserva.reservas_id} className="bg-white rounded-2xl shadow p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-2xl font-bold">Reserva #{reserva.reservas_id}</h3>
                    <p className="text-gray-600 mt-2">
                      Fecha: {reserva.fecha} | Hora: {reserva.horario}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">Cancha ID: {reserva.cancha_id}</p>
                  </div>

                  <div className="text-right">
                    <span className="px-5 py-2 bg-yellow-100 text-yellow-700 rounded-full text-sm font-semibold">
                      {reserva.estado}
                    </span>
                    <br />
                    {reserva.estado !== 'cancelada' && (
                      <button
                        onClick={() => cancelarReserva(reserva.reservas_id)}
                        className="mt-3 text-red-600 hover:text-red-700 text-sm"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}