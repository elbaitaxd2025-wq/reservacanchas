'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

export default function PagosPage() {
  const { user } = useAuth();
  
  const [pagos, setPagos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const cargarPagos = useCallback(async () => {
    if (!user?.email) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Obtener ID del dueño
      const { data: usuarioDB } = await supabase
        .from('usuarios')
        .select('usuarios_id')
        .eq('email', user.email)
        .single();

      if (!usuarioDB) {
        setError('No se encontró tu perfil');
        return;
      }

      // Consulta SIMPLE - Solo pagos primero
      const { data, error: fetchError } = await supabase
        .from('pagos')
        .select('*')
        .order('create_at', { ascending: false });

      if (fetchError) {
        console.error('Error Supabase completo:', fetchError);
        throw fetchError;
      }

      setPagos(data || []);
    } catch (err) {
      console.error('Error cargando pagos:', err);
      setError('Error al cargar los pagos');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    cargarPagos();
  }, [cargarPagos]);

  const total = pagos.reduce((acc, p) => acc + Number(p.monto || 0), 0);

  if (loading) return <div className="p-8 text-center">Cargando pagos...</div>;
  if (error) {
    return (
      <div className="p-8 text-center">
        <div className="bg-red-50 text-red-600 p-6 rounded-xl">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold mb-6">Gestión de Pagos</h1>

      <div className="bg-white rounded-2xl shadow p-6 mb-8">
        <p className="text-gray-600">Total Recaudado</p>
        <p className="text-5xl font-bold text-purple-600">Bs. {total.toLocaleString('es-ES')}</p>
      </div>

      {pagos.length === 0 ? (
        <p className="text-center text-gray-500 py-12">No hay pagos registrados aún.</p>
      ) : (
        <div className="bg-white rounded-2xl shadow overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-6 py-4 text-left">Fecha</th>
                <th className="px-6 py-4 text-left">Monto</th>
                <th className="px-6 py-4 text-left">Método</th>
                <th className="px-6 py-4 text-left">Estado</th>
              </tr>
            </thead>
            <tbody>
              {pagos.map((p) => (
                <tr key={p.pagos_id} className="border-t">
                  <td className="px-6 py-4">
                    {new Date(p.create_at).toLocaleDateString('es-ES')}
                  </td>
                  <td className="px-6 py-4 font-semibold">Bs. {Number(p.monto)}</td>
                  <td className="px-6 py-4 capitalize">{p.metodo}</td>
                  <td className="px-6 py-4">
                    <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm">
                      {p.estado}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}