
import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { UserRound, Save, GraduationCap, Mail } from "lucide-react";

import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Label from "../../components/ui/Label";
import Select from "../../components/ui/Select";

import { getMyProfile, updateMyProfile, } from "../../services/profileService";

import ChangePasswordForm from "../../components/profile/ChangePasswordForm";
import ChangeEmailForm from "../../components/profile/ChangeEmailForm";

import type { UpdateProfileData, } from "../../services/profileService"; import { CAMPUS_COURSES } from "../../constants/campusCourses";
import { validateImage } from "../../utils/ImageValidation";


const initialForm: UpdateProfileData = {
    name: "",
    username: "",
    course: undefined,
    avatarUrl: undefined,
};

export default function Profile() {
    type ProfileTab = "profile" | "email" | "password";

    const [activeTab, setActiveTab] = useState<ProfileTab>("profile");

    const [form, setForm] = useState<UpdateProfileData>({
        ...initialForm,
    });

    const [email, setEmail] = useState("");

    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null)

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Carregar dados do usuário
    useEffect(() => {
        let cancelled = false;

        async function loadProfile() {
            try {
                setLoading(true);

                const profile = await getMyProfile();
                console.log("Profile:", profile);
                console.log("Avatar URL:", profile.avatarUrl);

                if (cancelled) return;

                setForm({
                    name: profile.name ?? "",
                    username: profile.username ?? "",
                    course: profile.course ?? undefined,
                    avatarUrl: profile.avatarUrl ?? undefined
                });

                setEmail(profile.email);
            } catch (err) {
                console.error(err);

                if (!cancelled) {
                    setError("Unable to load profile.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        void loadProfile();

        return () => {
            cancelled = true;
        };
    }, []);

    // Atualizar formulário
    function handleChange(event: ChangeEvent<HTMLInputElement>) {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));

        setError("");
        setSuccess("");
    }

    // Salvar alterações
    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!form.name.trim() || !form.username.trim()) {
            setError("Name and username are required.");
            return;
        }

        try {
            const formData = new FormData();

            formData.append("name", form.name.trim());
            formData.append("username", form.username.trim());

            if (form.course) {
                formData.append("course", form.course);
            }

            if (avatarFile) {
                formData.append("avatarUrl", avatarFile);
            }

            const updatedProfile = await updateMyProfile(formData);

            setForm((previous) => ({
                ...previous,
                avatarUrl: updatedProfile.avatarUrl,
            }));

            setAvatarFile(null);
            setSuccess("Profile updated successfully.");;
        } catch (err) {
            console.error(err);
            setError("Unable to update profile.");
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <p className="py-10 text-center text-text-secondary">
                Carregando perfil...
            </p>
        );
    }

    function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];

        if (!file) return;

        const validationError = validateImage(file, 2);

        if (validationError) {
            setError(validationError);
            return;
        }

        setAvatarFile(file);
        setAvatarPreview(URL.createObjectURL(file));

        setError("");
        setSuccess("");
    }

    const avatarSrc = avatarPreview || (form.avatarUrl ? `http://localhost:3000/${form.avatarUrl}` : undefined);

    return (
        <section className="mx-auto w-full max-w-4xl px-6">

            {/* Cabeçalho */}
            <div className="mb-8 flex items-center gap-3">
                <div className="rounded-xl bg-primary/10 p-3 text-primary">
                    <UserRound size={28} />
                </div>

                <div>
                    <h1 className="text-3xl font-bold text-text-primary">
                        Meu perfil
                    </h1>

                    <p className="mt-1 text-text-secondary">
                        Gerencie suas informações pessoais.
                    </p>
                </div>
            </div>

            <div className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Button
                    type="button"
                    variant={activeTab === "profile" ? "primary" : "outline"}
                    onClick={() => setActiveTab("profile")}
                >
                    Meu perfil
                </Button>

                <Button
                    type="button"
                    variant={activeTab === "email" ? "primary" : "outline"}
                    onClick={() => setActiveTab("email")}
                >
                    Alterar e-mail
                </Button>

                <Button
                    type="button"
                    variant={activeTab === "password" ? "primary" : "outline"}
                    onClick={() => setActiveTab("password")}
                >
                    Alterar senha
                </Button>
            </div>

            {/* Formulário */}
            {activeTab === "profile" && (
                <form
                    onSubmit={handleSubmit}
                    className="rounded-2xl bg-white p-6 shadow-md sm:p-8"
                >
                    {/* Foto de perfil */}
                    <div className="mb-8 flex items-center gap-4 border-b border-gray-200 pb-6">
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-primary">
                            {avatarPreview || form.avatarUrl ? (
                                <img
                                    src={avatarSrc}
                                    alt="Profile avatar"
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <UserRound size={38} />
                            )}
                        </div>

                        <div>
                            <h2 className="font-semibold text-text-primary">
                                Foto de perfil
                            </h2>

                            <label
                                htmlFor="avatar"
                                className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-primary text-primary-dark px-3 py-2 text-sm"
                            >
                                Alterar foto
                            </label>

                            <input
                                id="avatar"
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleAvatarChange}
                                className="hidden"
                            />
                        </div>
                    </div>

                    {/* Informações pessoais */}
                    <div className="mb-6 flex items-center gap-2">
                        <UserRound size={22} className="text-primary" />

                        <h2 className="text-lg font-semibold text-text-primary">
                            Informações pessoais
                        </h2>
                    </div>

                    <div className="space-y-6">

                        {/* Nome */}
                        <div className="space-y-2">
                            <Label htmlFor="name">
                                Nome completo *
                            </Label>

                            <Input
                                id="name"
                                name="name"
                                type="text"
                                value={form.name}
                                onChange={handleChange}
                                maxLength={150}
                                required
                            />
                        </div>

                        {/* Username */}
                        <div className="space-y-2">
                            <Label htmlFor="username">
                                Nome de usuário *
                            </Label>

                            <Input
                                id="username"
                                name="username"
                                type="text"
                                value={form.username}
                                onChange={handleChange}
                                maxLength={100}
                                minLength={4}
                                required
                            />
                        </div>


                        {/* Curso */}
                        <div className="space-y-2">
                            <div className="flex items-center gap-2">
                                <GraduationCap
                                    size={18}
                                    className="text-primary"
                                />

                                <Label htmlFor="course">
                                    Curso
                                </Label>
                            </div>



                            <Select
                                id="course"
                                name="course"
                                value={form.course ?? ""}
                                onChange={(event) => {
                                    setForm((previous) => ({
                                        ...previous,
                                        course: event.target.value,
                                    }));

                                    setError("");
                                    setSuccess("");
                                }}
                            >
                                <option value="" disabled>
                                    Selecione seu curso
                                </option>

                                {Object.entries(CAMPUS_COURSES).map(([categoria, cursos]) => (
                                    <optgroup key={categoria} label={categoria}>
                                        {cursos.map((curso) => (
                                            <option key={curso} value={curso}>
                                                {curso}
                                            </option>
                                        ))}
                                    </optgroup>
                                ))}
                            </Select>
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

                        {/* Botões */}
                        <div className="flex justify-end border-t border-gray-200 pt-6">
                            <Button
                                type="submit"
                                variant="primary"
                                className="w-full gap-2 sm:w-auto"
                                disabled={saving || Boolean(error && !form.name)}
                            >
                                <Save size={18} />
                                {saving
                                    ? "Salvando..."
                                    : "Salvar alterações"}
                            </Button>
                        </div>
                    </div>
                </form>
            )}

            {/* Aba de alterar senha */}
            {activeTab === "password" && (
                <ChangePasswordForm />
            )}

            {/* Aba de alterar email */}
            {activeTab === "email" && (
                <ChangeEmailForm />
            )}

        </section>
    );
}
