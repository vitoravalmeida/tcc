
import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { LockKeyhole, Save } from "lucide-react";

import Button from "../ui/Button";
import Input from "../ui/Input";
import Label from "../ui/Label";


import type { ChangeEmailData } from "../../types/ChangeEmail";
import { changeEmail } from "../../services/profileService";

const initialForm: ChangeEmailData = {
    currentEmail: "",
    newEmail: "",
};

export default function ChangeEmailForm() {
    const [form, setForm] = useState<ChangeEmailData>({
        ...initialForm,
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    function handleChange(event: ChangeEvent<HTMLInputElement>) {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));

        setError("");
        setSuccess("");
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (
            !form.currentEmail ||
            !form.newEmail 
        ) {
            setError("Todos os campos de email são obrigatórios.");
            return;
        }


        if (form.currentEmail === form.newEmail) {
            setError("Seu email novo deve ser diferente do seu email atual");
            return;
        }

        try {
            setSaving(true);

            await changeEmail({
                currentEmail: form.currentEmail,
                newEmail: form.newEmail,
            });

            setForm({ ...initialForm });
            setSuccess("Emal alterado com sucesso.");
        } catch (err) {
            console.error(err);
            setError("Não foi possível alterar seu email. Por favor, veja seu email atual.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="rounded-2xl bg-white p-6 shadow-md sm:p-8"
        >
            <div className="mb-6 flex items-center gap-2">
                <LockKeyhole size={22} className="text-primary" />

                <h2 className="text-xl font-semibold text-text-primary">
                    Alterar email
                </h2>
            </div>

            <p className="mb-6 text-sm text-text-secondary">
                Informe seu email atual e escolha um novo email para sua conta.
            </p>

            <div className="space-y-6">

                {/* Email atual */}
                <div className="space-y-2">
                    <Label htmlFor="currentEmail">
                        Email atual *
                    </Label>

                    <Input
                        id="currentEmail"
                        name="currentEmail"
                        type="email"
                        value={form.currentEmail}
                        onChange={handleChange}
                        autoComplete="current-email"
                        required
                    />
                </div>

                {/* Novo email */}
                <div className="space-y-2">
                    <Label htmlFor="newEmail">
                        Novo email *
                    </Label>

                    <Input
                        id="newEmail"
                        name="newEmail"
                        type="email"
                        value={form.newEmail}
                        onChange={handleChange}
                        minLength={8}
                        autoComplete="new-email"
                        required
                    />

                    <p className="text-xs text-text-secondary">
                        O  novo e-mail deve ser válido.
                    </p>
                </div>

                {/* Mensagens */}
                {error && (
                    <p
                        role="alert"
                        className="rounded-lg bg-red-50 p-3 text-sm text-danger"
                    >
                        {error}
                    </p>
                )}

                {success && (
                    <p
                        role="status"
                        className="rounded-lg bg-green-50 p-3 text-sm text-success"
                    >
                        {success}
                    </p>
                )}

                {/* Botão */}
                <div className="flex justify-end border-t border-gray-200 pt-6">
                    <Button
                        type="submit"
                        variant="primary"
                        className="w-full gap-2 sm:w-auto"
                        disabled={saving}
                    >
                        <Save size={18} />
                        {saving ? "Salvando..." : "Alterar email"}
                    </Button>
                </div>
            </div>
        </form>
    );
}
