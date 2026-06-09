/* eslint-disable jsx-a11y/alt-text */
/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function EditarCancha() {
  const params = useParams();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Campos principales
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [precio, setPrecio] = useState('');           // Precio hora completa
  const [montoReserva, setMontoReserva] = useState(''); // Seña / Reserva
  const [horaInicio, setHoraInicio] = useState('08:00');
  const [horaFin, setHoraFin] = useState('22:00');
  const [estado, setEstado] = useState(true);

  // QRs
  const [qrReservaActual, setQrReservaActual] = useState(null);
  const [qrCompletoActual, setQrCompletoActual] = useState(null);
  
  const [qrReservaNuevo, setQrReservaNuevo] = useState(null);
  const [qrCompletoNuevo, setQrCompletoNuevo] = useState(null);

  const [qrReservaPreview, setQrReservaPreview] = useState(null);
  const [qrCompletoPreview, setQrCompletoPreview] = useState(null);

  const [imagenes, setImagenes] = useState([]);

  useEffect(() => {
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
      console.error(error);
      return;
    }

    setNombre(data.nombre || '');
    setDescripcion(data.descripcion || '');
    setPrecio(data.precio || '');
    setMontoReserva(data.monto_reserva || '');
    setHoraInicio(data.hora_inicio || '08:00');
    setHoraFin(data.hora_fin || '22:00');
    setEstado(data.estado ?? true);

    setQrReservaActual(data.qr_reserva);
    setQrCompletoActual(data.qr_completo);

    // Cargar imágenes
    const { data: imagenesData } = await supabase
      .from('cancha_imagenes')
      .select('*')
      .eq('cancha_id', params.id)
      .order('imagen_id', { ascending: true });

    setImagenes(imagenesData || []);
  }

  // Manejo de nuevos QRs (vista previa)
  const handleQrReservaChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setQrReservaNuevo(file);
    setQrReservaPreview(URL.createObjectURL(file));
  };

  const handleQrCompletoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setQrCompletoNuevo(file);
    setQrCompletoPreview(URL.createObjectURL(file));
  };

  // Subir imágenes (ya existente)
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
        continue;
      }

      const { data: urlData } = supabase.storage.from('canchas').getPublicUrl(fileName);

      await supabase.from('cancha_imagenes').insert({
        cancha_id: params.id,
        imagen_url: urlData.publicUrl,
        descripcion: '',
      });
    }

    obtenerCancha();
    setLoading(false);
  }

  async function actualizarCancha(e) {
    e.preventDefault();
    setSaving(true);

    let qrReservaUrl = qrReservaActual;
    let qrCompletoUrl = qrCompletoActual;

    // Subir nuevo QR Reserva
    if (qrReservaNuevo) {
      const fileName = `qr_reserva/${params.id}/${Date.now()}-${qrReservaNuevo.name}`;
      const { data: uploadData } = await supabase.storage
        .from('canchas')
        .upload(fileName, qrReservaNuevo);

      if (uploadData) {
        const { data: urlData } = supabase.storage.from('canchas').getPublicUrl(fileName);
        qrReservaUrl = urlData.publicUrl;
      }
    }

    // Subir nuevo QR Completo
    if (qrCompletoNuevo) {
      const fileName = `qr_completo/${params.id}/${Date.now()}-${qrCompletoNuevo.name}`;
      const { data: uploadData } = await supabase.storage
        .from('canchas')
        .upload(fileName, qrCompletoNuevo);

      if (uploadData) {
        const { data: urlData } = supabase.storage.from('canchas').getPublicUrl(fileName);
        qrCompletoUrl = urlData.publicUrl;
      }
    }

    const { error } = await supabase
      .from('canchas')
      .update({
        nombre,
        descripcion,
        precio,
        monto_reserva: montoReserva,
        hora_inicio: horaInicio,
        hora_fin: horaFin,
        estado,
        qr_reserva: qrReservaUrl,
        qr_completo: qrCompletoUrl,
      })
      .eq('canchas_id', params.id);

    if (error) {
      console.error(error);
      alert('Error al actualizar la cancha');
    } else {
      alert('Cancha actualizada correctamente');
      router.push('/dueno/canchas');
    }

    setSaving(false);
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
          {/* Información básica */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block mb-2 font-semibold text-black">Nombre</label>
              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full border p-4 rounded-2xl"
                required
              />
            </div>

            <div>
              <label className="block mb-2 font-semibold text-black">Precio por Hora (Bs.)</label>
              <input
                type="number"
                value={precio}
                onChange={(e) => setPrecio(e.target.value)}
                className="w-full border p-4 rounded-2xl"
                required
              />
            </div>

            <div>
              <label className="block mb-2 font-semibold text-black">Monto de Reserva / Seña (Bs.)</label>
              <input
                type="number"
                value={montoReserva}
                onChange={(e) => setMontoReserva(e.target.value)}
                className="w-full border p-4 rounded-2xl"
                placeholder="20"
                required
              />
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

          {/* Sección QR */}
          <div className="bg-gray-50 p-6 rounded-2xl border">
            <h2 className="text-2xl font-bold mb-6">Códigos QR de Pago</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* QR Reserva */}
              <div>
                <label className="block mb-2 font-semibold">QR Reserva (Seña)</label>
                {qrReservaActual && !qrReservaPreview && (
                  <img src={qrReservaActual} alt="QR Actual Reserva" className="w-40 h-40 object-contain border rounded-xl mb-3" />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleQrReservaChange}
                  className="w-full border p-3 rounded-xl"
                />
                {qrReservaPreview && <img src={qrReservaPreview} className="mt-4 w-40 h-40 object-contain border rounded-xl" />}
              </div>

              {/* QR Completo */}
              <div>
                <label className="block mb-2 font-semibold">QR Pago Completo</label>
                {qrCompletoActual && !qrCompletoPreview && (
                  <img src={qrCompletoActual} alt="QR Actual Completo" className="w-40 h-40 object-contain border rounded-xl mb-3" />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleQrCompletoChange}
                  className="w-full border p-3 rounded-xl"
                />
                {qrCompletoPreview && <img src={qrCompletoPreview} className="mt-4 w-40 h-40 object-contain border rounded-xl" />}
              </div>
            </div>
          </div>

          {/* Subir Imágenes y Galería (sin cambios) */}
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

          <div>
            <h2 className="text-2xl font-bold mb-6">Galería de Imágenes</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {imagenes.map((img) => (
                <div key={img.imagen_id} className="border rounded-2xl p-5 bg-gray-50">
                  <img src={img.imagen_url} alt="" className="w-full h-64 object-cover rounded-xl" />
                  <textarea
                    defaultValue={img.descripcion || ''}
                    onBlur={(e) => actualizarDescripcion(img.imagen_id, e.target.value)}
                    placeholder="Descripción de la imagen..."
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
              disabled={saving}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-2xl font-semibold disabled:opacity-70"
            >
              {saving ? 'Guardando...' : 'Guardar Cambios'}
            </button>
            <button
              type="button"
              onClick={() => router.push('/dueno/canchas')}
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