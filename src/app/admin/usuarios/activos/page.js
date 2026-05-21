'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function UsuariosActivosPage() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    obtenerUsuariosActivos();
  }, []);

  async function obtenerUsuariosActivos() {
    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .eq('estado', 'activo');

    if (error) {
      console.log(error);
    } else {
      setUsuarios(data);
    }

    setLoading(false);
  }

  if (loading) {
    return (
      <p className="p-10 text-black">
        Cargando usuarios activos...
      </p>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-10 text-black">
      <h1 className="text-4xl font-bold mb-8">
        Usuarios Activos
      </h1>

      {/* Card resumen */}
      <div className="bg-green-600 text-white rounded-2xl p-6 shadow mb-8">
        <h2 className="text-2xl font-semibold">
          Total Usuarios Activos
        </h2>

        <p className="text-5xl font-bold mt-3">
          {usuarios.length}
        </p>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-2xl shadow overflow-hidden">
        <table className="w-full text-black">
          <thead className="bg-gray-200">
            <tr>
              <th className="p-4 text-left">
                ID
              </th>

              <th className="p-4 text-left">
                Nombre
              </th>

              <th className="p-4 text-left">
                Email
              </th>

              <th className="p-4 text-left">
                Rol
              </th>

              <th className="p-4 text-left">
                Estado
              </th>
            </tr>
          </thead>

          <tbody>
            {usuarios.map((usuario) => (
              <tr
                key={usuario.usuarios_id}
                className="border-t"
              >
                <td className="p-4">
                  {usuario.usuarios_id}
                </td>

                <td className="p-4">
                  {usuario.nombre}
                </td>

                <td className="p-4">
                  {usuario.email}
                </td>

                <td className="p-4">
                  {usuario.rol}
                </td>

                <td className="p-4">
                  <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
                    {usuario.estado}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}