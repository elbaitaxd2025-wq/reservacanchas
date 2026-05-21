'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function RolesPage() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    obtenerUsuarios();
  }, []);

  async function obtenerUsuarios() {
    const { data, error } = await supabase
      .from('usuarios')
      .select('*');

    if (error) {
      console.log(error);
    } else {
      setUsuarios(data);
    }

    setLoading(false);
  }

  async function cambiarRol(id, nuevoRol) {
    const { error } = await supabase
      .from('usuarios')
      .update({ rol: nuevoRol })
      .eq('usuarios_id', id);

    if (error) {
      alert('Error al actualizar rol');
      console.log(error);
    } else {
      alert('Rol actualizado');

      setUsuarios((prev) =>
        prev.map((usuario) =>
          usuario.usuarios_id === id
            ? { ...usuario, rol: nuevoRol }
            : usuario
        )
      );
    }
  }

  if (loading) {
    return (
      <p className="p-10 text-black">
        Cargando usuarios...
      </p>
    );
  }

  return (
    <div className="p-10 min-h-screen bg-gray-100 text-black">
      <h1 className="text-3xl font-bold mb-8 text-black">
        Gestionar Roles
      </h1>

      <div className="bg-white rounded-2xl shadow overflow-hidden">
        <table className="w-full text-black">
          <thead className="bg-gray-200">
            <tr>
              <th className="p-4 text-left">ID</th>
              <th className="p-4 text-left">Nombre</th>
              <th className="p-4 text-left">Email</th>
              <th className="p-4 text-left">Rol Actual</th>
              <th className="p-4 text-left">
                Cambiar Rol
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

                <td className="p-4 font-bold">
                  {usuario.rol}
                </td>

                <td className="p-4">
                  <select
                    value={usuario.rol}
                    onChange={(e) =>
                      cambiarRol(
                        usuario.usuarios_id,
                        e.target.value
                      )
                    }
                    className="border border-gray-300 rounded-lg px-3 py-2 text-black"
                  >
                    <option value="user">
                      User
                    </option>

                    <option value="admin">
                      Admin
                    </option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}