'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

export default function AdminDashboard() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  const [totalCanchas, setTotalCanchas] = useState(0);
  const [reservasHoy, setReservasHoy] = useState(0);
  const [totalUsuarios, setTotalUsuarios] = useState(0);
  const [ingresos, setIngresos] = useState(0);

  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    obtenerDatos();
  }, []);

  async function obtenerDatos() {

    // TOTAL CANCHAS
    const { count: canchasCount } = await supabase
      .from('canchas')
      .select('*', { count: 'exact', head: true });

    setTotalCanchas(canchasCount || 0);

    // FECHA DE HOY
    const hoy = new Date().toISOString().split('T')[0];

    // RESERVAS HOY
    const { count: reservasCount } = await supabase
      .from('reservas')
      .select('*', { count: 'exact', head: true })
      .eq('fecha', hoy);

    setReservasHoy(reservasCount || 0);

    // TOTAL USUARIOS
    const { count: usuariosCount } = await supabase
      .from('usuarios')
      .select('*', { count: 'exact', head: true });

    setTotalUsuarios(usuariosCount || 0);

    // INGRESOS
    const { data: pagosData } = await supabase
      .from('pagos')
      .select('monto');

    let totalIngresos = 0;

    pagosData?.forEach((pago) => {
      totalIngresos += Number(pago.monto);
    });

    setIngresos(totalIngresos);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-black text-xl">
          Cargando...
        </p>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-100 text-black">

      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          
          <h1 className="text-3xl font-bold text-black">
            Panel Administrador
          </h1>

          <div className="flex items-center gap-4">
            <span className="text-black font-medium">
              {user.email}
            </span>

            <button
              onClick={() => {
                logout();
                router.push('/login');
              }}
              className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-lg transition"
            >
              Cerrar Sesión
            </button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-7xl mx-auto px-4 py-12">

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">

          {/* Canchas */}
          <div className="bg-white rounded-xl shadow p-6">
            <div className="text-gray-600 text-sm font-bold uppercase">
              Total Canchas
            </div>

            <div className="text-5xl font-bold mt-4">
              {totalCanchas}
            </div>

            <p className="text-gray-600 mt-2">
              Registradas
            </p>
          </div>

          {/* Reservas */}
          <div className="bg-white rounded-xl shadow p-6">
            <div className="text-gray-600 text-sm font-bold uppercase">
              Reservas Hoy
            </div>

            <div className="text-5xl font-bold mt-4">
              {reservasHoy}
            </div>

            <p className="text-gray-600 mt-2">
              Del día actual
            </p>
          </div>

          {/* Usuarios */}
          <div className="bg-white rounded-xl shadow p-6">
            <div className="text-gray-600 text-sm font-bold uppercase">
              Usuarios
            </div>

            <div className="text-5xl font-bold mt-4">
              {totalUsuarios}
            </div>

            <p className="text-gray-600 mt-2">
              Registrados
            </p>
          </div>

          {/* Ingresos */}
          <div className="bg-white rounded-xl shadow p-6">
            <div className="text-gray-600 text-sm font-bold uppercase">
              Ingresos
            </div>

            <div className="text-5xl font-bold mt-4">
              Bs. {ingresos}
            </div>

            <p className="text-gray-600 mt-2">
              Total generado
            </p>
          </div>

        </div>

        {/* Secciones */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Gestionar Canchas */}
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-2xl font-bold mb-6">
              Gestionar Canchas
            </h2>

            <div className="space-y-3">

              <button
                onClick={() => router.push('/admin/canchas')}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl"
              >
                Ver todas las canchas
              </button>

              <button
                onClick={() => router.push('/admin/canchas/nueva')}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-4 rounded-xl"
              >
                Agregar nueva cancha
              </button>

            </div>
          </div>

          {/* Gestionar Reservas */}
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-2xl font-bold mb-6">
              Gestionar Reservas
            </h2>

            <div className="space-y-3">

              <button
                onClick={() => router.push('/admin/reservas')}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl"
              >
                Ver reservas
              </button>

              <button
                onClick={() => router.push('/admin/reservas/historial')}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-xl"
              >
                Historial reservas
              </button>

            </div>
          </div>

          {/* Usuarios */}
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-2xl font-bold mb-6">
              Gestionar Usuarios
            </h2>

            <div className="space-y-3">

              <button
                onClick={() => router.push('/admin/usuarios')}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl"
              >
                Ver usuarios
              </button>

              <button
                onClick={() => router.push('/admin/roles')}
                className="w-full bg-orange-600 hover:bg-orange-700 text-white py-4 rounded-xl"
              >
                Gestionar roles
              </button>

            </div>
          </div>

          {/* Reportes */}
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-2xl font-bold mb-6">
              Reportes
            </h2>

            <div className="space-y-3">

              <button
                onClick={() => router.push('/admin/reportes/ingresos')}
                className="w-full bg-cyan-600 hover:bg-cyan-700 text-white py-4 rounded-xl"
              >
                Reporte ingresos
              </button>

            </div>
          </div>

        </div>

      </main>
    </div>
  );
}