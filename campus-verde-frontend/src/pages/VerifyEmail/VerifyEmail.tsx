
import { useState, useEffect } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Link, useLocation, Navigate, useNavigate } from "react-router";
import { isAxiosError } from "axios";

import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Label from "../../components/ui/Label";





import { verifyEmail, resendActivationCode, getRegistrationStatus, } from "../../services/authService";
import logo from "../../assets/logo_verde.png";


export default function VerifyEmail() {
    const location = useLocation();
    const navigate = useNavigate();

    const initialEmail =
        typeof location.state?.email === "string"
            ? location.state.email
            : "";

    const userId = typeof location.state?.userId === "string" ? location.state.userId : "";

    const [registrationExpired, setRegistrationExpired] = useState(false);

    const email = initialEmail;
    const [code, setCode] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");


    const [resending, setResending] = useState(false);
    const [resendCooldown, setResendCooldown] = useState(0);
    const [resendMessage, setResendMessage] = useState("");

    useEffect(() => {
        if (resendCooldown <= 0) return;

        const timer = window.setTimeout(() => {
            setResendCooldown((previous) => previous - 1);
        }, 1000);

        return () => window.clearTimeout(timer);
    }, [resendCooldown]);

    useEffect(() => {
        if (!userId || success || registrationExpired || loading || resending) return;

        let cancelled = false;

        async function checkRegistration() {
            try {
                const status = await getRegistrationStatus(userId);

                if (!cancelled && !status.pending) {
                    setRegistrationExpired(true);
                }
            } catch {
                // Erro de conexão não significa cadastro expirado.
            }
        }

        void checkRegistration();

        const interval = window.setInterval(() => {
            void checkRegistration();
        }, 5000);

        return () => {
            cancelled = true;
            window.clearInterval(interval);
        };
    }, [userId, success, registrationExpired, loading, resending]);

    function handleCodeChange(event: ChangeEvent<HTMLInputElement>) {
        const numbers = event.target.value
            .replace(/\D/g, "")
            .slice(0, 6);

        const formattedCode =
            numbers.length > 3
                ? `${numbers.slice(0, 3)}-${numbers.slice(3)}`
                : numbers;

        setCode(formattedCode);
    }

    async function handleResendCode() {
        if (!email || resending || resendCooldown > 0 || loading || success) {
            return;
        }

        try {
            setResending(true);
            setResendMessage("");
            setError("");

            await resendActivationCode(email);

            setCode("");
            setResendMessage(
                "Não validou ainda? Um novo código será enviado."
            );

            setResendCooldown(60);
        } catch {
            setResendMessage(
                "Não foi possível reenviar o código. Tente novamente."
            );
        } finally {
            setResending(false);
        }
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError("");
        setSuccess("");
        setLoading(true);

        try {
            await verifyEmail({
                email,
                code: code.replace(/\D/g, ""),
            });

            setSuccess("Conta ativada com sucesso.");
        } catch (err: unknown) {
            if (isAxiosError(err) && err.response?.status === 400) {
                setError("Esse código de verificação é inválido ou expirou. Por favor, tente novamente.");
            } else {
                setError("Impossível verificar o e-mail. Por favor, tente novamente.");
            }
        } finally {
            setLoading(false);
        }
    }

    const isCodeComplete = code.replace(/\D/g, "").length === 6;

    if (!initialEmail || !userId) {
        return <Navigate to="/cadastro" replace />;
    }

    if (registrationExpired && !success) {
        return (
            <section className="flex w-full flex-col items-center px-6">
                <div className="flex w-full max-w-md flex-col items-center gap-4 text-center">
                    <img
                        src={logo}
                        alt="Campus Verde"
                        className="h-28 w-auto object-contain"
                    />

                    <h1 className="text-xl font-bold text-text-primary">
                        Sua tentativa de cadastro expirou.
                    </h1>

                    <p className="text-sm text-text-secondary">
                        Recomece o cadastro para receber um novo código de ativação.
                    </p>

                    <Button
                        type="button"
                        variant="primary"
                        className="w-full max-w-[275px]"
                        onClick={() => navigate("/cadastro", { replace: true })}
                    >
                        Recomeçar cadastro
                    </Button>
                </div>
            </section>
        );
    }

    return (
        <section className="flex w-full flex-col items-center px-6">
            <div className="flex w-full max-w-md flex-col items-center text-center">

                {/* Logo */}
                <img
                    src={logo}
                    alt="Campus Verde"
                    className="h-28 w-auto object-contain"
                />

                {/* Apresentação */}
                <h1 className="mt-2 text-base font-bold text-text-primary">
                    Ficamos felizes pelo seu interesse pelo Campus!
                </h1>

                <form
                    onSubmit={handleSubmit}
                    className="mt-3 flex w-full flex-col items-center gap-3"
                >

                    {/* Código de verificação */}
                    <div>
                        <Label
                            htmlFor="verificationCode"
                            className="block text-center text-primary"
                        >
                            Informe seu código enviado para seu e-mail
                        </Label>
                    </div>

                    <div className="w-40">
                        <Input
                            id="verificationCode"
                            name="verificationCode"
                            type="text"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            placeholder="000-000"
                            maxLength={7}
                            value={code}
                            onChange={handleCodeChange}
                            className="text-center font-bold tracking-[0.2em]"
                            required
                        />
                    </div>

                    {/* Confirmar */}
                    <Button
                        type="submit"
                        variant="primary"
                        className="w-full max-w-[275px]"
                        disabled={loading || !isCodeComplete || !!success}
                    >
                        {loading ? "Confirmando..." : "Confirmar"}
                    </Button>

                    {/* Reenviar código */}
                    {!success && (
                        <div className="flex flex-col items-center gap-2">
                            <p className="text-sm text-text-secondary">
                                Não recebeu o código?
                            </p>

                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleResendCode}
                                disabled={resending || resendCooldown > 0 || loading}
                                className="w-full max-w-[275px]"
                            >
                                {resending
                                    ? "Reenviando..."
                                    : resendCooldown > 0
                                        ? `Reenviar em ${resendCooldown}s`
                                        : "Reenviar código"}
                            </Button>

                            {resendMessage && (
                                <p
                                    role="status"
                                    className="text-sm text-text-secondary"
                                >
                                    {resendMessage}
                                </p>
                            )}
                        </div>
                    )}

                    {/* Erro */}
                    {error && (
                        <p role="alert" className="text-sm text-danger">
                            {error}
                        </p>
                    )}

                    {/* Sucesso */}
                    {success && (
                        <div className="flex flex-col items-center gap-2">
                            <p role="status" className="text-sm text-success">
                                {success}
                            </p>

                            <Link
                                to="/login"
                                className="text-sm font-semibold text-primary hover:underline"
                            >
                                Ir para Login
                            </Link>
                        </div>
                    )}
                </form>
            </div>
        </section>
    );
}
