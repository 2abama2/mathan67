import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";
import DerivativePage from "./pages/DerivativePage";
import LogarithmPage from "./pages/LogarithmPage";

/* ================================================================
   APP — корневой компонент с роутингом
   ================================================================ */

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="derivative" element={<DerivativePage />} />
          <Route path="logarithms" element={<LogarithmPage />} />
          {/* Fallback → home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
