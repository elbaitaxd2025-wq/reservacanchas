/* eslint-disable @next/next/no-img-element */
/* eslint-disable react/jsx-no-comment-textnodes */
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

  const [imagen, setImagen] = useState('');

  const [horaInicio, setHoraInicio] = useState('08:00');
  const [horaFin, setHoraFin] = useState('22:00');

  const [estado, setEstado] = useState(true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    obtenerCancha();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function obtenerCancha() {

    const { data, error } = await supabase
      .from('canchas')
      .select('*')
      .eq('canchas_id', params.id)
      .single();

    if (error) {
      console.log(error);
      return;
    }

    setNombre(data.nombre || '');
    setDescripcion(data.descripcion || '');
    setPrecio(data.precio || '');

    // NUEVO
    setImagen(data.imagen || '');

    setHoraInicio(data.hora_inicio || '08:00');
    setHoraFin(data.hora_fin || '22:00');

    setEstado(data.estado);
  }

  async function actualizarCancha(e) {

    e.preventDefault();

    const { error } = await supabase
      .from('canchas')
      .update({
        nombre,
        descripcion,
        precio,

        // NUEVO
        imagen,

        hora_inicio: horaInicio,
        hora_fin: horaFin,
        estado
      })
      .eq('canchas_id', params.id);

    if (error) {

      console.log(error);

      alert('Error al actualizar');
      return;
    }

    alert('Cancha actualizada');

    router.push('/admin/canchas');
  }

  return (
    <div className="min-h-screen bg-gray-100 p-10">

      <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-xl">

        <button
          onClick={() => router.back()}
          className="mb-6 bg-gray-700 hover:bg-gray-800 text-white px-5 py-2 rounded-lg"
        >
          ← Retroceder
        </button>

        <h1 className="text-4xl font-bold text-black mb-8">
          Editar Cancha
        </h1>

        <form
          onSubmit={actualizarCancha}
          className="space-y-6"
        >

          {/* NOMBRE */}
          <div>

            <label className="block mb-2 text-black font-semibold">
              Nombre
            </label>

            <input
              type="text"
              value={nombre}
              onChange={(e)=>setNombre(e.target.value)}
              className="w-full border p-4 rounded-xl text-black"
            />

          </div>

          {/* DESCRIPCIÓN */}

          <div>

            <label className="block mb-2 text-black font-semibold">
              Descripción
            </label>

            <textarea
              value={descripcion}
              onChange={(e)=>setDescripcion(e.target.value)}
              className="w-full border p-4 rounded-xl text-black"
              rows={4}
            />

          </div>

          {/* PRECIO */}

          <div>

            <label className="block mb-2 text-black font-semibold">
              Precio por Hora
            </label>

            <input
              type="number"
              value={precio}
              onChange={(e)=>setPrecio(e.target.value)}
              className="w-full border p-4 rounded-xl text-black"
            />

          </div>

          {/* IMAGEN NUEVA */}

          <div>

            <label className="block mb-2 text-black font-semibold">
              URL Imagen
            </label>

            <input
              type="text"
              value={imagen}
              onChange={(e)=>setImagen(e.target.value)}
              className="w-full border p-4 rounded-xl text-black"
            />

          </div>

          {/* PREVISUALIZAR IMAGEN */}

          {imagen && (

            <div>

              <p className="mb-2 font-semibold text-black">
                Vista previa:
              // eslint-disable-next-line react/jsx-no-comment-textnodes
              </p>

              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imagen}
                alt="Cancha"
                className="w-full h-56 object-cover rounded-xl border"
              />

            </div>

          )}

          {/* HORAS */}

          <div className="grid grid-cols-2 gap-6">

            <div>

              <label className="block mb-2 text-black font-semibold">
                Disponible Desde
              </label>

              <input
                type="time"
                value={horaInicio}
                onChange={(e)=>setHoraInicio(e.target.value)}
                className="w-full border p-4 rounded-xl text-black"
              />

            </div>

            <div>

              <label className="block mb-2 text-black font-semibold">
                Disponible Hasta
              </label>

              <input
                type="time"
                value={horaFin}
                onChange={(e)=>setHoraFin(e.target.value)}
                className="w-full border p-4 rounded-xl text-black"
              />

            </div>

          </div>

          {/* ESTADO */}

          <div className="flex items-center gap-3">

            <input
              type="checkbox"
              checked={estado}
              onChange={(e)=>setEstado(e.target.checked)}
            />

            <label className="text-black">
              Cancha Activa
            </label>

          </div>

          {/* BOTONES */}

          <div className="flex gap-4">

            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-3 rounded-xl"
            >
              Guardar Cambios
            </button>

            <button
              type="button"
              onClick={()=>router.push('/admin/canchas')}
              className="bg-gray-500 text-white px-6 py-3 rounded-xl"
            >
              Cancelar
            </button>

          </div>

        </form>

      </div>

    </div>
  );
}