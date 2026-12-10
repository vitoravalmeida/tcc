import { Outlet, useLocation } from "react-router";


import Navbar from "./Navbar";
import Footer from "./Footer";

export default function MainLayout() {
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className={`flex-1 ${isHome ? "py-0" : "py-[50px]"}`}>
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}