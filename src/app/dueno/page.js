'use client';
import Link from 'next/link';
import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

export default function DuenoDashboard() {
  const { user } = useAuth();
  
  const [stats, setStats] = useState({
    canchas: 0,
    reservas: 0,
    ingresos: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const cargarDatos = useCallback(async () => {
    if (!user?.email) {
      setError('Usuario no autenticado');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Obtener ID del dueño
      const { data: usuarioDB, error: usuarioError } = await supabase
        .from('usuarios')
        .select('usuarios_id')
        .eq('email', user.email)
        .single();

      if (usuarioError || !usuarioDB?.usuarios_id) {
        console.error('Error usuario:', usuarioError);
        setError('No se encontró tu perfil de dueño.');
        return;
      }

      // Obtener canchas del dueño
      const { data: canchas, error: canchasError } = await supabase
        .from('canchas')
        .select('canchas_id, precio')
        .eq('usuario_id', usuarioDB.usuarios_id);

      if (canchasError) throw canchasError;

      const canchaIds = canchas?.map((c) => c.canchas_id) || [];

      let reservas = [];
      if (canchaIds.length > 0) {
        const { data, error: reservasError } = await supabase
          .from('reservas')
          .select('*')
          .in('cancha_id', canchaIds)
          .order('create_at', { ascending: false })   // ← Corregido aquí
          .limit(10);

        if (reservasError) throw reservasError;
        reservas = data || [];
      }

      // Calcular estadísticas
      const totalIngresos = reservas.reduce((acc, reserva) => {
        const cancha = canchas?.find((c) => c.canchas_id === reserva.cancha_id);
        return acc + (Number(cancha?.precio) || 0);
      }, 0);

      setStats({
        canchas: canchas?.length || 0,
        reservas: reservas.length,
        ingresos: totalIngresos,
      });

    } catch (err) {
      console.error('Error cargando dashboard:', err);
      setError('Error al cargar los datos. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  if (loading) {
    return <div className="p-8 text-center">Cargando dashboard...</div>;
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-xl max-w-md mx-auto">
          <h3 className="font-semibold mb-2">⚠️ Atención</h3>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Dashboard del Dueño</h1>

      {/* Estadísticas */}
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
          <p className="text-4xl font-bold">Bs. {stats.ingresos}</p>
        </div>
      </div>

      {/* Acciones rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Link
          href="/dueno/canchas"
          className="block p-6 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition"
        >
          <h2 className="text-2xl font-semibold">Gestionar Canchas</h2>
          <p>Ver, agregar, editar y eliminar canchas</p>
        </Link>

        <Link
          href="/dueno/reservas"
          className="block p-6 bg-green-600 text-white rounded-xl hover:bg-green-700 transition"
        >
          <h2 className="text-2xl font-semibold">Ver Reservas</h2>
          <p>Historial completo de reservas</p>
        </Link>

        <Link
          href="/dueno/reservar"
          className="block p-6 bg-orange-600 text-white rounded-xl hover:bg-orange-700 transition"
        >
          <h2 className="text-2xl font-semibold">Reservar Mis Canchas</h2>
          <p>Crear reservas en tus propias canchas</p>
        </Link>

        <Link
          href="/dueno/pago"
          className="block p-6 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition"
        >
          <h2 className="text-2xl font-semibold">Gestionar Pagos</h2>
          <p>Ver transacciones y historial de pagos</p>
        </Link>
      </div>
    </div>
  );
}