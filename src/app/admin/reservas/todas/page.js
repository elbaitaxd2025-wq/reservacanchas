'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';   // ← Agregado
import { supabase } from '@/lib/supabase';

export default function TodasLasReservas() {
  const router = useRouter();   // ← Agregado

  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReservas = async () => {
      const { data: reservasData, error } = await supabase
        .from('reservas')
        .select('*')
        .order('fecha', { ascending: true });

      if (error) {
        console.error(error);
        setLoading(false);
        return;
      }

      if (reservasData?.length > 0) {
        const userIds = [
          ...new Set(
            reservasData.map(r => r.usuario_id)
          )
        ];

        const { data: usuariosData } = await supabase
          .from('usuarios')
          .select('usuarios_id,nombre,email')
          .in('usuarios_id', userIds);

        const reservasConUsuario = reservasData.map(
          reserva => {
            const usuario = usuariosData?.find(
              u => u.usuarios_id === reserva.usuario_id
            );

            return {
              ...reserva,
              usuario: usuario || {
                nombre: 'Sin nombre',
                email: ''
              }
            };
          }
        );

        setReservas(reservasConUsuario);
      }

      setLoading(false);
    };

    fetchReservas();
  }, []);

  // ==========================
  // FECHAS
  // ==========================

  const hoy = new Date()
    .toLocaleDateString('en-CA');

  const ayerDate = new Date();
  ayerDate.setDate(
    ayerDate.getDate() - 1
  );

  const ayer = ayerDate
    .toLocaleDateString('en-CA');

  const mananaDate = new Date();
  mananaDate.setDate(
    mananaDate.getDate() + 1
  );

  const manana = mananaDate
    .toLocaleDateString('en-CA');

  // HOY
  const reservasHoy = reservas.filter(
    r => r.fecha === hoy
  );

  // AYER
  const reservasAyer = reservas.filter(
    r => r.fecha === ayer
  );

  // PRÓXIMAS
  const reservasProximas = reservas.filter(
    r => r.fecha >= manana
  );

  // ANTERIORES
  const reservasAnteriores = reservas.filter(
    r => r.fecha < ayer
  );

  // ==========================
  // RENDER
  // ==========================

  const renderReservas = (
    titulo,
    lista
  ) => (
    <>
      {lista.length > 0 && (
        <div className="mb-10">

          <h2 className="text-2xl font-bold text-blue-600 mb-4">
            {titulo}
          </h2>

          <div className="space-y-4">

            {lista.map((reserva) => (

              <div
                key={reserva.reservas_id}
                className="bg-white p-6 rounded-2xl shadow"
              >

                <div className="flex justify-between">

                  <div className="text-black">

                    <p className="font-bold text-xl">
                      Reserva #
                      {reserva.reservas_id}
                    </p>

                    <p className="mt-2">
                      <strong>
                        Usuario:
                      </strong>{" "}
                      {reserva.usuario?.nombre}

                      <span className="ml-2 text-black">
                        (
                        {reserva.usuario?.email}
                        )
                      </span>
                    </p>

                    <p>
                      <strong>
                        Cancha:
                      </strong>{" "}
                      {reserva.cancha_id}
                    </p>

                    <p>
                      <strong>
                        Fecha:
                      </strong>{" "}
                      {reserva.fecha}
                    </p>

                    <p>
                      <strong>
                        Hora:
                      </strong>{" "}
                      {reserva.horario}
                    </p>

                  </div>

                  <span
                    className={`px-5 py-2 rounded-full h-fit font-semibold ${
                      reserva.estado ===
                      'pendiente'
                        ? 'bg-yellow-100 text-yellow-700'
                        : reserva.estado ===
                          'confirmada'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {reserva.estado}
                  </span>

                </div>

              </div>

            ))}

          </div>

        </div>
      )}
    </>
  );

  if (loading) {
    return (
      <div className="p-10 text-center text-black text-xl">
        Cargando reservas...
      </div>
    );
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">

      {/* Botón Volver - Estilo consistente */}
      <button
        onClick={() => router.back()}
        className="mb-8 w-fit bg-white/90 hover:bg-white text-black px-6 py-3 rounded-2xl font-semibold flex items-center gap-2 transition shadow-md"
      >
        ← Volver
      </button>

      <h1 className="text-3xl font-bold text-black mb-8">
        Todas las Reservas
      </h1>

      {renderReservas(
        "📅 Hoy",
        reservasHoy
      )}

      {renderReservas(
        "⏪ Ayer",
        reservasAyer
      )}

      {renderReservas(
        "⏭ Próximas reservas",
        reservasProximas
      )}

      {renderReservas(
        "📜 Reservas anteriores",
        reservasAnteriores
      )}

    </div>
  );
}