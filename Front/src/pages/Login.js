import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../utils/api';
import { saveSession } from '../utils/auth';
import '../styles/Login.css';

const Login = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (!username || !password) {
      setError('Por favor, preencha todos os campos');
      setIsLoading(false);
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
      return;
    }

    try {
      const session = await authService.login(username, password);
      saveSession(session);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Erro ao fazer login. Tente novamente.');
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
      console.error('Erro de login:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="background-elements">
        <div className="decorative-element plant-1"></div>
        <div className="decorative-element plant-2"></div>
        <div className="decorative-element plant-3"></div>
        <div className="decorative-element lines-1"></div>
        <div className="decorative-element lines-2"></div>
        <div className="decorative-element blob-1"></div>
        <div className="decorative-element blob-2"></div>
        <div className="decorative-element mesh-1"></div>
        <div className="decorative-element mesh-2"></div>
      </div>

      <div className={`login-container ${isShaking ? 'shake' : ''}`}>
        <div className="login-header">
          <h1 className="login-title">Oracclum</h1>
          <p className="login-subtitle">Entre para acessar o sistema</p>
        </div>

        <div id="login-form">
          <div className="form-group">
            <label htmlFor="username" className="form-label">Usuário</label>
            <input
              type="text"
              id="username"
              className="form-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Digite seu usuário"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">Senha</label>
            <input
              type="password"
              id="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Digite sua senha"
            />
            <div id="error-message" className="error-message" style={{display: error ? 'block' : 'none'}}>
              {error}
            </div>
          </div>

          <button 
            id="login-button" 
            className="login-button" 
            onClick={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? 'Entrando...' : 'Entrar'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login; 