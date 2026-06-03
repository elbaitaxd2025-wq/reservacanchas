'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

export default function DuenoDashboard() {
  const { user } = useAuth();

  const [stats, setStats] = useState({
    canchas: 0,
    reservas: 0,
    ingresos: 0,
  });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    if (user) cargarDatos();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function cargarDatos() {
    try {
      // Buscar usuario en tu tabla personalizada
      const { data: usuarioDB, error: usuarioError } = await supabase
        .from('usuarios')
        .select('usuarios_id')
        .eq('email', user.email)
        .single();

      if (usuarioError) {
        console.error(usuarioError);
        return;
      }

      // Canchas del dueño
      const { data: canchas } = await supabase
        .from('canchas')
        .select('*')
        .eq('usuario_id', usuarioDB.usuarios_id);

      const canchaIds =
        canchas?.map((c) => c.canchas_id) || [];

      let reservas = [];

      if (canchaIds.length > 0) {
        const { data } = await supabase
          .from('reservas')
          .select('*')
          .in('cancha_id', canchaIds);

        reservas = data || [];
      }

      const totalIngresos =
        reservas.reduce((acc, reserva) => {
          const cancha = canchas.find(
            (c) => c.canchas_id === reserva.cancha_id
          );

          return acc + (Number(cancha?.precio) || 0);
        }, 0);

      setStats({
        canchas: canchas?.length || 0,
        reservas: reservas?.length || 0,
        ingresos: totalIngresos,
      });
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">
        Dashboard del Dueño
      </h1>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-gray-500">
            Mis Canchas
          </h3>

          <p className="text-4xl font-bold">
            {stats.canchas}
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-gray-500">
            Reservas Totales
          </h3>

          <p className="text-4xl font-bold">
            {stats.reservas}
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-gray-500">
            Ingresos Estimados
          </h3>

          <p className="text-4xl font-bold">
            Bs. {stats.ingresos}
          </p>
        </div>
      </div>

      {/* Acciones */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          href="/dueno/canchas"
          className="block p-6 bg-blue-600 text-white rounded-xl hover:bg-blue-700"
        >
          <h2 className="text-2xl font-semibold">
            Gestionar Canchas
          </h2>

          <p>
            Ver, agregar, editar y eliminar
            canchas
          </p>
        </Link>

        <Link
          href="/dueno/reservas"
          className="block p-6 bg-green-600 text-white rounded-xl hover:bg-green-700"
        >
          <h2 className="text-2xl font-semibold">
            Ver Reservas
          </h2>

          <p>
            Historial completo de reservas
          </p>
        </Link>

        <Link
          href="/dueno/reservar"
          className="block p-6 bg-orange-600 text-white rounded-xl hover:bg-orange-700"
        >
          <h2 className="text-2xl font-semibold">
            Reservar Mis Canchas
          </h2>

          <p>
            Crear reservas en tus propias
            canchas
          </p>
        </Link>
      </div>
    </div>
  );
}