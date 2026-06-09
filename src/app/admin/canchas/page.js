'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';

export default function CanchasPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [canchas, setCanchas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  const fetchCanchas = async () => {
    try {
      const { data, error } = await supabase
        .from('canchas')
        .select('*')
        .order('canchas_id', { ascending: false });

      if (error) throw error;

      setCanchas(data || []);

    } catch (error) {
      console.error(error);
      alert('Error al cargar las canchas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && user && user.role === 'admin') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchCanchas();
    } else if (!authLoading && (!user || user.role !== 'admin')) {
      setLoading(false);
    }
  }, [user, authLoading]);

  
const handleDelete = async (id) => {
  const confirmar = window.confirm(
    '¿Seguro que deseas eliminar esta cancha?'
  );

  if (!confirmar) return;

  try {
    // Eliminar imágenes
    await supabase
      .from('cancha_imagenes')
      .delete()
      .eq('cancha_id', id);

    // Eliminar reservas
    await supabase
      .from('reservas')
      .delete()
      .eq('cancha_id', id);

    // Eliminar cancha
    const { error } = await supabase
      .from('canchas')
      .delete()
      .eq('canchas_id', id);

    if (error) {
      console.error(error);
      alert(error.message);
      return;
    }

    alert('Cancha eliminada correctamente');

    setCanchas((prev) =>
      prev.filter((c) => c.canchas_id !== id)
    );

  } catch (error) {
    console.error(error);
    alert('Error al eliminar la cancha');
  }
};

  if (authLoading || (loading && user?.role === 'admin')) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-black">
          Cargando canchas...
        </p>
      </div>
    );
  }

  if (!user || user.role !== 'admin')
    return null;

  return (
    <div className="min-h-screen bg-gray-50 p-6">

      <div className="max-w-7xl mx-auto">

        {/* BOTÓN RETROCEDER */}

        <button
          onClick={() => router.back()}
          className="mb-8 w-fit bg-white/90 hover:bg-white text-black px-6 py-3 rounded-2xl font-semibold flex items-center gap-2 transition shadow-md"
        >
          ← Volver
        </button>

        <div className="flex justify-between items-center mb-8">

          <h1 className="text-4xl font-bold text-black">
            Gestionar Canchas
          </h1>

          <button
            onClick={() =>
              router.push('/admin/canchas/nueva')
            }
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium"
          >
            + Nueva Cancha
          </button>

        </div>

        {loading ? (
          <p className="text-center py-12 text-lg text-black">
            Cargando canchas...
          </p>
        ) : (

          <div className="bg-white rounded-2xl shadow overflow-hidden">

            <table className="w-full">

              <thead className="bg-gray-100">

                <tr className="text-black">

                  <th className="px-6 py-4 text-left">
                    Nombre
                  </th>

                  <th className="px-6 py-4 text-left">
                    Descripción
                  </th>

                  <th className="px-6 py-4 text-left">
                    Precio/Hora
                  </th>

                  <th className="px-6 py-4 text-left">
                    Estado
                  </th>

                  <th className="px-6 py-4 text-center">
                    Acciones
                  </th>

                </tr>

              </thead>

              <tbody className="divide-y divide-gray-200">

                {canchas.map((c) => (

                  <tr
                    key={c.canchas_id}
                    className="hover:bg-gray-50 text-black"
                  >

                    <td className="px-6 py-4 font-medium">
                      {c.nombre}
                    </td>

                    <td className="px-6 py-4 text-black">

                      {c.descripcion
                        ? `${c.descripcion.substring(
                            0,
                            80
                          )}...`
                        : 'Sin descripción'}

                    </td>

                    <td className="px-6 py-4 font-medium">
                      Bs. {c.precio}
                    </td>

                    <td className="px-6 py-4">

                      <span
                        className={`px-4 py-1 rounded-full text-sm font-medium ${
                          c.estado
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {c.estado
                          ? 'Activa'
                          : 'Inactiva'}
                      </span>

                    </td>

                    <td className="px-6 py-4 text-center space-x-4">

                      <button
                        onClick={() =>
                          router.push(
                            `/admin/canchas/editar/${c.canchas_id}`
                          )
                        }
                        className="text-blue-600 hover:text-blue-800 font-medium"
                      >
                        Editar
                      </button>

                      <button
                        onClick={() =>
                          handleDelete(c.canchas_id)
                        }
                        className="text-red-600 hover:text-red-800 font-medium"
                      >
                        Eliminar
                      </button>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>
  );
}