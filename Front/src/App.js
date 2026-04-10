import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import './App.css';

const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Questions = lazy(() => import('./pages/Questions'));
const SeeQuestions = lazy(() => import('./pages/SeeQuestions'));

function App() {
  return (
    <div className="App">
      <Suspense fallback={<div>Carregando...</div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/questions" element={<Questions />} />
          <Route path="/see-questions" element={<SeeQuestions />} />
        </Routes>
      </Suspense>
    </div>
  );
}

export default App;
