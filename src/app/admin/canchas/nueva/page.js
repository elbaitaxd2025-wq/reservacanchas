/* eslint-disable @next/next/no-img-element */
'use client';

import { useState , useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function NuevaCancha() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);

  const [imagenes, setImagenes] = useState([]);

  const [duenos, setDuenos] = useState([]);

  useEffect(() => {
  // eslint-disable-next-line react-hooks/immutability
  obtenerDuenos();
}, []);

async function obtenerDuenos() {
  const { data, error } = await supabase
    .from('usuarios')
    .select('usuarios_id, nombre')
    .eq('rol', 'dueno')
    .order('nombre');

  if (error) {
    console.error(error);
    return;
  }

  setDuenos(data || []);
}


  const [formData, setFormData] = useState({


    nombre: '',
    descripcion: '',
    precio: '',
    hora_inicio: '08:00',
    hora_fin: '22:00',
    estado: true,
    usuario_id: '',
  });

  // Agregar imágenes
  const handleImagenes = (e) => {
    const files = Array.from(e.target.files);

    const nuevasImagenes = files.map((file) => ({
      archivo: file,
      descripcion: '',
    }));

    setImagenes((prev) => [...prev, ...nuevasImagenes]);
  };

  // Cambiar descripción de imagen
  const handleDescripcionImagen = (index, value) => {
    const nuevas = [...imagenes];
    nuevas[index].descripcion = value;
    setImagenes(nuevas);
  };

  // Eliminar imagen
  const eliminarImagen = (index) => {
    setImagenes((prev) => prev.filter((_, i) => i !== index));
  };

  // Crear Cancha
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.nombre || !formData.precio) {
      alert('Nombre y precio son obligatorios');
      return;
    }

    setLoading(true);

    try {
      // Crear Cancha
      const { data: canchaData, error: canchaError } = await supabase
        .from('canchas')
        .insert([{
          nombre: formData.nombre,
          descripcion: formData.descripcion,
          precio: parseFloat(formData.precio),
          hora_inicio: formData.hora_inicio,
          hora_fin: formData.hora_fin,
          estado: formData.estado,
          usuario_id: parseInt(formData.usuario_id),
        }])
        .select()
        .single();

      if (canchaError) {
        console.error(canchaError);
        alert(canchaError.message);
        return;
      }

      const canchaId = canchaData.canchas_id; // ← Usar canchas_id

      // Subir imágenes
      for (const item of imagenes) {
        const nombreArchivo = `${Date.now()}-${item.archivo.name}`;

        const { error: uploadError } = await supabase.storage
          .from('canchas')
          .upload(nombreArchivo, item.archivo);

        if (uploadError) {
          console.error(uploadError);
          alert('Error al subir imagen');
          continue;
        }

        const { data: publicUrlData } = supabase.storage
          .from('canchas')
          .getPublicUrl(nombreArchivo);

        const { error: imagenError } = await supabase
          .from('cancha_imagenes')
          .insert({
            cancha_id: canchaId,
            imagen_url: publicUrlData.publicUrl,
            descripcion: item.descripcion,
          });

        if (imagenError) console.error(imagenError);
      }

      alert('¡Cancha creada correctamente!');
      router.push('/admin/canchas');

    } catch (error) {
      console.error(error);
      alert('Ocurrió un error al crear la cancha');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6 md:p-10">
      <div className="max-w-5xl mx-auto bg-white rounded-3xl shadow-xl p-8">
       <button
          onClick={() => router.back()}
          className="mb-8 w-fit bg-white/90 hover:bg-white text-black px-6 py-3 rounded-2xl font-semibold flex items-center gap-2 transition shadow-md"
        >
          ← Volver
        </button>

        <h1 className="text-4xl font-bold text-black mb-8">Nueva Cancha</h1>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block mb-2 font-semibold text-black">Nombre</label>
              <input
                type="text"
                required
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                className="w-full border p-4 rounded-2xl"
              />
            </div>

            <div>
              <label className="block mb-2 font-semibold text-black">Precio por hora (Bs.)</label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.precio}
                onChange={(e) => setFormData({ ...formData, precio: e.target.value })}
                className="w-full border p-4 rounded-2xl"
              />
            </div>
          </div>
          <div>
  <label className="block mb-2 font-semibold text-black">
    Dueño de la Cancha
  </label>

  <select
    required
    value={formData.usuario_id}
    onChange={(e) =>
      setFormData({
        ...formData,
        usuario_id: e.target.value,
      })
    }
    className="w-full border p-4 rounded-2xl"
  >
    <option value="">
      Seleccione un dueño
    </option>

    {duenos.map((dueno) => (
      <option
        key={dueno.usuarios_id}
        value={dueno.usuarios_id}
      >
        {dueno.nombre}
      </option>
    ))}
  </select>
</div>

          <div>
            <label className="block mb-2 font-semibold text-black">Descripción General</label>
            <textarea
              value={formData.descripcion}
              onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
              rows={4}
              className="w-full border p-4 rounded-2xl"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block mb-2 font-semibold text-black">Hora de Inicio</label>
              <input
                type="time"
                value={formData.hora_inicio}
                onChange={(e) => setFormData({ ...formData, hora_inicio: e.target.value })}
                className="w-full border p-4 rounded-2xl"
              />
            </div>
            <div>
              <label className="block mb-2 font-semibold text-black">Hora de Fin</label>
              <input
                type="time"
                value={formData.hora_fin}
                onChange={(e) => setFormData({ ...formData, hora_fin: e.target.value })}
                className="w-full border p-4 rounded-2xl"
              />
            </div>
          </div>

          {/* Subir Imágenes */}
          <div>
            <label className="block mb-2 font-semibold text-black">Subir Imágenes</label>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImagenes}
              className="w-full border p-4 rounded-2xl"
            />
          </div>

          {/* Vista Previa de Imágenes */}
          {imagenes.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-6">Vista Previa de Imágenes</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {imagenes.map((item, index) => (
                  // eslint-disable-next-line react/jsx-no-comment-textnodes
                  <div key={index} className="border rounded-2xl p-5 bg-gray-50">
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={URL.createObjectURL(item.archivo)}
                      alt={`Imagen ${index + 1}`}
                      className="w-full h-64 object-cover rounded-xl"
                    />

                    <div className="mt-4">
                      <label className="block text-sm font-medium mb-2 text-black">
                        Descripción de esta imagen
                      </label>
                      <textarea
                        placeholder="Ej: Vista principal de la cancha sintética..."
                        value={item.descripcion}
                        onChange={(e) => handleDescripcionImagen(index, e.target.value)}
                        className="w-full border rounded-xl p-4 h-28"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => eliminarImagen(index)}
                      className="mt-4 bg-red-600 hover:bg-red-700 text-white px-6 py-2.5 rounded-xl text-sm font-medium"
                    >
                      Eliminar Imagen
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Estado */}
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={formData.estado}
              onChange={(e) => setFormData({ ...formData, estado: e.target.checked })}
            />
            <label className="font-medium text-black">Cancha Activa</label>
          </div>

          {/* Botones */}
          <div className="flex gap-4 pt-6">
            <button
              type="button"
              onClick={() => router.back()}
              className="flex-1 py-3 border border-gray-300 rounded-2xl text-black hover:bg-gray-100 font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 bg-green-600 hover:bg-green-700 text-white rounded-2xl font-semibold disabled:opacity-50"
            >
              {loading ? 'Guardando Cancha...' : 'Crear Cancha'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}