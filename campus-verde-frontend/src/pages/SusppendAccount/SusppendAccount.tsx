
import { Ban, Clock3, ShieldAlert, ArrowLeft } from "lucide-react";
import { useLocation, useNavigate } from "react-router";

import Button from "../../components/ui/Button";

export default function SuspendedAccount() {
    const navigate = useNavigate();

    const location = useLocation();

    const suspension = location.state as {
        reason?: string | null;
        suspendedUntil?: string | null;
        suspensionConfirmed?: boolean;
    } | null;

    const reason = suspension?.reason;
    const suspendedUntil = suspension?.suspendedUntil;
    const hasSuspensionDetails = suspension?.suspensionConfirmed === true;

    return (
        <section className="mx-auto flex min-h-[70vh] max-w-xl items-center px-6 py-12">
            <div className="w-full rounded-2xl bg-white p-8 shadow-md">
                {/* Ícone */}
                <div className="mb-5 flex justify-center">
                    <div className="rounded-full bg-red-50 p-5 text-danger">
                        <Ban size={40} />
                    </div>
                </div>

                {/* Título */}
                <h1 className="text-center text-2xl font-bold text-text-primary">
                    Sua conta está suspensa
                </h1>

                <p className="mt-3 text-center text-text-secondary">
                    O acesso à sua conta foi restringido
                    por um administrador do Campus Verde.
                </p>

                {/* Informações */}
                <div className="mt-8 space-y-5 border-t border-gray-200 pt-6">
                    <div className="flex items-start gap-3">
                        <ShieldAlert
                            size={22}
                            className="shrink-0 text-danger"
                        />

                        <div>
                            <h2 className="font-semibold text-text-primary">
                                Acesso restrito
                            </h2>

                            <p className="mt-1 text-sm text-text-secondary">
                                Durante a suspensão, você não poderá
                                acessar as funcionalidades autenticadas
                                da plataforma.
                            </p>
                        </div>
                    </div>

                    <div className="mt-6 rounded-xl bg-secondary p-4">
                        <h2 className="font-semibold text-text-primary">
                            Motivo da suspensão
                        </h2>

                        <p className="mt-2 whitespace-pre-wrap text-sm text-text-secondary">
                            {reason || "Motivo não informado."}
                        </p>
                    </div>

                    <div className="mt-4 rounded-xl bg-secondary p-4">
                        <h2 className="font-semibold text-text-primary">
                            Término da suspensão
                        </h2>

                        <p className="mt-2 text-sm text-text-secondary">
                            {!hasSuspensionDetails
                                ? "Informações da suspensão indisponíveis."
                                : suspendedUntil
                                    ? new Date(suspendedUntil).toLocaleString("pt-BR", {
                                        dateStyle: "long",
                                        timeStyle: "short",
                                        timeZone: "America/Sao_Paulo",
                                    })
                                    : "Suspensão permanente"}
                        </p>
                    </div>

                    <div className="flex items-start gap-3">
                        <Clock3
                            size={22}
                            className="shrink-0 text-primary"
                        />

                        <div>
                            <h2 className="font-semibold text-text-primary">
                                Duração da suspensão
                            </h2>

                            <p className="mt-1 text-sm text-text-secondary">
                                Se sua suspensão for temporária,
                                o acesso será restabelecido após
                                o término do prazo.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Ações */}
                <div className="mt-8">
                    <Button
                        type="button"
                        variant="primary"
                        className="w-full gap-2"
                        onClick={() => navigate("/login")}
                    >
                        <ArrowLeft size={18} />
                        Voltar para o login
                    </Button>
                </div>
            </div>
        </section>
    );
}
