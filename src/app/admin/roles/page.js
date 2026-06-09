'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';   // ← Añadido
import { supabase } from '@/lib/supabase';

const ROLES = ['user', 'dueno', 'admin'];

export default function RolesPage() {
  const router = useRouter();                   // ← Añadido
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    obtenerUsuarios();
  }, []);

  async function obtenerUsuarios() {
    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .order('nombre', { ascending: true });

    if (error) {
      console.error(error);
      alert('Error al cargar usuarios');
    } else {
      setUsuarios(data || []);
    }

    setLoading(false);
  }

  async function cambiarRol(id, nuevoRol) {
    if (!confirm(`¿Cambiar rol a "${nuevoRol}"?`)) return;

    const { error } = await supabase
      .from('usuarios')
      .update({ rol: nuevoRol })
      .eq('usuarios_id', id);

    if (error) {
      console.error(error);
      alert('Error al actualizar el rol');
    } else {
      setUsuarios(prev =>
        prev.map(usuario =>
          usuario.usuarios_id === id
            ? { ...usuario, rol: nuevoRol }
            : usuario
        )
      );

      alert('Rol actualizado correctamente');
    }
  }

  const usuariosFiltrados = usuarios.filter(usuario =>
    usuario.nombre?.toLowerCase().includes(busqueda.toLowerCase()) ||
    usuario.email?.toLowerCase().includes(busqueda.toLowerCase())
  );

  if (loading) {
    return (
      <div className="p-10 text-center">
        <p className="text-xl">Cargando usuarios...</p>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto">

        {/* Botón Volver */}
        <button
          onClick={() => router.back()}
          className="mb-8 w-fit bg-white/90 hover:bg-white text-black px-6 py-3 rounded-2xl font-semibold flex items-center gap-2 transition shadow-md"
        >
          ← Volver
        </button>

        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-black">
            Gestionar Roles
          </h1>

          <button
            onClick={obtenerUsuarios}
            className="bg-blue-600 text-white px-5 py-2 rounded-xl hover:bg-blue-700 transition"
          >
            Actualizar Lista
          </button>
        </div>

        {/* BUSCADOR */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Buscar por nombre o email..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full md:w-96 border border-gray-300 rounded-2xl px-5 py-3 text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* TABLA */}
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-5 text-left font-semibold">ID</th>
                <th className="p-5 text-left font-semibold">Nombre</th>
                <th className="p-5 text-left font-semibold">Email</th>
                <th className="p-5 text-left font-semibold">Rol Actual</th>
                <th className="p-5 text-left font-semibold">Cambiar Rol</th>
              </tr>
            </thead>

            <tbody>
              {usuariosFiltrados.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    className="p-10 text-center text-gray-500"
                  >
                    No se encontraron usuarios
                  </td>
                </tr>
              ) : (
                usuariosFiltrados.map((usuario) => (
                  <tr
                    key={usuario.usuarios_id}
                    className="border-t hover:bg-gray-50 transition"
                  >
                    <td className="p-5 text-gray-600">
                      {usuario.usuarios_id}
                    </td>

                    <td className="p-5 font-medium">
                      {usuario.nombre}
                    </td>

                    <td className="p-5 text-gray-600">
                      {usuario.email}
                    </td>

                    {/* ROL ACTUAL */}
                    <td className="p-5">
                      <span
                        className={`inline-block px-4 py-1 rounded-full text-sm font-semibold ${
                          usuario.rol === 'admin'
                            ? 'bg-red-100 text-red-700'
                            : usuario.rol === 'dueno'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {usuario.rol === 'admin'
                          ? 'Administrador'
                          : usuario.rol === 'dueno'
                          ? 'Dueño'
                          : 'Cliente'}
                      </span>
                    </td>

                    {/* CAMBIAR ROL */}
                    <td className="p-5">
                      <select
                        value={usuario.rol}
                        onChange={(e) =>
                          cambiarRol(usuario.usuarios_id, e.target.value)
                        }
                        className="border border-gray-300 rounded-xl px-4 py-2 text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="user">Cliente</option>
                        <option value="dueno">Dueño de Cancha</option>
                        <option value="admin">Administrador</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <p className="text-center text-sm text-gray-500 mt-8">
          Recuerda que los cambios son inmediatos
        </p>
      </div>
    </div>
  );
}