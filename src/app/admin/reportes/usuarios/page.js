'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function ReporteUsuariosPage() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    obtenerUsuarios();
  }, []);

  async function obtenerUsuarios() {
    const { data, error } = await supabase
      .from('usuarios')
      .select('usuarios_id, nombre, email, rol');

    if (error) {
      console.log(error);
      setUsuarios([]);
    } else {
      setUsuarios(data || []);
    }

    setLoading(false);
  }

  if (loading) {
    return (
      <p className="p-10 text-black">
        Cargando reporte de usuarios...
      </p>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-10 text-black">
      <h1 className="text-4xl font-bold mb-8">
        Reporte de Usuarios
      </h1>

      <div className="bg-white rounded-2xl shadow overflow-hidden">
        <table className="w-full text-black">
          <thead className="bg-gray-200">
            <tr>
              <th className="p-4 text-left">ID Usuario</th>
              <th className="p-4 text-left">Nombre</th>
              <th className="p-4 text-left">Correo</th>
              <th className="p-4 text-left">Rol</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((usuario) => (
              <tr key={usuario.usuarios_id} className="border-t">
                <td className="p-4">{usuario.usuarios_id}</td>
                <td className="p-4">{usuario.nombre}</td>
                <td className="p-4">{usuario.email}</td>
                <td className="p-4">{usuario.rol}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
