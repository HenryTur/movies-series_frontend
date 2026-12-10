import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { Button, Icon } from "./ui";

export function Nav() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="nav">
      <button className="brand" onClick={() => navigate("/")}>
        <span className="brand-mark"><Icon name="film" size={19} /></span>
        <span>Kino<span>kaari</span></span>
      </button>
      <nav>
        <button className={pathname === "/" ? "active" : ""} onClick={() => navigate("/")}>Katalogi</button>
        <button className={pathname.startsWith("/watchlist") ? "active" : ""} onClick={() => navigate("/watchlist")}>Katselulista</button>
      </nav>
      {user ? (
        <button className="user-menu" onClick={handleLogout}>
          <span className="avatar">{user.username.slice(0, 2).toUpperCase()}</span>
          <span className="user-copy"><b>{user.username}</b><small>Kirjaudu ulos</small></span>
        </button>
      ) : (
        <Button onClick={() => navigate("/login")}>Kirjaudu</Button>
      )}
    </header>
  );
}