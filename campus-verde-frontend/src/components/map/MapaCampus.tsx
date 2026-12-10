
import { useState } from "react";
import { MapPin, X } from "lucide-react";

import { collectionPoints } from "../../data/collectionPoints";
import campusMapImage from "../../../public/MapaCampus.png"

export default function MapaCampus() {
    const [selectedPointId, setSelectedPointId] =
        useState<string | null>(null);

    return (
        <section className="mx-auto w-full max-w-6xl px-6 py-10">

            <div className="relative mx-auto w-full max-w-3xl">
                {/* Imagem do campus */}
                <img
                    src={campusMapImage}
                    alt="Mapa ilustrativo do IFRS Campus Rio Grande"
                    className="block h-auto w-full rounded-xl"
                />

                {/* Marcadores */}
                {collectionPoints.map((point) => {
                    const isSelected = selectedPointId === point.id;

                    return (
                        <div
                            key={point.id}
                            className="group absolute -translate-x-1/2 -translate-y-1/2"
                            style={{
                                left: `${point.x}%`,
                                top: `${point.y}%`,
                            }}
                        >
                            <button
                                type="button"
                                aria-label={`Ver informações de ${point.name}`}
                                aria-expanded={isSelected}
                                onClick={() =>
                                    setSelectedPointId(
                                        isSelected ? null : point.id
                                    )
                                }
                                className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full bg-green-700 text-white shadow-lg transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
                            >
                                <MapPin size={12} />
                            </button>

                            {/* Balão informativo */}
                            <div
                                className={`absolute bottom-full left-1/2 z-20 mb-3 w-56 -translate-x-1/2 rounded-xl bg-white p-4 shadow-xl ${isSelected
                                        ? "block"
                                        : "hidden group-hover:block group-focus-within:block"
                                    }`}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <h3 className="font-semibold text-text-primary">
                                        {point.name}
                                    </h3>

                                    {isSelected && (
                                        <button
                                            type="button"
                                            onClick={() => setSelectedPointId(null)}
                                            aria-label="Fechar informações"
                                            className="cursor-pointer text-text-secondary hover:text-text-primary"
                                        >
                                            <X size={16} />
                                        </button>
                                    )}
                                </div>

                                <p className="mt-2 text-sm text-text-secondary">
                                    {point.description}
                                </p>

                                <span className="mt-3 inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800">
                                    {point.type === "RECYCLABLE"
                                        ? "Recicláveis"
                                        : "Resíduos secos"}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
