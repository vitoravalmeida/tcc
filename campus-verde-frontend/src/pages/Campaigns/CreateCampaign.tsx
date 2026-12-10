
import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft, ImagePlus, Leaf, Send, X, } from "lucide-react";

import Button from "../../components/ui/Button";

import Label from "../../components/ui/Label";

import { createCampaign } from "../../services/campaignService";

import CampaignForm from "../../components/campaigns/CampaignForm";
import { initialCampaignForm } from "../../types/CampaignForm";



const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
];

export default function CreateCampaign() {
    const navigate = useNavigate();

    const [form, setForm] = useState({ ...initialCampaignForm });
    const [image, setImage] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const fileInputRef = useRef<HTMLInputElement>(null);
    const previewRef = useRef<string | null>(null);



    useEffect(() => {
        return () => {
            if (previewRef.current) {
                URL.revokeObjectURL(previewRef.current);
            }
        };
    }, []);

    // Atualizar os campos do formulário
    function handleChange(
        event: ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >
    ) {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));

        setError("");
        setSuccess("");
    }

    // Remover a imagem selecionada
    function removeImage() {
        if (previewRef.current) {
            URL.revokeObjectURL(previewRef.current);
        }

        previewRef.current = null;

        setImage(null);
        setPreview(null);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }

    // Selecionar a imagem da campanha
    function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!ALLOWED_TYPES.includes(file.type)) {
            removeImage();
            setError("Formato de imagem inválido.");
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            removeImage();
            setError("A imagem não pode ultraprassar 5MB.");
            return;
        }

        removeImage();

        const url = URL.createObjectURL(file);

        previewRef.current = url;
        setImage(file);
        setPreview(url);

        setError("");
        setSuccess("");
    }

    // Enviar a campanha para o NestJS
    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!image) {
            setError("A foto da campanha é obrigatória.");
            return;
        }

        if (form.title.trim().length < 3) {
            setError("Campaign title must have at least 3 characters.");
            return;
        }

        const startDate = new Date(form.startDate);
        const endDate = new Date(form.endDate);

        if (
            Number.isNaN(startDate.getTime()) ||
            Number.isNaN(endDate.getTime())
        ) {
            setError("Invalid campaign dates.");
            return;
        }

        if (endDate <= startDate) {
            setError("End date must be after start date.");
            return;
        }

        const formData = new FormData();

        formData.append("title", form.title.trim());
        formData.append("description", form.description.trim());
        formData.append("theme", form.theme);

        if (form.prizeDescription.trim()) {
            formData.append(
                "prizeDescription",
                form.prizeDescription.trim()
            );
        }

        formData.append("startDate", startDate.toISOString());
        formData.append("endDate", endDate.toISOString());
        formData.append("photoFile", image);


        try {
            setLoading(true);

            await createCampaign(formData);

            setSuccess("Campaign submitted successfully.");

            setForm({ ...initialCampaignForm });
            removeImage();
        } catch (err) {
            console.error(err);
            setError("Unable to create campaign. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="mx-auto w-full max-w-4xl px-6">

            {/* Cabeçalho */}
            <div className="mb-8">
                <button
                    type="button"
                    onClick={() => navigate("/campanhas")}
                    className="mb-5 flex cursor-pointer items-center gap-2 text-sm text-primary hover:underline"
                >
                    <ArrowLeft size={18} />
                    Voltar para campanhas
                </button>

                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-primary/10 p-3 text-primary">
                        <Leaf size={28} />
                    </div>

                    <div>
                        <h1 className="text-3xl font-bold text-text-primary">
                            Criar Campanha
                        </h1>

                        <p className="mt-1 text-text-secondary">
                            Organize uma nova iniciativa sustentável no campus.
                        </p>
                    </div>
                </div>
            </div>

            {/* Formulário */}
            <form onSubmit={handleSubmit} className="rounded-2xl bg-white p-6 shadow-md sm:p-8" >

                <CampaignForm
                    form={form}
                    onChange={handleChange}
                />

                {/* Imagem */}
                <div className="mt-6 space-y-2">
                    <Label htmlFor="photoFile">Imagem da campanha</Label>

                    <input
                        ref={fileInputRef}
                        id="photoFile"
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        onChange={handleImageChange}
                        className="sr-only"
                    />

                    {preview ? (
                        <div className="relative overflow-hidden rounded-xl border border-gray-200">
                            <img
                                src={preview}
                                alt="Prévia da imagem selecionada"
                                className="h-64 w-full object-cover"
                            />

                            <button
                                type="button"
                                onClick={removeImage}
                                aria-label="Remover imagem"
                                className="absolute right-3 top-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white text-danger shadow-md hover:bg-gray-100"
                            >
                                <X size={20} />
                            </button>
                        </div>
                    ) : (
                        <label
                            htmlFor="photoFile"
                            className="flex min-h-48 cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-primary/40 bg-secondary p-6 text-center transition-colors hover:border-primary hover:bg-green-100"
                        >
                            <ImagePlus
                                size={38}
                                className="text-primary"
                            />

                            <div>
                                <p className="font-medium text-primary">
                                    Clique para selecionar uma imagem
                                </p>

                                <p className="mt-1 text-xs text-text-secondary">
                                    JPG, PNG, WEBP ou GIF — até 5 MB
                                </p>
                            </div>
                        </label>
                    )}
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

                {/* Ações */}
                <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-200 pt-6 sm:flex-row">
                    <Button
                        type="button"
                        variant="outline"
                        className="w-full sm:w-auto"
                        onClick={() => navigate("/campanhas")}
                        disabled={loading}
                    >
                        Cancelar
                    </Button>

                    <Button
                        type="submit"
                        variant="primary"
                        className="w-full gap-2 sm:w-auto"
                        disabled={loading}
                    >
                        <Send size={18} />
                        {loading ? "Criando..." : "Criar Campanha"}
                    </Button>
                </div>


            </form>
        </section >
    );
}
