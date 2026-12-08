import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import App, { HomePage, CatalogPage, YouTubePage, IdleVersePage, NotFoundPage } from './App';
import AdminDashboard from './pages/AdminDashboard';
import TwinsApp from './twins/app/App.jsx';
import './index.css';

const router = createBrowserRouter([
  { path: '/', element: <App />, children: [
    { index: true, element: <HomePage /> },
    { path: 'youtube', element: <YouTubePage /> },
    { path: 'books', element: <CatalogPage key="books" books /> },
    { path: 'apps', element: <CatalogPage key="apps" /> },
    { path: 'idleverse', element: <IdleVersePage /> },
    { path: '*', element: <NotFoundPage /> },
  ] },
  { path: '/admin', element: <AdminDashboard /> },
  { path: '/twins/*', element: <TwinsApp /> },
]);
ReactDOM.createRoot(document.getElementById('root')).render(<React.StrictMode><RouterProvider router={router} /></React.StrictMode>);
