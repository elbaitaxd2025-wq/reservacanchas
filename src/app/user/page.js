'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

export default function UserDashboard() {

  const { user, loading } = useAuth();

  const router = useRouter();

  // ESTADOS
  const [misReservas, setMisReservas] = useState(0);

  const [totalReservas, setTotalReservas] = useState(0);

  // PROTEGER RUTA

  useEffect(() => {

    if (!loading && (!user || user.role !== 'user')) {

      router.push('/login');
    }

  }, [user, loading, router]);

  // CARGAR DATOS REALES

  useEffect(() => {

    if (!user) return;

    // eslint-disable-next-line react-hooks/immutability
    cargarDatos();

  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function cargarDatos() {

    const usuarioId =
      user?.usuarios_id || user?.id;

    const { data, error } = await supabase
      .from('reservas')
      .select('*')
      .eq('usuario_id', usuarioId);

    if (error) {

      console.log(error);

      return;
    }

    const reservas = data || [];

    // RESERVAS ACTIVAS

    const activas = reservas.filter(

      r =>
        r.estado !== 'cancelada'
    );

    setMisReservas(
      activas.length
    );

    // TOTAL RESERVAS

    setTotalReservas(
      reservas.length
    );
  }

  // LOADING

  if (loading) {

    return (

      <div className="min-h-screen flex items-center justify-center">

        <p className="text-xl text-black">
          Cargando...
        </p>

      </div>
    );
  }

  // SI NO ES USER

  if (!user || user.role !== 'user') {

    return null;
  }

  return (

    <div className="min-h-screen bg-gray-50">

      {/* HEADER */}

      <header className="bg-blue-600 text-white shadow">

        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-center items-center">

          <h1 className="text-3xl font-bold text-white">
            Reserva de Canchas
          </h1>

        </div>

      </header>

      {/* MAIN */}

      <main className="max-w-7xl mx-auto px-6 py-10">

        {/* BIENVENIDA */}

        <div className="bg-blue-50 rounded-2xl p-8 mb-10">

          <h2 className="text-3xl font-bold text-black">

            ¡Bienvenido!

          </h2>

          <p className="text-black mt-2">

            Desde aquí puedes reservar canchas,
            ver tus reservas y gestionar tu perfil.

          </p>

        </div>

        {/* ESTADISTICAS */}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">

          {/* MIS RESERVAS */}

          <div className="bg-white rounded-2xl shadow p-6">

            <p className="text-black text-sm font-medium">
              MIS RESERVAS
            </p>

            <p className="text-5xl font-bold text-black mt-2">
              {misReservas}
            </p>

            <p className="text-black mt-1">
              Activas próximamente
            </p>

          </div>

          {/* TOTAL RESERVAS */}

          <div className="bg-white rounded-2xl shadow p-6">

            <p className="text-black text-sm font-medium">
              TOTAL RESERVAS
            </p>

            <p className="text-5xl font-bold text-black mt-2">
              {totalReservas}
            </p>

            <p className="text-black mt-1">
              En tu historial
            </p>

          </div>

        </div>

        {/* BOTONES */}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* RESERVAR */}

          <div className="bg-white p-8 rounded-2xl shadow hover:shadow-lg transition">

            <h3 className="text-2xl font-bold mb-3 text-black">
              Reservar Canchas
            </h3>

            <p className="text-black mb-6">

              Selecciona una cancha,
              fecha y hora para hacer tu reserva

            </p>

            <button
              onClick={() => router.push('/reservas')}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4 rounded-xl transition"
            >

              Ir a Reservas

            </button>

          </div>

          {/* MIS RESERVAS */}

          <div className="bg-white p-8 rounded-2xl shadow hover:shadow-lg transition">

            <h3 className="text-2xl font-bold mb-3 text-black">
              Mis Reservas
            </h3>

            <p className="text-black mb-6">

              Visualiza, edita o cancela
              tus reservas activas

            </p>

            <button
              onClick={() => router.push('/mis-reservas')}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-4 rounded-xl transition"
            >

              Ver Mis Reservas

            </button>

          </div>

          {/* HISTORIAL */}

          <div className="bg-white p-8 rounded-2xl shadow hover:shadow-lg transition">

            <h3 className="text-2xl font-bold mb-3 text-black">
              Historial
            </h3>

            <p className="text-black mb-6">

              Revisa todas tus reservas pasadas
              y descarga recibos

            </p>

            <button
              onClick={() => router.push('/historial')}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-4 rounded-xl transition"
            >

              Ver Historial

            </button>

          </div>

          {/* PERFIL */}

          <div className="bg-white p-8 rounded-2xl shadow hover:shadow-lg transition">

            <h3 className="text-2xl font-bold mb-3 text-black">
              Mi Perfil
            </h3>

            <p className="text-black mb-6">

              Actualiza tu información
              personal y preferencias

            </p>

            <button
              onClick={() => router.push('/perfil')}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-4 rounded-xl transition"
            >

              Editar Perfil

            </button>

          </div>

        </div>

      </main>

    </div>
  );
}