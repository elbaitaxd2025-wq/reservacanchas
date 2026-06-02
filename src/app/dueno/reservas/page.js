'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

export default function ReservasPage() {
  const { user } = useAuth();

  const [reservas, setReservas] = useState([]);

  useEffect(() => {
    if (user) cargarReservas();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function cargarReservas() {
    const { data: canchas } = await supabase
      .from('canchas')
      .select('canchas_id')
      .eq('usuario_id', user.id);

    const ids = canchas.map(c => c.canchas_id);

    const { data } = await supabase
      .from('reservas')
      .select('*')
      .in('cancha_id', ids);

    setReservas(data || []);
  }

  async function actualizarEstado(id, estado) {
    await supabase
      .from('reservas')
      .update({ estado })
      .eq('reservas_id', id);

    cargarReservas();
  }

  return (
    <div>
      <h1>Reservas</h1>

      {reservas.map(r => (
        <div key={r.reservas_id}>
          <p>{r.fecha}</p>
          <p>{r.horario}</p>
          <p>{r.estado}</p>

          <button
            onClick={() =>
              actualizarEstado(
                r.reservas_id,
                'confirmada'
              )
            }
          >
            Confirmar
          </button>
        </div>
      ))}
    </div>
  );
}