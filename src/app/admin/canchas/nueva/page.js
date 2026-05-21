'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function NuevaCancha() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    precio: '',
    imagen: '',
    estado: true,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      const { error } = await supabase
        .from('canchas')
        .insert([
          {
            nombre: formData.nombre,
            descripcion: formData.descripcion,
            precio: parseFloat(formData.precio),
            imagen: formData.imagen || null,
            estado: formData.estado,
          },
        ]);

      if (error) throw error;

      alert('Cancha creada correctamente');

      router.push('/admin/canchas');

    } catch (error) {
      console.error(error);
      alert('Error al crear la cancha');

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">

      <div className="max-w-2xl mx-auto">

        {/* BOTÓN RETROCEDER */}

        <button
          onClick={() => router.back()}
          className="mb-6 bg-gray-700 hover:bg-gray-800 text-white px-5 py-2 rounded-lg"
        >
          ← Retroceder
        </button>

        <div className="bg-white rounded-2xl shadow p-8">

          <h1 className="text-3xl font-bold mb-8 text-black">
            Nueva Cancha
          </h1>

          <form
            onSubmit={handleSubmit}
            className="space-y-6"
          >

            <div>
              <label className="block text-sm font-medium mb-2 text-black">
                Nombre
              </label>

              <input
                type="text"
                required
                className="w-full border rounded-lg px-4 py-3 text-black"
                value={formData.nombre}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    nombre: e.target.value
                  })
                }
              />
            </div>

            <div>

              <label className="block text-sm font-medium mb-2 text-black">
                Descripción
              </label>

              <textarea
                className="w-full border rounded-lg px-4 py-3 h-28 text-black"
                value={formData.descripcion}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    descripcion: e.target.value
                  })
                }
              />

            </div>

            <div>

              <label className="block text-sm font-medium mb-2 text-black">
                Precio por hora (Bs.)
              </label>

              <input
                type="number"
                step="0.01"
                required
                className="w-full border rounded-lg px-4 py-3 text-black"
                value={formData.precio}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    precio: e.target.value
                  })
                }
              />

            </div>

            <div>

              <label className="block text-sm font-medium mb-2 text-black">
                URL de Imagen (opcional)
              </label>

              <input
                type="text"
                className="w-full border rounded-lg px-4 py-3 text-black"
                value={formData.imagen}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    imagen: e.target.value
                  })
                }
              />

            </div>

            <div className="flex items-center gap-2 text-black">

              <input
                type="checkbox"
                checked={formData.estado}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    estado: e.target.checked
                  })
                }
              />

              <label>
                Activa
              </label>

            </div>

            <div className="flex gap-4 pt-6">

              <button
                type="button"
                onClick={() => router.back()}
                className="flex-1 py-3 border rounded-lg text-black hover:bg-gray-100"
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                {loading
                  ? 'Guardando...'
                  : 'Guardar Cancha'}
              </button>

            </div>

          </form>

        </div>

      </div>

    </div>
  );
}