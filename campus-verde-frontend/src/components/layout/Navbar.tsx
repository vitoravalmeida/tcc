import Button from "../ui/Button";
import logo from "../../assets/logo.png";

import { useNavigate, Link } from "react-router";

import { useAuth } from "../../components/Context/AuthContext";
import { UserRound, ShieldCheck } from "lucide-react";

export default function Navbar() {
    const navigate = useNavigate();
    const { isAuthenticated, user, signOut } = useAuth();
    

    return (
        <header className="w-full bg-primary text-white">
            <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-6">

                {/* Logo */}
                <a href="/" className="flex shrink-0 items-center">
                    <img
                        src={logo}
                        alt="Campus Verde"
                        className="h-16 w-auto object-contain"
                    />
                </a>

                {/* Links */}
                <div className="hidden flex-1 items-center gap-4 md:flex">
                    <Link
                        to="/"
                        className="text-sm hover:border-b-2 hover:border-primary-light"
                    >
                        Início
                    </Link>
                    <a href="#campanhas" className="text-sm hover:border-b-2 hover:border-primary-light">
                        Campanhas em Destaque
                    </a>
                    <a href="#beneficios" className="text-sm hover:border-b-2 hover:border-primary-light">
                        Benefícios
                    </a>
                    <a href="#sobre" className="text-sm hover:border-b-2 hover:border-primary-light">
                        Sobre
                    </a>
                    <a href="#duvidas" className="text-sm hover:border-b-2 hover:border-primary-light">
                        Dúvida
                    </a>
                </div>

                {/* Autenticação */}

                <div className="flex items-center gap-3">
                    {isAuthenticated ? (
                        <>
                            {user?.role === "ADMIN" && (
                                <Button
                                    variant="secondary"
                                    size="md"
                                    onClick={() => navigate("/admin")}
                                >
                                    <ShieldCheck size={20} className="text-primary" />
                                    Área administrativa
                                </Button>
                            )}
                            <Button
                                variant="secondary"
                                size="md"
                                onClick={() => navigate("/perfil")}
                            >
                                <UserRound size={20} className="text-primary" />
                                Meu perfil
                            </Button>
                            <Button
                                variant="secondary"
                                size="md"
                                onClick={() => {
                                    signOut();
                                    navigate("/login");
                                }}
                            >
                                Sair
                            </Button>
                        </>
                    ) : (
                        <>
                            <Button
                                variant="secondary"
                                size="md"
                                onClick={() => navigate("/login")}
                            >
                                Entrar
                            </Button>

                            <Button
                                variant="secondary"
                                size="md"
                                onClick={() => navigate("/cadastro")}
                            >
                                Cadastre-se
                            </Button>
                        </>
                    )}
                </div>

            </nav>
        </header>
    );
}
