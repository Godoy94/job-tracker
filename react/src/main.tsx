import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import App from './App';
import { ApplicationsPage } from './pages/ApplicationsPage';
import { JobDetailPage } from './pages/JobDetailPage';
import { JobsPage } from './pages/JobsPage';
import './styles.css';

const root = document.getElementById('root');
if (!root) throw new Error('Elemento #root não encontrado');

createRoot(root).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<App />}>
          <Route index element={<JobsPage />} />
          <Route path="vagas/:id" element={<JobDetailPage />} />
          <Route path="candidaturas" element={<ApplicationsPage />} />
          <Route path="*" element={<JobsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
