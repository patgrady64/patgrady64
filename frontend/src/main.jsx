import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, Outlet, RouterProvider } from 'react-router-dom';
import App, { SiteHeader, HomePage, CatalogPage, YouTubePage, IdleVersePage, NotFoundPage } from './App';
import {Store, Bookshop, BookDetail, Cart, Account, Library, Reader, PasswordReset} from './bookstore/Store.jsx';
import SalesAdmin from './bookstore/SalesAdmin.jsx';
import DonatePage from './pages/DonatePage.jsx';
import PrivacyPage from './pages/PrivacyPage.jsx';
import AdminDashboard from './pages/AdminDashboard';
import BoysApp from './twins/app/App.jsx';
import { DreamlandReader, dreamlandPath } from './twins/components/Dreamland.jsx';
import './index.css';
import {supabase} from './supabaseClient';

const router = createBrowserRouter([
  { path: '/', element: <App />, children: [
    { index: true, element: <HomePage /> },
    { path: 'youtube', element: <YouTubePage /> },
    { path: 'books', element: <Store />, children: [
      {index:true,element:<Bookshop/>}, {path:'cart',element:<Cart/>}, {path:'account',element:<Account/>}, {path:'reset-password',element:<PasswordReset/>}, {path:'library',element:<Library/>}, {path:'admin',element:<SalesAdmin/>}, {path:'read/:bookId/:mode',element:<Reader/>}, {path:':bookId',element:<BookDetail/>}
    ] },
    { path: 'apps', element: <CatalogPage key="apps" /> },
    { path: 'idleverse', element: <IdleVersePage /> },
    { path: 'donate', element: <DonatePage /> },
    { path: 'privacy', element: <PrivacyPage /> },
    { path: '*', element: <NotFoundPage /> },
  ] },
  { path: '/admin', element: <AdminDashboard /> },
  { path: '/boys', element: <><SiteHeader /><Outlet /></>, children: [
    { index: true, element: <BoysApp /> },
    { path: dreamlandPath, element: <DreamlandReader /> },
    { path: '*', element: <BoysApp /> },
  ] },
]);
// Capture recovery redirects even when the email opens the home page.
// Do not call another Supabase auth method inside this callback.
supabase.auth.onAuthStateChange((event, session) => {
  if (event === 'PASSWORD_RECOVERY' && session) {
    void router.navigate('/books/reset-password', {replace: true});
  }
});
ReactDOM.createRoot(document.getElementById('root')).render(<React.StrictMode><RouterProvider router={router} /></React.StrictMode>);
