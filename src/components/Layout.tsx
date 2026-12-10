import { Outlet } from "react-router-dom";
import { Nav } from "./Nav";

export function Layout() {
  return (
    <div className="app">
      <Nav />
      <Outlet />
    </div>
  );
}