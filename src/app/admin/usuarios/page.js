'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';   // ← Agregado
import { supabase } from '@/lib/supabase';

export default function UsuariosPage() {
  const router = useRouter();   // ← Agregado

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

  if (loading) {
    return (
      <p className="p-10 text-black">
        Cargando usuarios...
      </p>
    );
  }

  return (
    <div className="p-10 min-h-screen bg-gray-100 text-black">
      
      {/* Botón Volver - Estilo consistente */}
      <button
        onClick={() => router.back()}
        className="mb-8 w-fit bg-white/90 hover:bg-white text-black px-6 py-3 rounded-2xl font-semibold flex items-center gap-2 transition shadow-md"
      >
        ← Volver
      </button>

      <h1 className="text-3xl font-bold mb-6 text-black">
        Usuarios
      </h1>

      <div className="bg-white shadow rounded-xl overflow-hidden">
        <table className="w-full text-black">
          <thead className="bg-gray-200 text-black">
            <tr>
              <th className="p-4 text-left text-black">ID</th>
              <th className="p-4 text-left text-black">Nombre</th>
              <th className="p-4 text-left text-black">Email</th>
              <th className="p-4 text-left text-black">Rol</th>
            </tr>
          </thead>

          <tbody>
            {usuarios.map((usuario) => (
              <tr
                key={usuario.usuarios_id}
                className="border-t"
              >
                <td className="p-4 text-black">
                  {usuario.usuarios_id}
                </td>

                <td className="p-4 text-black">
                  {usuario.nombre}
                </td>

                <td className="p-4 text-black">
                  {usuario.email}
                </td>

                <td className="p-4 text-black">
                  {usuario.rol}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}