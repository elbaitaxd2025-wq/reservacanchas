/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function EditarCancha() {
  const params = useParams();
  const router = useRouter();

  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [precio, setPrecio] = useState('');
  const [horaInicio, setHoraInicio] = useState('08:00');
  const [horaFin, setHoraFin] = useState('22:00');
  const [estado, setEstado] = useState(true);
  const [loading, setLoading] = useState(false);

  const [imagenes, setImagenes] = useState([]);
  const [duenos, setDuenos] = useState([]);
  const [usuarioId, setUsuarioId] = useState('');

  useEffect(() => {
    obtenerDuenos();
    obtenerCancha();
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
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function obtenerCancha() {
    // Cancha
    const { data, error } = await supabase
      .from('canchas')
      .select('*')
      .eq('canchas_id', params.id)
      .single();

    if (error) {
      console.error(error);
      return;
    }

    setNombre(data.nombre || '');
    setDescripcion(data.descripcion || '');
    setPrecio(data.precio || '');
    setHoraInicio(data.hora_inicio || '08:00');
    setHoraFin(data.hora_fin || '22:00');
    setEstado(data.estado);
    setUsuarioId(data.usuario_id || '');

    // Imágenes
    const { data: imagenesData, error: imagenesError } = await supabase
      .from('cancha_imagenes')
      .select('*')
      .eq('cancha_id', params.id)
      .order('imagen_id', { ascending: true });

    if (imagenesError) console.error(imagenesError);
    else setImagenes(imagenesData || []);
  }

  // Subir imágenes
  async function handleUpload(e) {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setLoading(true);

    for (const file of files) {
      const fileName = `${Date.now()}-${file.name}`;

      const { error: uploadError } = await supabase.storage
        .from('canchas')
        .upload(fileName, file);

      if (uploadError) {
        console.error(uploadError);
        alert('Error al subir imagen');
        continue;
      }

      const { data: urlData } = supabase.storage
        .from('canchas')
        .getPublicUrl(fileName);

      const { error: insertError } = await supabase
        .from('cancha_imagenes')
        .insert({
          cancha_id: params.id,
          imagen_url: urlData.publicUrl,
          descripcion: '',
        });

      if (insertError) console.error(insertError);
    }

    obtenerCancha(); // Recargar imágenes
    setLoading(false);
    alert('Imágenes subidas correctamente');
  }

  // Actualizar descripción
  async function actualizarDescripcion(imagen_id, nuevaDescripcion) {
    const { error } = await supabase
      .from('cancha_imagenes')
      .update({ descripcion: nuevaDescripcion })
      .eq('imagen_id', imagen_id);

    if (error) console.error(error);
  }

  // Eliminar imagen
  async function eliminarImagen(imagen_id) {
    if (!confirm('¿Estás seguro de eliminar esta imagen?')) return;

    const { error } = await supabase
      .from('cancha_imagenes')
      .delete()
      .eq('imagen_id', imagen_id);

    if (error) {
      console.error(error);
      alert('Error al eliminar la imagen');
    } else {
      setImagenes(prev => prev.filter(img => img.imagen_id !== imagen_id));
    }
  }

  // Actualizar cancha principal
  async function actualizarCancha(e) {
    e.preventDefault();

    const { error } = await supabase
      .from('canchas')
      .update({
        nombre,
        descripcion,
        precio,
        hora_inicio: horaInicio,
        hora_fin: horaFin,
        estado,
        usuario_id: usuarioId, // 👈 ESTE ES EL QUE TE FALTA
      })
      .eq('canchas_id', params.id);

    if (error) {
      console.error(error);
      alert('Error al actualizar la cancha');
    } else {
      alert('Cancha actualizada correctamente');
      router.push('/admin/canchas');
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6 md:p-10">
      <div className="max-w-5xl mx-auto bg-white p-8 rounded-3xl shadow-xl">
         <button
        onClick={() => router.back()}
        className="mb-8 w-fit bg-white/90 hover:bg-white text-black px-6 py-3 rounded-2xl font-semibold flex items-center gap-2 transition shadow-md"
      >
        ← Volver
      </button>

        <h1 className="text-4xl font-bold text-black mb-8">Editar Cancha</h1>

        <form onSubmit={actualizarCancha} className="space-y-8">
          {/* Campos principales */}
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

  {/* Nombre */}
  <div>
    <label className="block mb-2 font-semibold text-black">
      Nombre
    </label>

    <input
      type="text"
      value={nombre}
      onChange={(e) => setNombre(e.target.value)}
      className="w-full border p-4 rounded-2xl"
    />
  </div>

  {/* Precio */}
  <div>
    <label className="block mb-2 font-semibold text-black">
      Precio por Hora (Bs.)
    </label>

    <input
      type="number"
      value={precio}
      onChange={(e) => setPrecio(e.target.value)}
      className="w-full border p-4 rounded-2xl"
    />
  </div>

  {/* Dueño */}
  <div>
    <label className="block mb-2 font-semibold text-black">
      Dueño de la Cancha
    </label>

    <select
      value={usuarioId}
      onChange={(e) => setUsuarioId(e.target.value)}
      className="w-full border p-4 rounded-2xl"
    >
      <option value="">
        Sin dueño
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

</div>

          <div>
            <label className="block mb-2 font-semibold text-black">Descripción General</label>
            <textarea
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={4}
              className="w-full border p-4 rounded-2xl"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block mb-2 font-semibold text-black">Hora Inicio</label>
              <input
                type="time"
                value={horaInicio}
                onChange={(e) => setHoraInicio(e.target.value)}
                className="w-full border p-4 rounded-2xl"
              />
            </div>
            <div>
              <label className="block mb-2 font-semibold text-black">Hora Fin</label>
              <input
                type="time"
                value={horaFin}
                onChange={(e) => setHoraFin(e.target.value)}
                className="w-full border p-4 rounded-2xl"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={estado}
              onChange={(e) => setEstado(e.target.checked)}
            />
            <label className="text-black font-medium">Cancha Activa</label>
          </div>

          {/* Subir Imágenes */}
          <div>
            <label className="block mb-2 font-semibold text-black">Agregar Nuevas Imágenes</label>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleUpload}
              className="w-full border p-4 rounded-2xl"
            />
            {loading && <p className="text-blue-600 mt-2">Subiendo imágenes...</p>}
          </div>

          {/* Galería Editable */}
          <div>
            <h2 className="text-2xl font-bold mb-6">Galería de Imágenes</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {imagenes.map((img) => (
                <div key={img.imagen_id} className="border rounded-2xl p-5 bg-gray-50">
                  <img
                    src={img.imagen_url}
                    alt=""
                    className="w-full h-64 object-cover rounded-xl"
                  />

                  <textarea
                    defaultValue={img.descripcion || ''}
                    onBlur={(e) => actualizarDescripcion(img.imagen_id, e.target.value)}
                    placeholder="Escribe una descripción para esta imagen..."
                    className="w-full mt-4 border rounded-xl p-4 text-black"
                    rows={3}
                  />

                  <button
                    type="button"
                    onClick={() => eliminarImagen(img.imagen_id)}
                    className="mt-4 bg-red-600 hover:bg-red-700 text-white px-6 py-2.5 rounded-xl text-sm font-medium"
                  >
                    Eliminar Imagen
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Botones */}
          <div className="flex gap-4 pt-6">
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-2xl font-semibold"
            >
              Guardar Cambios
            </button>
            <button
              type="button"
              onClick={() => router.push('/admin/canchas')}
              className="bg-gray-500 hover:bg-gray-600 text-white px-8 py-3 rounded-2xl font-semibold"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}