import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './store/AuthContext.jsx';
import ProtectedRoute  from './components/ProtectedRoute.jsx';
import Login        from './pages/Login.jsx';
import Callback     from './pages/Callback.jsx';
import Layout       from './pages/Layout.jsx';
import Dashboard    from './pages/Dashboard.jsx';
import Transactions from './pages/Transactions.jsx';
import QRDetails    from './pages/QRDetails.jsx';
import Language     from './pages/Language.jsx';
import Support      from './pages/Support.jsx';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login"      element={<Login/>}/>
          <Route path="/redirected" element={<Callback/>}/>

          {/* Protected */}
          <Route path="/" element={<ProtectedRoute><Layout/></ProtectedRoute>}>
            <Route index                element={<Navigate to="/dashboard" replace/>}/>
            <Route path="dashboard"     element={<Dashboard/>}/>
            <Route path="transactions"  element={<Transactions/>}/>
            <Route path="qr"            element={<QRDetails/>}/>
            <Route path="language"      element={<Language/>}/>
            <Route path="support"       element={<Support/>}/>
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace/>}/>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
