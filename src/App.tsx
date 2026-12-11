import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { RequireAuth } from "./components/RequireAuth";
import { CatalogPage } from "./pages/CatalogPage";
import { LoginPage } from "./pages/LoginPage";
import { TitlePage } from "./pages/TitlePage";
import { AddPage, WatchlistPage } from "./pages/MockPages";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<Layout />}>
        <Route index element={<CatalogPage />} />
        <Route path="titles/:id" element={<TitlePage />} />
        <Route element={<RequireAuth />}>
          <Route path="add" element={<AddPage />} />
          <Route path="watchlist" element={<WatchlistPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}