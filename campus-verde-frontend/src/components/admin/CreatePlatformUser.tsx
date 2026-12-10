
import { useState } from "react";
import type { FormEvent } from "react";
import { isAxiosError } from "axios";
import { UserPlus, X } from "lucide-react";

import Button from "../ui/Button";
import Label from "../ui/Label";
import Input from "../ui/Input";

import { createAdminUser } from "../../services/platformAdminService";
import type { CreateAdminUserData } from "../../services/platformAdminService";
import Select from "../ui/Select";
import { CAMPUS_COURSES } from "../../constants/campusCourses";

interface CreatePlatformUserProps {
    onSuccess: () => void;
    onCancel: () => void;
}

const initialForm: CreateAdminUserData = {
    name: "",
    username: "",
    email: "",
    password: "",
    course: "",
    role: "USER",
};

export default function CreatePlatformUser({
    onSuccess,
    onCancel,
}: CreatePlatformUserProps) {
    const [form, setForm] = useState<CreateAdminUserData>({
        ...initialForm,
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    function handleChange(
        event: React.ChangeEvent<HTMLInputElement>
    ) {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));

        setError("");
    }

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (saving) return;

        try {
            setSaving(true);
            setError("");

            await createAdminUser({
                name: form.name.trim(),
                username: form.username.trim(),
                email: form.email.trim(),
                password: form.password,
                role: form.role,
                course: form.role === "USER"
                    ? form.course?.trim()
                    : undefined,
            });

            setForm({ ...initialForm });
            onSuccess();
        } catch (err) {
            console.error(err);

            if (isAxiosError(err)) {
                if (err.response?.status === 409) {
                    setError("Email or username already registered.");
                    return;
                }

                const message = err.response?.data?.message;

                if (err.response?.status === 400) {
                    setError(
                        Array.isArray(message)
                            ? message.join(" ")
                            : typeof message === "string"
                                ? message
                                : "Invalid user data."
                    );
                    return;
                }
            }

            setError("Unable to create user.");
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="presentation" >
            <div role="dialog" aria-modal="true" aria-labelledby="create-user-title" className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl sm:p-8" >
                <div className="mb-6 flex items-center justify-between">

                    <div className="flex items-center gap-2">
                        <UserPlus size={22} className="text-primary" />

                        <h2
                            id="create-user-title"
                            className="text-xl font-semibold text-text-primary"
                        >
                            Cadastrar usuário
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={saving}
                        aria-label="Fechar modal"
                        className="cursor-pointer text-text-secondary hover:text-text-primary"
                    >
                        <X size={22} />
                    </button>

                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-2">
                        <Label htmlFor="admin-name">
                            Nome completo
                        </Label>

                        <Input
                            id="admin-name"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="Nome completo"
                            required
                            disabled={saving}
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="admin-username">
                                Username
                            </Label>

                            <Input
                                id="admin-username"
                                name="username"
                                value={form.username}
                                onChange={handleChange}
                                placeholder="Nome de usuário"
                                required
                                disabled={saving}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="admin-email">
                                E-mail
                            </Label>

                            <Input
                                id="admin-email"
                                name="email"
                                type="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="E-mail do usuário"
                                required
                                disabled={saving}
                            />
                        </div>
                    </div>

                    {/* Curso - apenas para usuários comuns */}
                    {form.role === "USER" && (
                        <div className="space-y-2">
                            <Label htmlFor="admin-course">
                                Curso
                            </Label>

                            <Select
                                id="admin-course"
                                name="course"
                                value={form.course ?? ""}
                                onChange={(event) =>
                                    setForm((previous) => ({
                                        ...previous,
                                        course: event.target.value,
                                    }))
                                }
                                required
                                disabled={saving}
                            >
                                <option value="" disabled>
                                    Selecione o curso
                                </option>

                                {Object.entries(CAMPUS_COURSES).map(
                                    ([categoria, cursos]) => (
                                        <optgroup
                                            key={categoria}
                                            label={categoria}
                                        >
                                            {cursos.map((curso) => (
                                                <option key={curso} value={curso}>
                                                    {curso}
                                                </option>
                                            ))}
                                        </optgroup>
                                    )
                                )}
                            </Select>
                        </div>
                    )}

                    <div className="space-y-2">
                        <Label htmlFor="admin-password">
                            Senha inicial
                        </Label>

                        <Input
                            id="admin-password"
                            name="password"
                            type="password"
                            value={form.password}
                            onChange={handleChange}
                            placeholder="Defina uma senha"
                            autoComplete="new-password"
                            required
                            disabled={saving}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="admin-role">
                            Papel do usuário
                        </Label>

                        <Select
                            id="admin-role"
                            value={form.role}
                            disabled={saving}
                            onChange={(event) =>
                                setForm((previous) => ({
                                    ...previous,
                                    role: event.target.value as CreateAdminUserData["role"],
                                }))
                            }
                        >
                            <option value="USER">Usuário comum</option>
                            <option value="ADMIN">Administrador da plataforma</option>
                        </Select>
                    </div>

                    {error && (
                        <p role="alert" className="text-sm text-danger">
                            {error}
                        </p>
                    )}

                    <div className="flex justify-end gap-3 border-t border-gray-200 pt-5">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onCancel}
                            disabled={saving}
                        >
                            Cancelar
                        </Button>

                        <Button
                            type="submit"
                            variant="primary"
                            disabled={saving}
                            className="gap-2"
                        >
                            <UserPlus size={18} />
                            {saving ? "Cadastrando..." : "Cadastrar usuário"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
