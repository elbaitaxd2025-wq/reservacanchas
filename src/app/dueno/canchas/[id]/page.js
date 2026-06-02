/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function EditarCancha() {
  const { id } = useParams();

  const [loading, setLoading] = useState(true);
  const [subiendo, setSubiendo] = useState(false);

  const [cancha, setCancha] = useState({
    nombre: '',
    descripcion: '',
    precio: '',
    ubicacion: '',
    telefono: '',
    capacidad: '',
    categoria: '',
    hora_inicio: '',
    hora_fin: '',
    portada_url: ''
  });

  const [imagenes, setImagenes] = useState([]);

  useEffect(() => {
    if (id) {
      cargarCancha();
      cargarImagenes();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function cargarCancha() {
    const { data, error } = await supabase
      .from('canchas')
      .select('*')
      .eq('canchas_id', id)
      .single();

    if (!error && data) {
      setCancha(data);
    }

    setLoading(false);
  }

  async function cargarImagenes() {
    const { data } = await supabase
      .from('cancha_imagenes')
      .select('*')
      .eq('cancha_id', id);

    setImagenes(data || []);
  }

  async function guardarCambios(e) {
    e.preventDefault();

    const { error } = await supabase
      .from('canchas')
      .update({
        nombre: cancha.nombre,
        descripcion: cancha.descripcion,
        precio: cancha.precio,
        ubicacion: cancha.ubicacion,
        telefono: cancha.telefono,
        capacidad: cancha.capacidad,
        categoria: cancha.categoria,
        hora_inicio: cancha.hora_inicio,
        hora_fin: cancha.hora_fin
      })
      .eq('canchas_id', id);

    if (!error) {
      alert('Cancha actualizada');
    }
  }

  async function subirPortada(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setSubiendo(true);

    const nombreArchivo = `${Date.now()}-${file.name}`;

    const { error } = await supabase.storage
      .from('canchas') // CAMBIAR SI TU BUCKET TIENE OTRO NOMBRE
      .upload(`portadas/${nombreArchivo}`, file);

    if (error) {
      alert(error.message);
      setSubiendo(false);
      return;
    }

    const {
      data: { publicUrl }
    } = supabase.storage
      .from('canchas')
      .getPublicUrl(`portadas/${nombreArchivo}`);

    await supabase
      .from('canchas')
      .update({
        portada_url: publicUrl
      })
      .eq('canchas_id', id);

    setCancha(prev => ({
      ...prev,
      portada_url: publicUrl
    }));

    setSubiendo(false);
  }

  async function subirImagenGaleria(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setSubiendo(true);

    const nombreArchivo = `${Date.now()}-${file.name}`;

    const { error } = await supabase.storage
      .from('canchas')
      .upload(`galeria/${nombreArchivo}`, file);

    if (error) {
      alert(error.message);
      setSubiendo(false);
      return;
    }

    const {
      data: { publicUrl }
    } = supabase.storage
      .from('canchas')
      .getPublicUrl(`galeria/${nombreArchivo}`);

    await supabase
      .from('cancha_imagenes')
      .insert({
        cancha_id: id,
        url: publicUrl,
        titulo: file.name
      });

    await cargarImagenes();

    setSubiendo(false);
  }

  async function eliminarImagen(imagenId) {
    await supabase
      .from('cancha_imagenes')
      .delete()
      .eq('imagen_id', imagenId);

    cargarImagenes();
  }

  if (loading) {
    return <p className="p-6">Cargando...</p>;
  }

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">
        Editar Cancha
      </h1>

      <form onSubmit={guardarCambios} className="space-y-4">

        <input
          className="w-full border p-2"
          placeholder="Nombre"
          value={cancha.nombre || ''}
          onChange={(e) =>
            setCancha({
              ...cancha,
              nombre: e.target.value
            })
          }
        />

        <textarea
          className="w-full border p-2"
          placeholder="Descripción"
          value={cancha.descripcion || ''}
          onChange={(e) =>
            setCancha({
              ...cancha,
              descripcion: e.target.value
            })
          }
        />

        <input
          type="number"
          className="w-full border p-2"
          placeholder="Precio"
          value={cancha.precio || ''}
          onChange={(e) =>
            setCancha({
              ...cancha,
              precio: e.target.value
            })
          }
        />

        <input
          className="w-full border p-2"
          placeholder="Ubicación"
          value={cancha.ubicacion || ''}
          onChange={(e) =>
            setCancha({
              ...cancha,
              ubicacion: e.target.value
            })
          }
        />

        <input
          className="w-full border p-2"
          placeholder="Teléfono"
          value={cancha.telefono || ''}
          onChange={(e) =>
            setCancha({
              ...cancha,
              telefono: e.target.value
            })
          }
        />

        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Guardar Cambios
        </button>
      </form>

      <hr className="my-8" />

      <h2 className="text-2xl font-bold mb-4">
        Portada
      </h2>

      {cancha.portada_url && (
        <img
          src={cancha.portada_url}
          alt="Portada"
          className="w-full h-72 object-cover rounded mb-4"
        />
      )}

      <input
        type="file"
        accept="image/*"
        onChange={subirPortada}
      />

      <hr className="my-8" />

      <h2 className="text-2xl font-bold mb-4">
        Galería
      </h2>

      <input
        type="file"
        accept="image/*"
        onChange={subirImagenGaleria}
      />

      {subiendo && (
        <p className="mt-2">Subiendo imagen...</p>
      )}

      <div className="grid md:grid-cols-3 gap-4 mt-6">
        {imagenes.map((img) => (
          <div
            key={img.imagen_id}
            className="border rounded p-2"
          >
            <img
              src={img.url}
              alt=""
              className="w-full h-40 object-cover rounded"
            />

            <button
              onClick={() =>
                eliminarImagen(img.imagen_id)
              }
              className="bg-red-600 text-white px-3 py-2 rounded mt-2"
            >
              Eliminar
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}