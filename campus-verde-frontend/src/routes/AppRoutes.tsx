
import { Routes, Route } from "react-router";

import MainLayout from "../components/layout/MainLayout";
import ProtectedRoute from "./ProtectedRoute";

import Home from "../pages/Home/Home";
import Login from "../pages/Login/Login";
import Register from "../pages/Register/Register";
import VerifyEmail from "../pages/VerifyEmail/VerifyEmail";
import Campaigns from "../pages/Campaigns/Campaigns";
import CreateCampaign from "../pages/Campaigns/CreateCampaign";
import EditCampaign from "../pages/Campaigns/EditCampaign";
import Profile from "../pages/Profile/Profile";
import CampaignDetails from "../pages/Campaigns/CampaignDetails";
import CampaignDashboard from "../pages/Campaigns/CampaignDashboard";
import AdminDashboard from "../pages/Admin/AdminDashboard";
import SuspendedAccount from "../pages/SusppendAccount/SusppendAccount";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>

        {/* Rotas públicas */}
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Register />} />
        <Route path="/verificar-email" element={<VerifyEmail />} />
        <Route path="/campanhas" element={<Campaigns />} />
        <Route path="/conta-suspensa" element={<SuspendedAccount />} />
       
        {/* Rotas protegidas */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Home />} />
          <Route path="/campanhas/criar" element={<CreateCampaign />} />
          <Route path="/campanhas/:id/editar" element={<EditCampaign />} />
          <Route path="/perfil" element={<Profile />} />
          <Route path="/campanhas/:id" element={<CampaignDetails />} />
          <Route path="/campanhas/:id/painel" element={<CampaignDashboard />} />
        </Route>

        {/* Rotas exclusivas do administrador */}
        <Route element={<ProtectedRoute requiredRole="ADMIN" />}>
          <Route path="/admin" element={ <AdminDashboard /> } />
          <Route path="/admin/campanhas/:id" element={<EditCampaign />} />
        </Route>

      </Route>
    </Routes>
  );
}
