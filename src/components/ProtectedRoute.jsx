import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../store/AuthContext.jsx';
import { Spinner } from './UI.jsx';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--bg)' }}>
      <div style={{ textAlign:'center' }}>
        <Spinner size={40}/>
        <p style={{ marginTop:14, color:'var(--text-muted)', fontSize:14 }}>Loading…</p>
      </div>
    </div>
  );
  return user ? children : <Navigate to="/login" replace/>;
}
