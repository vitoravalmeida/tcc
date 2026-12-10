
import { Search, Users } from "lucide-react";

import Input from "../ui/Input";
import Select from "../ui/Select";
import Label from "../ui/Label";
import Button from "../ui/Button";

import { Themes } from "../../types/Campaign";
import type { CampaignOrder } from "../../types/CampaignOrder";

interface CampaignFiltersProps {
    search: string;
    theme: string;
    participation: string;
    order: CampaignOrder;
    isAuthenticated: boolean;

    onSearchChange: (value: string) => void;
    onThemeChange: (value: string) => void;
    onParticipationChange: (value: string) => void;
    onOrderChange: (value: CampaignOrder) => void;
    onClearFilters: () => void;
}

export default function CampaignFilters({
    search,
    theme,
    participation,
    order,
    isAuthenticated,
    onSearchChange,
    onThemeChange,
    onParticipationChange,
    onOrderChange,
    onClearFilters,
}: CampaignFiltersProps) {
    return (
        <div className="campaign-filters mb-7 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">

            {/* Pesquisa */}
            <div >
                <Label htmlFor="search" className="sr-only">
                    Buscar campanhas
                </Label>

                <Input
                    id="search"
                    type="search"
                    placeholder="Buscar"
                    icon={<Search size={18} />}
                    value={search}
                    onChange={(event) => onSearchChange(event.target.value)}

                />
            </div>

            {/* Tema */}
            <Select
                id="theme"
                value={theme}
                onChange={(event) => onThemeChange(event.target.value)}
            >
                <option value="all">Todos os temas</option>

                {Object.values(Themes).map((theme) => (
                    <option key={theme} value={theme}>
                        {theme}
                    </option>
                ))}
            </Select>



            {/* Ordenação */}
            <div>
                <Label htmlFor="order" className="sr-only">
                    Ordenar campanhas
                </Label>

                <Select
                    id="order"
                    value={order}
                    onChange={(event) => onOrderChange(event.target.value as  CampaignOrder)}
                >
                    <option value="default">Ordenar por</option>
                    <option value="alphabetical">Nome (A-Z)</option>
                    <option value="participants">Mais participantes</option>
                </Select>
            </div>


            {/* Filtro de participação */}
            <Button
                type="button"
                variant={participation === "joined" ? "primary" : "outline"}
                className="w-full gap-2"
                disabled={!isAuthenticated}
                aria-pressed={participation === "joined"}
                onClick={() =>
                    onParticipationChange(
                        participation === "joined" ? "all" : "joined"
                    )
                }
            >
                <Users size={18} />
                Minhas participações
            </Button>


            {/* Limpar filtros */}
            <Button
                variant="primary"
                className="w-full"
                onClick={onClearFilters}
            >
                Limpar filtros
            </Button>
        </div>
    );
}
