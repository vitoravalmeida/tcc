
import type { ChangeEvent } from "react";
import { CalendarDays, FileText, Gift } from "lucide-react";

import Input from "../ui/Input";
import Label from "../ui/Label";
import Select from "../ui/Select";

import { Themes } from "../../types/Campaign";
import type { CampaignFormData } from "../../types/CampaignForm";

interface CampaignFormProps {
    form: CampaignFormData;
    onChange: (
        event: ChangeEvent<
            HTMLInputElement |
            HTMLTextAreaElement |
            HTMLSelectElement
        >
    ) => void;
    readOnly?: boolean;
}

export default function CampaignForm({
    form,
    onChange,
    readOnly = false
}: CampaignFormProps) {
    return (
        
        <>



            {readOnly && (
                <p className="mb-5 text-sm text-text-secondary">
                    Você é administrador da plataforma e não pode editar as informações da campanha de outro usuário.
                </p>
            )}

            {/* Informações gerais */}
            <div className="mb-6 flex items-center gap-2 border-b border-gray-200 pb-4">
                <FileText size={22} className="text-primary" />

                <h2 className="text-lg font-semibold text-text-primary">
                    Informações da campanha
                </h2>

                
            </div>

            <div className="space-y-6">

                {/* Título */}
                <div className="space-y-2">
                    <Label htmlFor="title">
                        Título da campanha *
                    </Label>

                    <Input
                        id="title"
                        name="title"
                        type="text"
                        placeholder="Ex.: Árvores do Amanhã"
                        value={form.title}
                        onChange={onChange}
                        minLength={3}
                        maxLength={255}
                        required
                    />
                </div>

                {/* Descrição */}
                <div className="space-y-2">
                    <Label htmlFor="description">
                        Descrição *
                    </Label>

                    <textarea
                        id="description"
                        name="description"
                        rows={5}
                        placeholder="Descreva os objetivos e as atividades da campanha..."
                        value={form.description}
                        onChange={onChange}
                        maxLength={1500}
                        required
                        className="w-full resize-y rounded-md border border-gray-300 bg-white px-4 py-3 text-sm text-text-primary outline-none transition-colors placeholder:text-gray-400 focus:border-primary focus:ring-2 focus:ring-primary/15 break-all "
                    />

                    <p className="text-right text-xs text-text-secondary">
                        {form.description.length}/1500
                    </p>
                </div>

                {/* Tema */}
                <div className="space-y-2">
                    <Label htmlFor="theme">
                        Tema ambiental *
                    </Label>

                    <Select
                        id="theme"
                        name="theme"
                        value={form.theme}
                        onChange={onChange}
                        required
                    >
                        <option value="">
                            Selecione um tema
                        </option>

                        {Object.values(Themes).map((theme) => (
                            <option key={theme} value={theme}>
                                {theme}
                            </option>
                        ))}
                    </Select>
                </div>

                {/* Premiação */}
                <div className="space-y-2">
                    <div className="flex items-center gap-2">
                        <Gift size={18} className="text-primary" />

                        <Label htmlFor="prizeDescription">
                            Premiação (opcional)
                        </Label>
                    </div>

                    <Input
                        id="prizeDescription"
                        name="prizeDescription"
                        type="text"
                        placeholder="Ex.: Kit sustentável para os primeiros colocados"
                        value={form.prizeDescription}
                        onChange={onChange}
                        maxLength={500}
                    />
                </div>

                {/* Período */}
                <div className="border-t border-gray-200 pt-6">
                    <div className="mb-5 flex items-center gap-2">
                        <CalendarDays
                            size={22}
                            className="text-primary"
                        />

                        <h2 className="text-lg font-semibold text-text-primary">
                            Período da campanha
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                        <div className="space-y-2">
                            <Label htmlFor="startDate">
                                Data de início *
                            </Label>

                            <Input
                                id="startDate"
                                name="startDate"
                                type="date"
                                lang="pt-BR"
                                value={form.startDate}
                                onChange={onChange}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="endDate">
                                Data de término *
                            </Label>

                            <Input
                                id="endDate"
                                name="endDate"
                                type="date"
                                lang="pt-BR"
                                value={form.endDate}
                                onChange={onChange}
                                required
                            />
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
