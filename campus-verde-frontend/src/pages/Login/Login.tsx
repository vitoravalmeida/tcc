
import Button from "../../components/ui/Button";
import Label from "../../components/ui/Label";
import Input from "../../components/ui/Input";
import { Mail, Lock } from "lucide-react";

import loginImage from "../../assets/estudante_notebook.png";
import logo from "../../assets/logo_verde.png";

import { Link } from "react-router";

import { useState } from "react";
import type { FormEvent } from "react";
import { isAxiosError } from "axios";
import { login } from "../../services/authService";

import { useNavigate } from "react-router";

import { useAuth } from "../../components/Context/AuthContext";

export default function Login() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    const { signIn } = useAuth();
    const navigate = useNavigate();


    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError("");
        setSuccess(false);
        setLoading(true);

        try {
            await signIn({ email, password });

            navigate("/", { replace: true });
        } catch (error: unknown) {

            if (isAxiosError(error)) {
                const status = error.response?.status;
                const message = error.response?.data?.message;



                if (
                    status === 403 &&
                    message === "Sua conta foi suspensa. Entre em contato com o suporte para mais informações."
                ) {
                    navigate("/conta-suspensa", {
                        replace: true,
                        state: {
                            reason: error.response?.data?.reason ?? null,
                            suspendedUntil:
                                error.response?.data?.suspendedUntil ?? null,
                            suspensionConfirmed: true,
                        },
                    });

                    return;
                }

                if (status === 401) {
                    setError("Credenciais inválidas ou conta inativa.");
                    return;
                }

                if (status === 400) {
                    setError("Dados da solicitação inválidos.");
                    return;
                }
            }

            setError("Não foi possível fazer o login. Por favor, tente novamente.");
        } finally {
            setLoading(false);
        }
    }


    return (
        <section className="w-full">
            <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-10 px-6 md:grid-cols-2">

                {/* Coluna esquerda - Imagem */}
                <img
                    src={loginImage}
                    alt="Estudante utilizando notebook no campus"
                    className="aspect-square w-full max-w-md rounded-xl object-cover"
                />

                {/* Coluna direita - Formulário */}
                <section className="mx-auto flex w-full max-w-sm flex-col items-center">

                    <img
                        src={logo}
                        alt="Campus Verde"
                        className="h-24 w-auto object-contain"
                    />

                    <h1 className="text-center text-2xl font-bold text-text-primary">
                        Bem-vindo de volta!
                    </h1>

                    <p className="mb-7 mt-1 text-center text-xs text-text-secondary">
                        Entre na sua conta para continuar participando
                        de campanhas ambientais. Pelo campus!
                    </p>

                    <form
                        className="flex w-full flex-col gap-4"
                        onSubmit={handleSubmit}
                    >
                        <div>
                            <Label htmlFor="email" className="sr-only">
                                E-mail Institucional
                            </Label>

                            <Input
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                id="email"
                                name="email"
                                type="email"
                                placeholder="E-mail Institucional"
                                autoComplete="email"
                                icon={<Mail size={18} />}
                                required
                            />
                        </div>

                        <div>
                            <Label htmlFor="password" className="sr-only">
                                Senha
                            </Label>

                            <Input
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                id="password"
                                name="password"
                                type="password"
                                placeholder="Senha"
                                autoComplete="current-password"
                                icon={<Lock size={18} />}
                                required
                            />
                        </div>

                        <div className="-mt-2 text-right">
                            <a
                                href="/recuperar-senha"
                                className="text-xs font-semibold text-primary hover:underline"
                            >
                                Esqueceu sua senha?
                            </a>
                        </div>

                        <Button
                            type="submit"
                            variant="primary"
                            className="w-full"
                            disabled={loading}
                        >
                            {loading ? "Entrando..." : "Entrar"}
                        </Button>


                        {error && (
                            <p role="alert" className="text-center text-sm text-danger">
                                {error}
                            </p>
                        )}

                        {success && (
                            <p role="status" className="text-center text-sm text-success">
                                Login realizado com sucesso! Redirecionando...
                            </p>
                        )}
                    </form>


                    <p className="mt-3 text-center text-xs text-text-secondary">
                        Ainda não tem conta?{" "}
                        <Link
                            to="/cadastro"
                            className="font-semibold text-primary hover:underline"
                        >
                            Cadastre-se
                        </Link>
                    </p>
                </section>
            </div>
        </section>
    );
}
