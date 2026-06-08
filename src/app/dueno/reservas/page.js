'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

export default function ReservasDuenoPage() {
  const { user } = useAuth();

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

      // Buscar usuario en tabla usuarios
      const { data: usuarioDB, error: usuarioError } = await supabase
        .from('usuarios')
        .select('usuarios_id')
        .eq('email', user.email)
        .single();

      if (usuarioError) {
        console.error(usuarioError);
        return;
      }

      // Obtener canchas del dueño
      const { data: canchas, error: canchasError } = await supabase
        .from('canchas')
        .select('canchas_id,nombre')
        .eq('usuario_id', usuarioDB.usuarios_id);

      if (canchasError) {
        console.error(canchasError);
        return;
      }

      if (!canchas || canchas.length === 0) {
        setReservas([]);
        return;
      }

      const canchaIds = canchas.map(c => c.canchas_id);

      // Obtener reservas de esas canchas
      const { data: reservasData, error: reservasError } = await supabase
        .from('reservas')
        .select('*')
        .in('cancha_id', canchaIds)
        .order('fecha', { ascending: false });

      if (reservasError) {
        console.error(reservasError);
        return;
      }

      const reservasConCancha = reservasData.map(reserva => ({
        ...reserva,
        nombreCancha:
          canchas.find(
            c => c.canchas_id === reserva.cancha_id
          )?.nombre || 'Cancha'
      }));

      setReservas(reservasConCancha);
    } catch (error) {
      console.error(error);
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
      return;
    }

    cargarReservas();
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
              <h3 className="text-xl font-bold">
                {r.nombreCancha}
              </h3>

              <div className="mt-3 space-y-1">
                <p>
                  <strong>Fecha:</strong> {r.fecha}
                </p>

                <p>
                  <strong>Horario:</strong> {r.horario}
                </p>

                <p>
                  <strong>Estado:</strong> {r.estado}
                </p>
              </div>

              <div className="flex gap-3 mt-4">

                <button
                  onClick={() =>
                    actualizarEstado(
                      r.reservas_id,
                      'confirmada'
                    )
                  }
                  className="bg-green-600 text-white px-4 py-2 rounded-lg"
                >
                  Confirmar
                </button>

                <button
                  onClick={() =>
                    actualizarEstado(
                      r.reservas_id,
                      'cancelada'
                    )
                  }
                  className="bg-red-600 text-white px-4 py-2 rounded-lg"
                >
                  Cancelar
                </button>

              </div>
              
            </div>
            
          ))}

        </div>
        
      )}
      
    </div>
  );
  
}