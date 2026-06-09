/* eslint-disable react-hooks/immutability */
/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';

export default function ReservaDetallePage() {
  const { user } = useAuth();
  const params = useParams();
  const router = useRouter();

  const [cancha, setCancha] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
  const [horariosDisponibles, setHorariosDisponibles] = useState([]);
  const [horariosSeleccionados, setHorariosSeleccionados] = useState([]);
  const [reservando, setReservando] = useState(false);
  const [mostrarOpcionesPago, setMostrarOpcionesPago] = useState(false);

  const [imagenes, setImagenes] = useState([]);
  const [imagenPrincipal, setImagenPrincipal] = useState('');

  useEffect(() => {
    cargarCancha();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (cancha && fecha) {
      obtenerHorariosDisponibles();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cancha, fecha]);

  async function cargarCancha() {
    const { data, error } = await supabase
      .from('canchas')
      .select('*')
      .eq('canchas_id', params.id)
      .single();

    if (error) console.error(error);
    else {
      setCancha(data);
      if (data?.portada_url) setImagenPrincipal(data.portada_url);
    }

    const { data: imagenesData } = await supabase
      .from('cancha_imagenes')
      .select('*')
      .eq('cancha_id', params.id)
      .order('imagen_id', { ascending: true });

    if (imagenesData) {
      setImagenes(imagenesData);
      if (!data?.portada_url && imagenesData.length > 0) {
        setImagenPrincipal(imagenesData[0].imagen_url);
      }
    }

    setLoading(false);
  }

  async function obtenerHorariosDisponibles() {
    const inicio = parseInt(cancha.hora_inicio.split(':')[0]);
    const fin = parseInt(cancha.hora_fin.split(':')[0]);

    let horarios = [];
    for (let i = inicio; i <= fin; i++) {
      horarios.push(i.toString().padStart(2, '0') + ':00');
    }

    const { data } = await supabase
      .from('reservas')
      .select('horario, estado')
      .eq('cancha_id', cancha.canchas_id)
      .eq('fecha', fecha);

    const ocupados = data
      ?.filter(r => ['pendiente', 'reservado', 'pagado'].includes(r.estado))
      .map(r => r.horario) || [];

    const libres = horarios.filter(h => !ocupados.includes(h));
    setHorariosDisponibles(libres);
  }

  function toggleHorario(hora) {
    setHorariosSeleccionados(prev =>
      prev.includes(hora) ? prev.filter(h => h !== hora) : [...prev, hora]
    );
  }

  const total = horariosSeleccionados.length * (cancha?.precio || 0);
  const montoReserva = cancha?.monto_reserva || 36;
  const totalReserva = horariosSeleccionados.length * montoReserva;
  const totalCompleto = total;

  // ====================== PROCESAR PAGO ======================
  async function procesarPago(tipo) {
    if (!user) {
      alert('Debes iniciar sesión para reservar');
      return;
    }
    if (horariosSeleccionados.length === 0) {
      alert('Selecciona al menos un horario');
      return;
    }

    setReservando(true);

    const usuarioId = user?.usuarios_id || user?.id;
    const monto = tipo === 'reserva' ? totalReserva : totalCompleto;
    const estado = tipo === 'reserva' ? 'pendiente' : 'pagado';

    const reservas = horariosSeleccionados.map(hora => ({
      usuario_id: usuarioId,
      cancha_id: cancha.canchas_id,
      fecha: fecha,
      horario: hora,
      estado: estado,
    }));

    console.log('Datos a insertar:', reservas);

    const { data, error } = await supabase
      .from('reservas')
      .insert(reservas)
      .select();

    if (error) {
      console.error('❌ Error Supabase:', error);
      alert(`Error al procesar el pago:\n${error.message}`);
    } else {
      console.log('✅ Reserva creada:', data);
      alert(`¡Reserva confirmada!\n\nMonto: Bs. ${monto} (${tipo === 'reserva' ? 'Seña' : 'Pago Completo'})`);
      router.push('/reservas');
    }

    setReservando(false);
    setMostrarOpcionesPago(false);
  }

  const handleContinuarAlPago = () => {
    if (!fecha || horariosSeleccionados.length === 0) {
      alert('Selecciona fecha y al menos un horario');
      return;
    }
    if (!user) {
      alert('Debes iniciar sesión para reservar');
      return;
    }
    setMostrarOpcionesPago(true);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-2xl">Cargando cancha...</div>;
  if (!cancha) return <div className="min-h-screen flex items-center justify-center text-2xl">Cancha no encontrada</div>;

  return (
    <div className="min-h-screen bg-gray-100">
      {/* HERO + Galería + Información (igual que en dueno) */}
      <div className="relative w-full h-[700px] md:h-[800px] overflow-hidden">
        <Image
          src={imagenPrincipal || cancha.portada_url || "https://via.placeholder.com/1920x1080?text=Sin+Imagen"}
          alt={cancha.nombre}
          fill
          priority
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/70 to-black/90" />

        <div className="absolute inset-0 flex flex-col justify-end p-8 md:p-16 text-white">
          <button onClick={() => router.back()} className="mb-6 w-fit bg-white/90 hover:bg-white text-black px-6 py-3 rounded-2xl font-semibold flex items-center gap-2 transition">
            ← Volver
          </button>
          <h1 className="text-5xl md:text-7xl font-bold mb-3">{cancha.nombre}</h1>
          <p className="text-4xl font-semibold">Bs. {cancha.precio} <span className="text-2xl">por hora</span></p>
          <p className="max-w-3xl mt-6 text-lg text-gray-200 leading-relaxed">{cancha.descripcion}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 md:p-8">
        {/* Galería e Información - copia del dueño si quieres */}
        {/* ... (puedes pegar la galería y sección de información del código del dueño) */}

        {/* RESERVA + PAGO */}
        <div className="bg-white rounded-3xl shadow-xl p-8">
          <h2 className="text-3xl font-bold text-black mb-6">Reservar</h2>

          {/* Fecha, horarios, total, etc. (mantén lo que ya tienes) */}

          {horariosSeleccionados.length > 0 && (
            <div className="mt-10 bg-gray-50 rounded-2xl p-6">
              <h3 className="text-xl font-bold mb-4">Horarios seleccionados</h3>
              <div className="flex flex-wrap gap-2">
                {horariosSeleccionados.map((hora) => (
                  <span key={hora} className="bg-blue-600 text-white px-5 py-2 rounded-full font-medium">
                    {hora}
                  </span>
                ))}
              </div>
              <p className="text-3xl font-bold text-green-600 mt-6">
                Total: Bs. {total}
              </p>

              <button
                onClick={handleContinuarAlPago}
                disabled={reservando}
                className="w-full mt-6 bg-green-600 hover:bg-green-700 text-white py-5 rounded-2xl text-xl font-bold transition disabled:opacity-70"
              >
                Continuar al Pago
              </button>
            </div>
          )}

          {/* El resto del código de opciones de pago (igual que el que tienes) */}
          {/* ... mantén tu sección de mostrarOpcionesPago ... */}
        </div>
      </div>
    </div>
  );
}