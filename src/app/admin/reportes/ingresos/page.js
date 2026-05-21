'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function ReporteIngresosPage() {
  const [pagos, setPagos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalIngresos, setTotalIngresos] = useState(0);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    obtenerPagos();
  }, []);

  async function obtenerPagos() {
    const { data, error } = await supabase
      .from('pagos')
      .select(`
        *,
        reservas (
          reservas_id,
          fecha,
          horario
        )
      `);

    if (error) {
      console.log(error);
    } else {
      setPagos(data);

      // calcular total ingresos
      const total = data.reduce(
        (acc, pago) => acc + Number(pago.monto),
        0
      );

      setTotalIngresos(total);
    }

    setLoading(false);
  }

  if (loading) {
    return (
      <p className="p-10 text-black">
        Cargando reporte...
      </p>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-10 text-black">
      <h1 className="text-4xl font-bold mb-8">
        Reporte de Ingresos
      </h1>

      {/* Card Total */}
      <div className="bg-green-600 text-white rounded-2xl p-8 shadow mb-10">
        <h2 className="text-2xl font-semibold mb-2">
          Total Ingresos
        </h2>

        <p className="text-5xl font-bold">
          Bs. {totalIngresos}
        </p>
      </div>

      {/* Tabla pagos */}
      <div className="bg-white rounded-2xl shadow overflow-hidden">
        <table className="w-full text-black">
          <thead className="bg-gray-200">
            <tr>
              <th className="p-4 text-left">
                ID Pago
              </th>

              <th className="p-4 text-left">
                Reserva
              </th>

              <th className="p-4 text-left">
                Fecha
              </th>

              <th className="p-4 text-left">
                Horario
              </th>

              <th className="p-4 text-left">
                Método
              </th>

              <th className="p-4 text-left">
                Estado
              </th>

              <th className="p-4 text-left">
                Monto
              </th>
            </tr>
          </thead>

          <tbody>
            {pagos.map((pago) => (
              <tr
                key={pago.pagos_id}
                className="border-t"
              >
                <td className="p-4">
                  {pago.pagos_id}
                </td>

                <td className="p-4">
                  #{pago.reserva_id}
                </td>

                <td className="p-4">
                  {pago.reservas?.fecha}
                </td>

                <td className="p-4">
                  {pago.reservas?.horario}
                </td>

                <td className="p-4">
                  {pago.metodo}
                </td>

                <td className="p-4">
                  {pago.estado}
                </td>

                <td className="p-4 font-bold text-green-700">
                  Bs. {pago.monto}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}