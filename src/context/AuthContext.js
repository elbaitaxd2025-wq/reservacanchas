'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    // --- ADVERTENCIA DE SEGURIDAD CRÍTICA ---
    // Almacenar y consultar contraseñas en texto plano como se hace aquí es una vulnerabilidad de seguridad MAYOR.
    // Para producción, DEBES usar los métodos de autenticación integrados de Supabase (ej. supabase.auth.signInWithPassword)
    // que manejan el hash de contraseñas, el almacenamiento seguro y los flujos de autenticación.
    const { data, error } = await supabase
      .from('usuarios')
      .select('usuarios_id, nombre, email, rol')
      .eq('email', email)
      .eq('password', password)
      .single();

    if (error || !data) {
      throw new Error('Correo o contraseña incorrectos');
    }

    const userData = {
      id: data.usuarios_id,
      nombre: data.nombre,
      email: data.email,
      role: data.rol,
      loginTime: new Date().toISOString(),
    };

    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    return userData;
  };

  const register = async (nombre, email, password) => {
    // --- ADVERTENCIA DE SEGURIDAD CRÍTICA ---
    // Almacenar contraseñas en texto plano como se hace aquí es una vulnerabilidad de seguridad MAYOR.
    // Para producción, DEBES usar los métodos de autenticación integrados de Supabase (ej. supabase.auth.signUp)
    // que manejan el hash de contraseñas y el almacenamiento seguro.
    const { data, error } = await supabase
      .from('usuarios')
      .insert([
        { nombre, email, password, rol: 'user' }
      ])
      .select()
      .single();

    if (error) {
      throw new Error(error.message || 'Error al registrar el usuario');
    }
    return data;
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de AuthProvider');
  }
  return context;
}
