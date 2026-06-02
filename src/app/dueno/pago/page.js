'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

export default function PagosPage() {
  const { user } = useAuth();

  const [pagos, setPagos] = useState([]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability
    if (user) cargarPagos();
  }, [user]);

  async function cargarPagos() {
    const { data } = await supabase
      .from('pagos')
      .select('*');

    setPagos(data || []);
  }

  const total = pagos.reduce(
    (acc, p) => acc + Number(p.monto),
    0
  );

  return (
    <div>
      <h1>Pagos</h1>

      <h2>Total: Bs. {total}</h2>

      {pagos.map(p => (
        <div key={p.pagos_id}>
          <p>Monto: {p.monto}</p>
          <p>Método: {p.metodo}</p>
          <p>Estado: {p.estado}</p>
        </div>
      ))}
    </div>
  );
}