
import { Users } from "lucide-react";
import Button from "../ui/Button";
import EditButton from "../ui/EditButton";

interface CampaignCardProps {
    title: string;
    description: string;
    imageUrl?: string;
    participantsCount?: number;
    isActive: boolean;
    onViewDetails: () => void;
    isOwner?: boolean;
    onEdit?: () => void;
}

export default function CampaignCard({
    title,
    description,
    imageUrl,
    participantsCount,
    isActive,
    onViewDetails,
    isOwner = false,
    onEdit,
}: CampaignCardProps) {


    return (
        <article className="flex h-full w-full max-w-sm flex-col overflow-hidden rounded-xl bg-white shadow-md">

            {/* Imagem da campanha */}
            <div className="relative h-48 w-full">
                {imageUrl ? (
                    <img
                        src={imageUrl}
                        alt={title}
                        className="h-full w-full object-cover"
                    />
                ) : (
                    <div className="flex h-full items-center justify-center bg-secondary text-sm text-text-secondary">
                        Imagem da campanha
                    </div>
                )}

                {/* Quantidade de participantes */}
                <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-black/65 px-3 py-1.5 text-sm font-medium text-white">
                    <Users size={17} />
                    <span>{participantsCount}</span>
                </div>

                {isOwner && onEdit && (
                    <EditButton
                        className="absolute right-3 top-3"
                        onClick={onEdit}
                    />
                )}
            </div>

            {/* Informações */}
            <div className="flex flex-1 flex-col p-4">

                {/* Título e status */}
                <div className="flex flex-wrap items-center gap-2">
                    <h2 className="min-w-0 max-w-50 text-lg font-bold line-clamp-1 text-primary-dark">
                        {title}
                    </h2>

                    <span
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-200 text-gray-600"
                            }`}
                    >
                        <span
                            className={`h-2 w-2 rounded-full ${isActive ? "bg-green-600" : "bg-gray-500"
                                }`}
                        />

                        {isActive ? "Ativa" : "Inativa"}
                    </span>
                </div>

                {/* Descrição */}
                <p className="mt-2 line-clamp-3 text-sm text-text-secondary mb-2">
                    {description}
                </p>

                {/* Botão */}
                <Button
                    variant="primary"
                    size="md"
                    className="mt-auto w-full mb-2"
                    onClick={onViewDetails}
                >
                    Saiba mais
                </Button>
            </div>
        </article>
    );
}
