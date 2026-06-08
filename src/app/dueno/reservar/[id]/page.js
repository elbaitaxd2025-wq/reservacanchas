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

  // === NUEVOS ESTADOS PARA PAGO ===
  const [mostrarOpcionesPago, setMostrarOpcionesPago] = useState(false);
  const [tipoPagoSeleccionado, setTipoPagoSeleccionado] = useState(null);

  // Galería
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
  const montoReserva = cancha?.monto_reserva || 20;
  const totalReserva = horariosSeleccionados.length * montoReserva;
  const totalCompleto = total;

  // Función original (la mantengo intacta)
  async function handleReservar() {
    if (!fecha || horariosSeleccionados.length === 0) {
      alert('Selecciona fecha y al menos un horario');
      return;
    }
    if (!user) {
      alert('Debes iniciar sesión para reservar');
      return;
    }
    setReservando(true);

    const usuarioId = user?.usuarios_id || user?.id;
    const reservas = horariosSeleccionados.map(hora => ({
      usuario_id: usuarioId,
      cancha_id: cancha.canchas_id,
      fecha,
      horario: hora,
      estado: 'pendiente',
    }));

    const { error } = await supabase.from('reservas').insert(reservas);

    if (error) {
      console.error(error);
      alert('Error al realizar la reserva');
    } else {
      alert('¡Reserva realizada con éxito!');
      router.push('/dueno/reservas');
    }
    setReservando(false);
  }

  // Nueva función para mostrar opciones de pago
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

  // Procesar pago con QR
  async function procesarPago(tipo) {
    setReservando(true);
    setTipoPagoSeleccionado(tipo);

    const usuarioId = user?.usuarios_id || user?.id;
    const monto = tipo === 'reserva' ? totalReserva : totalCompleto;
    const estado = tipo === 'reserva' ? 'pendiente' : 'pagado';

    const reservas = horariosSeleccionados.map(hora => ({
      usuario_id: usuarioId,
      cancha_id: cancha.canchas_id,
      fecha,
      horario: hora,
      monto: monto,
      estado: estado,
      metodo_pago: tipo === 'reserva' ? 'seña' : 'completo'
    }));

    const { error } = await supabase.from('reservas').insert(reservas);

    if (error) {
      console.error(error);
      alert('Error al procesar el pago');
    } else {
      alert(`¡Reserva confirmada!\n\nMonto pagado: Bs. ${monto} (${tipo === 'reserva' ? 'Seña' : 'Pago Completo'})`);
      router.push('/reservas'); // Cambia según tu ruta
    }

    setReservando(false);
    setMostrarOpcionesPago(false);
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center text-2xl">Cargando cancha...</div>;
  if (!cancha) return <div className="min-h-screen flex items-center justify-center text-2xl">Cancha no encontrada</div>;

  return (
    <div className="min-h-screen bg-gray-100">
      {/* HERO - sin cambios */}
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
          <button
            onClick={() => router.back()}
            className="mb-6 w-fit bg-white/90 hover:bg-white text-black px-6 py-3 rounded-2xl font-semibold flex items-center gap-2 transition"
          >
            ← Volver
          </button>
          <h1 className="text-5xl md:text-7xl font-bold mb-3">{cancha.nombre}</h1>
          <p className="text-4xl font-semibold">Bs. {cancha.precio} <span className="text-2xl">por hora</span></p>
          <p className="max-w-3xl mt-6 text-lg text-gray-200 leading-relaxed">{cancha.descripcion}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 md:p-8">
        {/* GALERÍA - sin cambios */}
        {imagenes.length > 0 && (
          <div className="bg-white rounded-3xl shadow-xl p-8 mb-12">
            <h2 className="text-3xl font-bold text-black mb-8">Galería</h2>
            <div className="relative h-[520px] md:h-[620px] rounded-3xl overflow-hidden mb-10 shadow-2xl">
              <Image src={imagenPrincipal} alt="Imagen principal" fill className="object-cover" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {imagenes.map((img) => (
                <div key={img.imagen_id} className={`relative h-40 rounded-2xl overflow-hidden cursor-pointer border-4 transition-all ${imagenPrincipal === img.imagen_url ? 'border-blue-600 scale-105 shadow-md' : 'border-transparent hover:border-gray-300'}`} onClick={() => setImagenPrincipal(img.imagen_url)}>
                  <Image src={img.imagen_url} alt={img.descripcion || ''} fill className="object-cover hover:scale-110 transition-transform duration-300" />
                  {img.descripcion && (
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3 text-white text-xs leading-tight">
                      {img.descripcion.length > 65 ? img.descripcion.substring(0, 62) + '...' : img.descripcion}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* INFORMACIÓN - sin cambios */}
        <div className="bg-white rounded-3xl shadow-xl p-8 mb-10">
          <h2 className="text-3xl font-bold text-black mb-6">Información</h2>
          <p className="text-gray-700 text-lg leading-relaxed">{cancha.descripcion}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
            <div className="bg-gray-50 rounded-2xl p-6">
              <p className="font-bold text-lg">Horarios</p>
              <p className="text-xl text-gray-800 mt-2">{cancha.hora_inicio} - {cancha.hora_fin}</p>
            </div>
            <div className="bg-gray-50 rounded-2xl p-6">
              <p className="font-bold text-lg">Precio por hora</p>
              <p className="text-4xl font-bold text-green-600 mt-2">Bs. {cancha.precio}</p>
            </div>
          </div>
        </div>

        {/* RESERVA - Se mantiene igual + nuevo botón */}
        <div className="bg-white rounded-3xl shadow-xl p-8">
          <h2 className="text-3xl font-bold text-black mb-6">Reservar</h2>

          <input
            type="date"
            value={fecha}
            min={new Date().toISOString().split('T')[0]}
            onChange={(e) => setFecha(e.target.value)}
            className="w-full border border-gray-300 rounded-2xl p-4 text-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-8">
            {horariosDisponibles.map((hora) => (
              <button
                key={hora}
                onClick={() => toggleHorario(hora)}
                className={`py-4 rounded-2xl font-semibold transition text-lg ${horariosSeleccionados.includes(hora) ? 'bg-blue-600 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-800'}`}
              >
                {hora}
              </button>
            ))}
          </div>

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

              {/* Botón modificado */}
              <button
                onClick={handleContinuarAlPago}
                className="w-full mt-6 bg-green-600 hover:bg-green-700 text-white py-5 rounded-2xl text-xl font-bold transition"
              >
                Continuar al Pago
              </button>
            </div>
          )}

          {/* === NUEVA SECCIÓN: OPCIONES DE PAGO CON QR === */}
          {mostrarOpcionesPago && (
            <div className="mt-8 bg-white border-2 border-gray-200 rounded-3xl p-8">
              <h3 className="text-2xl font-bold text-center mb-8">Elige cómo quieres pagar</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Opción 1: Solo Reserva */}
                <div 
                  onClick={() => procesarPago('reserva')}
                  className="border-2 border-blue-500 p-8 rounded-3xl cursor-pointer hover:bg-blue-50 transition-all text-center"
                >
                  <p className="font-semibold text-xl mb-3">Pagar Solo la reserva</p>
                  <p className="text-5xl font-bold text-blue-600">Bs. {totalReserva}</p>
                  <p className="text-sm text-gray-600 mt-2 mb-6">Reserva confirmada al instante</p>
                  
                  {cancha?.qr_reserva && (
                    <div className="mx-auto w-52 h-52 border rounded-2xl overflow-hidden mb-6">
                      <img src={cancha.qr_reserva} alt="QR Reserva" className="w-full h-full object-contain" />
                    </div>
                  )}
                  <button className="w-full bg-blue-600 text-white py-4 rounded-2xl font-semibold">
                    Pagar con QR - Seña
                  </button>
                </div>

                {/* Opción 2: Pago Completo */}
                <div 
                  onClick={() => procesarPago('completo')}
                  className="border-2 border-green-600 p-8 rounded-3xl cursor-pointer hover:bg-green-50 transition-all text-center"
                >
                  <p className="font-semibold text-xl mb-3">Pagar Todo</p>
                  <p className="text-5xl font-bold text-green-600">Bs. {totalCompleto}</p>
                  <p className="text-sm text-gray-600 mt-2 mb-6">Sin pagos pendientes</p>
                  
                  {cancha?.qr_completo && (
                    <div className="mx-auto w-52 h-52 border rounded-2xl overflow-hidden mb-6">
                      <img src={cancha.qr_completo} alt="QR Completo" className="w-full h-full object-contain" />
                    </div>
                  )}
                  <button className="w-full bg-green-600 text-white py-4 rounded-2xl font-semibold">
                    Pagar con QR - Completo
                  </button>
                </div>
              </div>

              <button
                onClick={() => setMostrarOpcionesPago(false)}
                className="mt-8 w-full text-gray-500 hover:text-gray-700 py-3 font-medium"
              >
                ← Volver
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}