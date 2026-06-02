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
    // Canchas del dueño
    const { data: canchas } = await supabase
      .from('canchas')
      .select('*')
      .eq('usuario_id', user.id);

    // Reservas del dueño (todas las canchas)
    const { data: reservas } = await supabase
      .from('reservas')
      .select('*, cancha:canchas(precio_hora)')
      .eq('canchas.usuario_id', user.id);

    const totalIngresos = reservas?.reduce((acc, res) => {
      return acc + (res.cancha?.precio_hora || 0);
    }, 0) || 0;

    setStats({
      canchas: canchas?.length || 0,
      reservas: reservas?.length || 0,
      ingresos: totalIngresos,
    });
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Dashboard del Dueño</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-gray-500">Mis Canchas</h3>
          <p className="text-4xl font-bold">{stats.canchas}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-gray-500">Reservas Totales</h3>
          <p className="text-4xl font-bold">{stats.reservas}</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="text-gray-500">Ingresos Estimados</h3>
          <p className="text-4xl font-bold">${stats.ingresos}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link href="/dueno/canchas" className="block p-6 bg-blue-600 text-white rounded-xl hover:bg-blue-700">
          <h2 className="text-2xl font-semibold">Gestionar Canchas</h2>
          <p>Ver, agregar y editar tus canchas</p>
        </Link>

        <Link href="/dueno/reservas" className="block p-6 bg-green-600 text-white rounded-xl hover:bg-green-700">
          <h2 className="text-2xl font-semibold">Ver Reservas</h2>
          <p>Historial completo de reservas</p>
        </Link>
      </div>
    </div>
  );
}