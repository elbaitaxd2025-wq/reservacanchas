/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/immutability */
'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

export default function ReservasPage() {

  const { user } = useAuth();
  const router = useRouter();

  const [canchas, setCanchas] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedCancha, setSelectedCancha] = useState(null);

  const [fecha, setFecha] = useState(
    new Date().toISOString().split('T')[0]
  );

  // CAMBIO: ahora es array
  const [horariosSeleccionados, setHorariosSeleccionados] = useState([]);

  const [horariosDisponibles, setHorariosDisponibles] = useState([]);

  const [reservando, setReservando] = useState(false);

  useEffect(() => {

    async function cargarCanchas() {

      const { data, error } = await supabase
        .from('canchas')
        .select('*')
        .eq('estado', true)
        .order('nombre');

      if (error) {

        console.log(error);

      } else {

        setCanchas(data || []);
      }

      setLoading(false);
    }

    cargarCanchas();

  }, []);

  useEffect(() => {

    if (!selectedCancha || !fecha) return;

    obtenerHorariosDisponibles();

  }, [selectedCancha, fecha]);

  async function obtenerHorariosDisponibles() {

    const inicio = parseInt(
      selectedCancha.hora_inicio.split(':')[0]
    );

    const fin = parseInt(
      selectedCancha.hora_fin.split(':')[0]
    );

    let horarios = [];

    for (let i = inicio; i <= fin; i++) {

      horarios.push(
        i.toString().padStart(2, '0') + ':00'
      );
    }

    const { data } = await supabase
      .from('reservas')
      .select('horario,estado')
      .eq(
        'cancha_id',
        selectedCancha.canchas_id
      )
      .eq('fecha', fecha);

    const ocupados = data
      ?.filter(
        r =>
          r.estado === 'pendiente' ||
          r.estado === 'reservado' ||
          r.estado === 'pagado'
      )
      .map(r => r.horario);

    const libres = horarios.filter(
      h => !ocupados.includes(h)
    );

    setHorariosDisponibles(libres);
  }

  // SELECCIONAR / QUITAR HORARIOS
  function toggleHorario(hora) {

    if (
      horariosSeleccionados.includes(hora)
    ) {

      setHorariosSeleccionados(
        horariosSeleccionados.filter(
          h => h !== hora
        )
      );

    } else {

      setHorariosSeleccionados([
        ...horariosSeleccionados,
        hora
      ]);
    }
  }

  // TOTAL
  const total =
    horariosSeleccionados.length *
    (selectedCancha?.precio || 0);

  async function handleReservar() {

    if (
      !selectedCancha ||
      !fecha ||
      horariosSeleccionados.length === 0
    ) {

      alert(
        'Selecciona fecha y horarios'
      );

      return;
    }

    if (!user) {

      alert(
        'Debes iniciar sesión'
      );

      return;
    }

    setReservando(true);

    const usuarioId =
      user?.usuarios_id || user?.id;

    // INSERTAR VARIAS RESERVAS
    const reservas = horariosSeleccionados.map(
      hora => ({
        usuario_id: usuarioId,

        cancha_id:
          selectedCancha.canchas_id,

        fecha,

        horario: hora,

        estado: 'pendiente'
      })
    );

    const { error } =
      await supabase
        .from('reservas')
        .insert(reservas);

    if (error) {

      console.log(error);

      alert(
        'Error al reservar'
      );

    } else {

      alert(
        'Reserva realizada correctamente'
      );

      router.push(
        '/mis-reservas'
      );
    }

    setReservando(false);
  }

  if (loading) {

    return (

      <div className="min-h-screen flex items-center justify-center">

        <p className="text-black text-2xl">

          Cargando canchas...

        </p>

      </div>
    )
  }

  return (

    <div className="min-h-screen bg-gray-100">

      <div className="max-w-7xl mx-auto px-6 py-8">

        <h1 className="text-4xl font-bold text-black mb-10">

          Reservar Cancha

        </h1>

        {/* TARJETAS */}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {canchas.map((cancha) => (

            <div
              key={cancha.canchas_id}

              onClick={() => {

                setSelectedCancha(cancha);

                setHorariosSeleccionados([]);
              }}

              className={`bg-white rounded-2xl overflow-hidden shadow-lg cursor-pointer border-4 transition ${selectedCancha?.canchas_id === cancha.canchas_id
                  ? 'border-blue-600'
                  : 'border-transparent'
                }`}

            >

              <div className="relative w-full h-64 bg-black">

                <Image
                  src={
                    cancha.imagen ||
                    'https://via.placeholder.com/600x400'
                  }
                  alt={cancha.nombre}
                  fill
                  className="object-contain"
                />

              </div>

              <div className="p-5">

                <h2 className="text-2xl font-bold text-black">

                  {cancha.nombre}

                </h2>

                <p className="text-gray-700 mt-2">

                  {cancha.descripcion}

                </p>

                <p className="text-green-600 text-2xl font-bold mt-4">

                  Bs. {cancha.precio}

                </p>

              </div>

            </div>

          ))}

        </div>

        {/* CANCHA SELECCIONADA */}

        {selectedCancha && (

          <div className="mt-14 bg-white rounded-3xl overflow-hidden shadow-xl">

            {/* IMAGEN GRANDE */}

            <div className="relative w-full h-screen bg-black">

              <Image
                src={
                  selectedCancha.imagen ||
                  'https://via.placeholder.com/1200x800'
                }
                alt={selectedCancha.nombre}
                fill
                className="object-contain"
              />

              <div className="absolute inset-0 bg-black/40 flex flex-col justify-end p-10">

                <h2 className="text-white text-5xl font-bold">

                  {selectedCancha.nombre}

                </h2>

                <p className="text-white text-2xl mt-3">

                  Bs. {selectedCancha.precio} por hora

                </p>

              </div>

            </div>

            <div className="p-8">

              {/* FECHA */}

              <label className="block font-bold text-black mb-2">

                Fecha

              </label>

              <input
                type="date"
                value={fecha}
                min={
                  new Date()
                    .toISOString()
                    .split('T')[0]
                }
                onChange={(e) =>
                  setFecha(
                    e.target.value
                  )
                }
                className="w-full border rounded-xl p-4 text-black"
              />

              {/* HORARIOS */}

              <div className="mt-8">

                <label className="block font-bold text-black mb-4">

                  Selecciona uno o varios horarios

                </label>

                <div className="grid grid-cols-4 gap-3">

                  {horariosDisponibles.map(
                    (hora) => (

                      <button
                        key={hora}
                        onClick={() =>
                          toggleHorario(hora)
                        }
                        className={`py-3 rounded-xl font-semibold transition ${horariosSeleccionados.includes(hora)
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-200 text-black'
                          }`}
                      >

                        {hora}

                      </button>

                    )

                  )}

                </div>

              </div>

              {/* HORARIOS SELECCIONADOS */}

              {horariosSeleccionados.length > 0 && (

                <div className="mt-8 bg-gray-100 p-5 rounded-2xl">

                  <h3 className="text-xl font-bold text-black mb-3">

                    Horarios Seleccionados
                  </h3>

                  <div className="flex flex-wrap gap-2">

                    {horariosSeleccionados.map(
                      hora => (

                        <span
                          key={hora}
                          className="bg-blue-600 text-white px-4 py-2 rounded-full"
                        >
                          {hora}
                        </span>

                      )
                    )}

                  </div>

                  <p className="mt-5 text-2xl font-bold text-green-600">

                    Total: Bs. {total}

                  </p>

                </div>

              )}

              {/* BOTON */}

              <button
                onClick={handleReservar}
                disabled={reservando}
                className="w-full mt-8 bg-blue-600 text-white py-4 rounded-xl text-xl font-bold"
              >

                {reservando
                  ? 'Procesando...'
                  : 'Confirmar Reserva'
                }

              </button>

            </div>

          </div>

        )}

      </div>

    </div>

  );

}