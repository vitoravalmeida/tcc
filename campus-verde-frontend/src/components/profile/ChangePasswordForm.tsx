
import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { LockKeyhole, Save } from "lucide-react";

import Button from "../ui/Button";
import Input from "../ui/Input";
import Label from "../ui/Label";

import { changePassword } from "../../services/profileService";
import type { ChangePasswordFormData } from "../../types/ChangePassword";

const initialForm: ChangePasswordFormData = {
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
};

export default function ChangePasswordForm() {
    const [form, setForm] = useState<ChangePasswordFormData>({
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
            !form.currentPassword ||
            !form.newPassword ||
            !form.confirmPassword
        ) {
            setError("All password fields are required.");
            return;
        }

        if (form.newPassword !== form.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (form.currentPassword === form.newPassword) {
            setError("The new password must be different from the current one.");
            return;
        }

        if (form.newPassword.length < 8) {
            setError("New password must be at least 8 characters long.");
            return;
        }

        try {
            setSaving(true);

            await changePassword({
                currentPassword: form.currentPassword,
                newPassword: form.newPassword,
            });

            setForm({ ...initialForm });
            setSuccess("Password changed successfully.");
        } catch (err) {
            console.error(err);
            setError("Unable to change password. Please check your current password.");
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
                    Alterar senha
                </h2>
            </div>

            <p className="mb-6 text-sm text-text-secondary">
                Informe sua senha atual e escolha uma nova senha para sua conta.
            </p>

            <div className="space-y-6">

                {/* Senha atual */}
                <div className="space-y-2">
                    <Label htmlFor="currentPassword">
                        Senha atual *
                    </Label>

                    <Input
                        id="currentPassword"
                        name="currentPassword"
                        type="password"
                        value={form.currentPassword}
                        onChange={handleChange}
                        autoComplete="current-password"
                        required
                    />
                </div>

                {/* Nova senha */}
                <div className="space-y-2">
                    <Label htmlFor="newPassword">
                        Nova senha *
                    </Label>

                    <Input
                        id="newPassword"
                        name="newPassword"
                        type="password"
                        value={form.newPassword}
                        onChange={handleChange}
                        minLength={8}
                        autoComplete="new-password"
                        required
                    />

                    <p className="text-xs text-text-secondary">
                        A nova senha deve conter pelo menos 8 caracteres.
                    </p>
                </div>

                {/* Confirmar nova senha */}
                <div className="space-y-2">
                    <Label htmlFor="confirmPassword">
                        Confirmar nova senha *
                    </Label>

                    <Input
                        id="confirmPassword"
                        name="confirmPassword"
                        type="password"
                        value={form.confirmPassword}
                        onChange={handleChange}
                        minLength={8}
                        autoComplete="new-password"
                        required
                    />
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
                        {saving ? "Salvando..." : "Alterar senha"}
                    </Button>
                </div>
            </div>
        </form>
    );
}
