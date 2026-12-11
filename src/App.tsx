import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { RequireAuth } from "./components/RequireAuth";
import { AddTitlePage } from "./pages/AddTitlePage";
import { CatalogPage } from "./pages/CatalogPage";
import { EditTitlePage } from "./pages/EditTitlePage";
import { LoginPage } from "./pages/LoginPage";
import { TitlePage } from "./pages/TitlePage";
import { WatchlistPage } from "./pages/WatchlistPage";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<Layout />}>
        <Route index element={<CatalogPage />} />
        <Route path="titles/:id" element={<TitlePage />} />
        <Route element={<RequireAuth />}>
          <Route path="add" element={<AddTitlePage />} />
          <Route path="titles/:id/edit" element={<EditTitlePage />} />
          <Route path="watchlist" element={<WatchlistPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}