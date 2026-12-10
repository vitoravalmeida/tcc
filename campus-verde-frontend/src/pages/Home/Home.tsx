
import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate } from "react-router";
import { Leaf, Trophy, UsersRound, ArrowRight, HelpCircle, Send, } from "lucide-react";
import {
    sendContact,
    type ContactFormData,
} from "../../services/contactService";

import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Label from "../../components/ui/Label";
import CampaignCard from "../../components/campaigns/CampaignCard";
import urlBg from "../../assets/Campus-bg.png"
import urlLogoVerde from "../../assets/logo_verde.png"
import urlPlantio from "../../assets/plantio.png"
import urlDuvidas from "../../assets/duvidas.png"

import {
    getPaginatedCampaigns,
} from "../../services/campaignService";
import type {
    CampaignFromApi,
} from "../../services/campaignService";
import Select from "../../components/ui/Select";
import Textarea from "../../components/ui/Textarea";
import MapaCampus from "../../components/map/MapaCampus";



const initialContactForm: ContactFormData = {
    name: "",
    email: "",
    subject: "",
    message: "",
};

function getImageUrl(photoFile?: string | null) {
    if (!photoFile) return undefined;

    return new URL(
        `/${photoFile.replace(/^\/+/, "")}`,
        import.meta.env.VITE_API_URL
    ).href;
}

export default function Home() {


    const navigate = useNavigate();

    const [campaigns, setCampaigns] =
        useState<CampaignFromApi[]>([]);

    const [campaignsLoading, setCampaignsLoading] =
        useState(true);

    const [campaignsError, setCampaignsError] =
        useState("");

    const [contactSending, setContactSending] = useState(false);

    const [contactSuccess, setContactSuccess] = useState("");

    const [contactError, setContactError] = useState("");

    const [contactForm, setContactForm] =
        useState<ContactFormData>({ ...initialContactForm });

    // Buscar campanhas em destaque
    useEffect(() => {
        let cancelled = false;

        async function loadCampaigns() {
            try {
                setCampaignsLoading(true);
                setCampaignsError("");

                const response = await getPaginatedCampaigns(1, 3);

                if (!cancelled) {
                    setCampaigns(response.data);
                }
            } catch (err) {
                console.error(err);

                if (!cancelled) {
                    setCampaignsError("Não foi possível carregar as campanhas em destaque.");
                }
            } finally {
                if (!cancelled) {
                    setCampaignsLoading(false);
                }
            }
        }

        void loadCampaigns();

        return () => {
            cancelled = true;
        };
    }, []);

    function handleContactChange(
        event: ChangeEvent<
            HTMLInputElement |
            HTMLSelectElement |
            HTMLTextAreaElement
        >
    ) {
        const { name, value } = event.target;

        setContactForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    }

    async function handleContactSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (contactSending) return;

        try {
            setContactSending(true);
            setContactSuccess("");
            setContactError("");

            await sendContact(contactForm);

            setContactSuccess("Sua mensagem foi enviada com sucesso!");

            setContactForm({ ...initialContactForm });

        } catch (error) {
            console.error("Error sending contact message:", error);

            setContactError("Não foi possível enviar sua mensagem. Por favor, tente novamente.");

        } finally {
            setContactSending(false);
        }
    }

    return (
        <main className="py-[0px]">

            {/* HERO */}
            <section
                className="relative flex min-h-[430px] items-center bg-cover bg-center text-white"
                style={{
                    backgroundImage:
                        `linear-gradient(rgba(0,0,0,0.58), rgba(0,0,0,0.58)), url(${urlBg})`,
                }}
            >
                <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-6 py-16 md:grid-cols-2">

                    {/* Identidade visual */}
                    <div className="flex items-center justify-center">
                        <img
                            src={urlLogoVerde}
                            alt="Campus Verde"
                            className="max-h-64 w-full max-w-xs object-contain"
                        />
                    </div>

                    {/* Apresentação */}
                    <div>
                        <h1 className="text-3xl font-bold leading-tight sm:text-4xl">
                            Junte-se a ações que fazem
                            o Campus respirar
                        </h1>

                        <p className="mt-5 text-base leading-relaxed text-gray-100">
                            Participe de campanhas ambientais,
                            complete missões, conquiste pontos
                            e ajude a transformar nosso campus
                            em um espaço mais verde e sustentável.
                        </p>

                        <Button
                            type="button"
                            variant="secondary"
                            className="mt-8 gap-2 bg-white px-6 hover:bg-gray-100"
                            onClick={() => navigate("/campanhas")}
                        >
                            <Leaf size={20} />
                            <span >Explorar campanhas</span>
                            <ArrowRight size={18} />
                        </Button>
                    </div>
                </div>
            </section>

            {/* PONTOS DE COLETA */}
            <section
                id="pontos-coleta"
                className="bg-secondary px-6 py-16"
            >
                <div className="mx-auto max-w-6xl">
                    <h2 className="mb-10 text-center text-3xl font-bold text-text-primary">
                        Pontos de Coleta
                    </h2>

                    <p className="mb-8 text-center text-text-secondary">
                        Passe o mouse ou clique nos marcadores para conhecer os pontos de coleta.
                    </p>

                    <MapaCampus />
                </div>
            </section>

            {/* CAMPANHAS EM DESTAQUE */}
            <section
                id="campanhas"
                className="bg-secondary px-6 py-14"
            >
                <div className="mx-auto max-w-6xl">

                    <h2 className="mb-8 text-center text-3xl font-bold text-text-primary">
                        Campanhas em Destaque
                    </h2>

                    {campaignsLoading ? (
                        <p className="py-10 text-center text-text-secondary">
                            Carregando campanhas...
                        </p>
                    ) : campaignsError ? (
                        <p
                            role="alert"
                            className="py-10 text-center text-danger"
                        >
                            {campaignsError}
                        </p>
                    ) : campaigns.length > 0 ? (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {campaigns.map((campaign) => (
                                <CampaignCard
                                    key={campaign.id}
                                    title={campaign.title}
                                    description={campaign.description}
                                    imageUrl={getImageUrl(campaign.photoFile)}
                                    participantsCount={campaign.participantsCount}
                                    isActive={campaign.status === "ACTIVE"}
                                    onViewDetails={() =>
                                        navigate(`/campanhas/${campaign.id}`)
                                    }
                                />
                            ))}
                        </div>
                    ) : (
                        <p className="py-10 text-center text-text-secondary">
                            Nenhuma campanha disponível no momento.
                        </p>
                    )}

                    <div className="mt-8 flex justify-center">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => navigate("/campanhas")}
                            className="gap-2"
                        >
                            Ver todas as campanhas
                            <ArrowRight size={18} />
                        </Button>
                    </div>
                </div>
            </section>

            {/* BENEFÍCIOS */}
            <section
                id="beneficios"
                className="bg-[#005b13] px-6 py-16 text-white"
            >
                <div className="mx-auto max-w-6xl">

                    <h2 className="mb-10 text-center text-3xl font-bold">
                        Benefícios
                    </h2>

                    <div className="grid gap-6 md:grid-cols-2">

                        <article className="flex flex-col items-center rounded-2xl bg-[#116b23] p-8 text-center">
                            <Trophy
                                size={58}
                                strokeWidth={1.5}
                                className="mb-5"
                            />

                            <h3 className="text-xl font-bold">
                                Ganhe recompensas
                            </h3>

                            <p className="mt-3 text-sm leading-relaxed text-green-50">
                                Complete missões, acumule pontos,
                                avance no ranking e conquiste
                                premiações nas campanhas.
                            </p>
                        </article>

                        <article className="flex flex-col items-center rounded-2xl bg-[#116b23] p-8 text-center">
                            <Leaf
                                size={58}
                                strokeWidth={1.5}
                                className="mb-5"
                            />

                            <h3 className="text-xl font-bold">
                                Faça a diferença
                            </h3>

                            <p className="mt-3 text-sm leading-relaxed text-green-50">
                                Participe de ações ambientais
                                e contribua para tornar
                                o campus mais sustentável.
                            </p>
                        </article>

                    </div>
                </div>
            </section>

            {/* SOBRE */}
            <section
                id="sobre"
                className="bg-secondary px-6 py-16"
            >
                <div className="mx-auto max-w-6xl">

                    <h2 className="mb-10 text-center text-3xl font-bold text-text-primary">
                        Sobre
                    </h2>

                    <div className="grid items-center gap-10 md:grid-cols-2">

                        <div className="overflow-hidden rounded-2xl">
                            <img
                                src={urlPlantio}
                                alt="Comunidade participando de uma atividade ambiental"
                                className="h-full min-h-72 w-full object-cover"
                            />
                        </div>

                        <div className="space-y-5">
                            <h3 className="text-2xl font-bold text-primary-dark">
                                Somos o Campus Verde
                            </h3>

                            <p className="leading-relaxed text-text-primary">
                                O Campus Verde é uma plataforma
                                voltada à comunidade do IFRS –
                                Campus Rio Grande, criada com
                                o objetivo de incentivar a
                                participação de estudantes e
                                professores em ações ambientais.
                            </p>

                            <p className="leading-relaxed text-text-primary">
                                Por meio da gamificação, buscamos
                                tornar a sustentabilidade uma
                                experiência mais interativa,
                                colaborativa e motivadora.
                            </p>

                            <p className="leading-relaxed text-text-primary">
                                Na plataforma, os usuários podem
                                participar de campanhas ambientais,
                                realizar missões, enviar evidências
                                e acompanhar seu progresso.
                            </p>

                            <p className="text-lg font-semibold text-primary-dark">
                                Transformar hoje, colher amanhã.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* DÚVIDAS */}
            <section
                id="duvidas"
                className="bg-secondary px-6 pb-20 pt-8"
            >
                <div className="mx-auto max-w-6xl">

                    <h2 className="mb-10 text-center text-3xl font-bold text-text-primary">
                        Tire suas dúvidas
                    </h2>

                    <div className="grid items-center gap-12 md:grid-cols-2">

                        {/* Formulário */}
                        <form
                            onSubmit={handleContactSubmit}
                            className="space-y-5"
                        >
                            <h3 className="mb-6 text-lg font-semibold text-primary-dark">
                                Preencha as informações abaixo
                            </h3>

                            <div className="space-y-2">
                                <Label htmlFor="contactName">
                                    Informe seu nome
                                </Label>

                                <Input
                                    id="contactName"
                                    name="name"
                                    type="text"
                                    placeholder="Digite seu nome..."
                                    value={contactForm.name}
                                    onChange={handleContactChange}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="contactEmail">
                                    Informe seu e-mail
                                </Label>

                                <Input
                                    id="contactEmail"
                                    name="email"
                                    type="email"
                                    placeholder="Digite seu e-mail..."
                                    value={contactForm.email}
                                    onChange={handleContactChange}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="contactSubject">
                                    Selecione o assunto da sua dúvida
                                </Label>

                                <Select
                                    id="contactSubject"
                                    name="subject"
                                    value={contactForm.subject}
                                    onChange={handleContactChange}
                                    required
                                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-text-primary outline-none focus:border-primary"
                                >
                                    <option value="">Selecionar um assunto</option>
                                    <option value="Account and registration">
                                        Conta e cadastro
                                    </option>
                                    <option value="Campaigns">
                                        Campanhas
                                    </option>
                                    <option value="Missions and points">
                                        Missões e pontuação
                                    </option>
                                    <option value="Other subjects">
                                        Outros assuntos
                                    </option>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="contactMessage">
                                    Explique sua dúvida
                                </Label>

                                <Textarea
                                    id="contactMessage"
                                    name="message"
                                    rows={5}
                                    placeholder="Digite sua dúvida..."
                                    value={contactForm.message}
                                    onChange={handleContactChange}
                                    required
                                />
                            </div>

                            <Button
                                type="submit"
                                variant="primary"
                                className="gap-2"
                                disabled={contactSending}
                            >
                                <Send size={17} />
                                {contactSending ? "Enviando..." : "Enviar"}
                            </Button>

                            {contactSuccess && (
                                <p
                                    role="status"
                                    className="text-sm text-success"
                                >
                                    {contactSuccess}
                                </p>
                            )}

                            {contactError && (
                                <p
                                    role="alert"
                                    className="text-sm text-danger"
                                >
                                    {contactError}
                                </p>
                            )}
                        </form>

                        {/* Imagem ilustrativa */}
                        <div className="flex items-center justify-center">
                            <img
                                src={urlDuvidas}
                                alt="Ilustração de estudante com dúvidas"
                                className="w-full max-w-lg rounded-2xl object-cover"
                            />
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}
