'use client';

import { useRouter } from 'next/navigation';

export default function GestionarReservas() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-6xl mx-auto px-6">
        
        {/* Botón Volver - Estilo consistente */}
        <button
          onClick={() => router.back()}
          className="mb-8 w-fit bg-white/90 hover:bg-white text-black px-6 py-3 rounded-2xl font-semibold flex items-center gap-2 transition shadow-md"
        >
          ← Volver
        </button>

        <h1 className="text-4xl font-bold mb-10">Gestionar Reservas</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Ver Todas las Reservas */}
          <div 
            onClick={() => router.push('/admin/reservas/todas')}
            className="bg-white p-8 rounded-2xl shadow hover:shadow-xl cursor-pointer transition border border-transparent hover:border-blue-500"
          >
            <h2 className="text-2xl font-bold">Ver Todas las Reservas</h2>
            <p className="text-gray-600 mt-3">Lista completa de todas las reservas del sistema</p>
          </div>

          {/* Reservas Pendientes */}
          <div 
            onClick={() => router.push('/admin/reservas/pendientes')}
            className="bg-white p-8 rounded-2xl shadow hover:shadow-xl cursor-pointer transition border border-transparent hover:border-orange-500"
          >
            <h2 className="text-2xl font-bold text-orange-600">Reservas Pendientes</h2>
            <p className="text-gray-600 mt-3">Reservas que necesitan confirmación</p>
          </div>

          {/* Historial de Reservas */}
          <div 
            onClick={() => router.push('/admin/reservas/historial')}
            className="bg-white p-8 rounded-2xl shadow hover:shadow-xl cursor-pointer transition border border-transparent hover:border-purple-500"
          >
            <h2 className="text-2xl font-bold">Historial de Reservas</h2>
            <p className="text-gray-600 mt-3">Reservas pasadas y completadas</p>
          </div>

        </div>
      </div>
    </div>
  );
}