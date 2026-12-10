
import type { ChangeEvent, FormEvent } from "react";
import { ListTodo, Plus, Save, X } from "lucide-react";

import Button from "../ui/Button";
import Input from "../ui/Input";
import Label from "../ui/Label";

export interface MissionFormData {
    title: string;
    description: string;
    points: number;
}

interface MissionFormProps {
    isOpen: boolean;
    form: MissionFormData;
    loading: boolean;
    mode?: "create" | "edit";
    isEditing?: boolean;
    onClose: () => void;
    onChange: (event: ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement
    >) => void;
    onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export default function MissionForm({
    isOpen,
    form,
    loading,
    mode = "create",
    onClose,
    onChange,
    onSubmit,
}: MissionFormProps) {
    if (!isOpen) return null;

    const isEditing = mode === "edit";

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            role="presentation"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !loading) {
                    onClose();
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="mission-modal-title"
                className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl sm:p-8"
            >
                <div className="mb-6 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <ListTodo size={24} className="text-primary" />

                        <h2
                            id="mission-modal-title"
                            className="text-xl font-bold text-text-primary"
                        >
                            {isEditing ? "Editar missão" : "Adicionar missão"}
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        aria-label="Fechar"
                        className="cursor-pointer text-text-secondary hover:text-text-primary disabled:opacity-50"
                    >
                        <X size={22} />
                    </button>
                </div>

                <form onSubmit={onSubmit} className="space-y-5">
                    <div className="space-y-2">
                        <Label htmlFor="mission-title">
                            Título da missão *
                        </Label>

                        <Input
                            id="mission-title"
                            name="title"
                            type="text"
                            value={form.title}
                            onChange={onChange}
                            placeholder="Ex.: Plantar uma árvore"
                            minLength={3}
                            maxLength={255}
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="mission-description">
                            Descrição *
                        </Label>

                        <textarea
                            id="mission-description"
                            name="description"
                            value={form.description}
                            onChange={onChange}
                            rows={4}
                            placeholder="Descreva o que o participante deverá fazer..."
                            required
                            className="w-full resize-y rounded-md border border-gray-300 bg-white px-4 py-3 text-sm text-text-primary outline-none transition-colors placeholder:text-gray-400 focus:border-primary focus:ring-2 focus:ring-primary/15"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="mission-points">
                            Pontos *
                        </Label>

                        <Input
                            id="mission-points"
                            name="points"
                            type="number"
                            value={form.points}
                            onChange={onChange}
                            min={0}
                            step={1}
                            required
                        />
                    </div>

                    <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-200 pt-5 sm:flex-row">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancelar
                        </Button>

                        <Button
                            type="submit"
                            variant="primary"
                            className="gap-2"
                            disabled={loading}
                        >
                            {isEditing ? <Save size={18} /> : <Plus size={18} />}

                            {loading
                                ? "Salvando..."
                                : isEditing
                                  ? "Salvar alterações"
                                  : "Criar missão"}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
