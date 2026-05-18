import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';

export default function Login() {
  const { login } = useAppContext();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    if (!login(username, password)) {
      setError('Credenciales incorrectas');
    }
  };

  return (
    <div className="card" style={{ maxWidth: '400px', margin: '2rem auto' }}>
      <h2 className="card-title text-center">Ingreso al Sistema</h2>
      <p className="text-center mb-1 text-light">Sistema de Panadería</p>
      
      {error && <p className="text-error text-center mb-1">{error}</p>}
      
      <form onSubmit={handleLogin}>
        <div className="mb-1">
          <label>Usuario</label>
          <input 
            type="text" 
            className="input-field mt-1" 
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            autoComplete="off"
          />
        </div>
        
        <div className="mb-1">
          <label>Contraseña</label>
          <input 
            type="password" 
            className="input-field mt-1" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        
        <button type="submit" className="btn">Ingresar</button>
      </form>
    </div>
  );
}
