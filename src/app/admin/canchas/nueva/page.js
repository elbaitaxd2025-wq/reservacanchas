/* eslint-disable @next/next/no-img-element */
/* eslint-disable react/jsx-no-comment-textnodes */
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function NuevaCancha() {

  const router = useRouter();

  const [loading, setLoading] = useState(false);

  // ARCHIVO IMAGEN
  const [archivoImagen, setArchivoImagen] = useState(null);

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

      let imageUrl = '';

      // SUBIR IMAGEN A SUPABASE

      if (archivoImagen) {

        const nombreArchivo =
          `${Date.now()}-${archivoImagen.name}`;

        const { error: uploadError } =
          await supabase.storage
            .from('canchas')
            .upload(
              nombreArchivo,
              archivoImagen
            );

        if (uploadError) {

          console.log(uploadError);

          alert(
            'Error subiendo imagen'
          );

          setLoading(false);

          return;
        }

        // OBTENER URL PUBLICA

        const {
          data: publicUrlData
        } = supabase.storage
          .from('canchas')
          .getPublicUrl(nombreArchivo);

        imageUrl =
          publicUrlData.publicUrl;
      }

      // INSERTAR CANCHA

      const { error } = await supabase
        .from('canchas')
        .insert([{

          nombre: formData.nombre,

          descripcion:
            formData.descripcion,

          precio:
            parseFloat(formData.precio),

          imagen: imageUrl || null,

          estado: formData.estado,

        }]);

      if (error) throw error;

      alert(
        'Cancha creada correctamente'
      );

      router.push('/admin/canchas');

    } catch (error) {

      console.error(error);

      alert(
        'Error al crear la cancha'
      );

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

            {/* NOMBRE */}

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

            {/* DESCRIPCION */}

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

            {/* PRECIO */}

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

            {/* SUBIR IMAGEN */}

            <div>

              <label className="block text-sm font-medium mb-2 text-black">

                Subir Imagen

              </label>

              <input
                type="file"
                accept="image/*"
                className="w-full border rounded-lg px-4 py-3 text-black"
                onChange={(e) =>
                  setArchivoImagen(
                    e.target.files[0]
                  )
                }
              />

            </div>

            {/* PREVISUALIZACION */}

            {archivoImagen && (

              <div>

                <p className="mb-2 text-black font-semibold">

                  Vista previa

                </p>

                // eslint-disable-next-line @next/next/no-img-element, @next/next/no-img-element
                <img
                  src={URL.createObjectURL(
                    archivoImagen
                  )}
                  alt="Preview"
                  className="w-full h-64 object-cover rounded-xl border"
                />

              </div>

            )}

            {/* ESTADO */}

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

            {/* BOTONES */}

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