import { Outlet } from "react-router";
import Navbar from "./Navbar";

const AppLayout = () => (
  <div className="app">
    <Navbar />
    <main className="container">
      <Outlet />
    </main>
  </div>
);

export default AppLayout;