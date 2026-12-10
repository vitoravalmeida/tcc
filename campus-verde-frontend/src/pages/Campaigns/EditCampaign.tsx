
import { useEffect, useState, useRef } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate, useParams, useLocation } from "react-router";
import { ArrowLeft, Leaf, Save, ImagePlus, X, Users, ListTodo, Pencil, Settings } from "lucide-react";

import Button from "../../components/ui/Button";
import Label from "../../components/ui/Label";

import { getCampaignById, updateCampaign, } from "../../services/campaignService";
import CampaignForm from "../../components/campaigns/CampaignForm";
import { initialCampaignForm } from "../../types/CampaignForm";


// Missions 
import ManageMissions from "../../components/campaigns/ManageMissions";
import { getCampaignMissions, MISSIONS_PER_PAGE, updateMission, } from "../../services/missionsService";
import type { Mission } from "../../types/Mission";
import MissionForm from "../../components/campaigns/MissionForm";
import type { MissionFormData } from "../../components/campaigns/MissionForm";
import { createMission } from "../../services/missionsService";


// participants
import ManageParticipants from "../../components/campaigns/ManageParticipants"
import type { Participant } from "../../types/Participant"
import { getCampaignParticipants } from "../../services/campaignParticipantService";
import { validateImage } from "../../utils/ImageValidation";

// submissions 
import ManageSubmissions from "../../components/campaigns/ManageSubmissions";
import { getSubmissionsByCampaign } from "../../services/submissionService";
import type { SubmissionResponse } from "../../types/SubmissionResponse";

import DeleteButton from "../../components/ui/DeleteButton";
import { deleteCampaign } from "../../services/campaignService";
import ConfirmDeleteModal from "../../components/ui/ConfirmDeleteModal";


import CampaignSettings from "../../components/campaigns/CampaignSettings";
import { activateCampaign, finishCampaign, } from "../../services/campaignService";

import ReviewSubmissionModal from "../../components/submissions/ReviewSubmissionModal";
import type { SubmissionReview } from "../../types/SubmissionReview";
import { reviewSubmission } from "../../services/submissionService";

import { removeCampaignParticipant } from "../../services/campaignParticipantService";

import {
    deactivateAdminCampaign,
    reactivateAdminCampaign,
    deleteAdminCampaign,
} from "../../services/platformAdminService";

function formatDate(date: string): string {
    return date ? date.slice(0, 10) : "";
}


function getImageUrl(photoFile?: string | null) {
    if (!photoFile) return null;

    return new URL(
        `/${photoFile.replace(/^\/+/, "")}`,
        import.meta.env.VITE_API_URL
    ).href;
}


export default function EditCampaign() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const location = useLocation();

    const isAdminView = location.pathname.startsWith(
        "/admin/campanhas/"
    );

    const [form, setForm] = useState({ ...initialCampaignForm });
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [image, setImage] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const previewRef = useRef<string | null>(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    type ManagementTab = "edit" | "missions" | "participants" | "submissions" | "settings";

    const [activeTab, setActiveTab] = useState<ManagementTab>("edit");

    // missions
    const [missions, setMissions] = useState<Mission[]>([]);
    const [missionsLoading, setMissionsLoading] = useState(false);
    const [missionsError, setMissionsError] = useState("");
    const [missionModalOpen, setMissionModalOpen] = useState(false);
    const [missionSaving, setMissionSaving] = useState(false);

    const [missionForm, setMissionForm] = useState<MissionFormData>({
        title: "",
        description: "",
        points: 1,
    });
    const [editingMissionId, setEditingMissionId] = useState<string | null>(null);

    // participants
    const [participants, setParticipants] = useState<Participant[]>([]);
    const [participantsLoading, setParticipantsLoading] = useState(false);
    const [participantsError, setParticipantsError] = useState("");
    const [participantToRemove, setParticipantToRemove] = useState<string | null>(null);

    // submissions
    const [submissions, setSubmissions] = useState<SubmissionResponse[]>([]);
    const [submissionsLoading, setSubmissionsLoading] = useState(false);
    const [submissionsError, setSubmissionsError] = useState("");
    const [selectedSubmission, setSelectedSubmission] = useState<SubmissionResponse | null>(null);

    const [deleting, setDeleting] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);

    const [campaignStatus, setCampaignStatus] = useState("");
    const [statusLoading, setStatusLoading] = useState(false);

    const [removingParticipant, setRemovingParticipant] = useState(false);


    // Carregar informações da campanha
    useEffect(() => {
        if (!id) {
            setError("Campaign ID is required.");
            setLoading(false);
            return;
        }

        let cancelled = false;

        async function loadCampaign() {
            setLoading(true);
            setError("");

            try {
                const campaign = await getCampaignById(id!);
                setCampaignStatus(campaign.status);

                if (cancelled) return;

                setForm({
                    title: campaign.title,
                    description: campaign.description,
                    theme: campaign.theme,
                    prizeDescription: campaign.prizeDescription ?? "",
                    startDate: formatDate(campaign.startDate),
                    endDate: formatDate(campaign.endDate),
                });

                setImageUrl(getImageUrl(campaign.photoFile));
            } catch (err) {
                console.error(err);

                if (!cancelled) {
                    setError("Unable to load campaign.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        void loadCampaign();

        return () => {
            cancelled = true;
        };
    }, [id]);

    useEffect(() => {
        return () => {
            if (previewRef.current) {
                URL.revokeObjectURL(previewRef.current);
            }
        };
    }, []);

    // Carregar informações da missão

    useEffect(() => {
        if (activeTab !== "missions" || !id) return;

        let cancelled = false;

        async function loadMissions() {
            setMissionsLoading(true);
            setMissionsError("");

            try {
                const response = await getCampaignMissions(
                    id!,
                    1,
                    MISSIONS_PER_PAGE
                );

                if (!cancelled) {
                    setMissions(response.data);
                }
            } catch (err) {
                console.error(err);

                if (!cancelled) {
                    setMissionsError("Unable to load missions.");
                }
            } finally {
                if (!cancelled) {
                    setMissionsLoading(false);
                }
            }
        }

        void loadMissions();

        return () => {
            cancelled = true;
        };
    }, [activeTab, id]);


    // carregar informações dos participantes
    useEffect(() => {
        if (activeTab !== "participants" || !id) return;

        let cancelled = false;

        async function loadParticipants() {
            setParticipantsLoading(true);
            setParticipantsError("");

            try {
                const response = await getCampaignParticipants(id!, 1, 10);

                if (!cancelled) {
                    setParticipants(response.data);
                }
            } catch (err) {
                console.error(err);

                if (!cancelled) {
                    setParticipants([]);
                    setParticipantsError("Unable to load participants.");
                }
            } finally {
                if (!cancelled) {
                    setParticipantsLoading(false);
                }
            }
        }

        void loadParticipants();

        return () => {
            cancelled = true;
        };
    }, [activeTab, id]);


    // carregar informações das submissions
    useEffect(() => {
        if (activeTab !== "submissions" || !id) return;

        let cancelled = false;

        async function loadSubmissions() {
            setSubmissionsLoading(true);
            setSubmissionsError("");

            try {
                const response = await getSubmissionsByCampaign(id!, 1, 9);
                console.log("Submissions response:", response.data);

                if (!cancelled) {
                    setSubmissions(response.data);
                }
            } catch (err) {
                console.error(err);

                if (!cancelled) {
                    setSubmissions([]);
                    setSubmissionsError("Unable to load submissions.");
                }
            } finally {
                if (!cancelled) {
                    setSubmissionsLoading(false);
                }
            }
        }

        void loadSubmissions();

        return () => {
            cancelled = true;
        };
    }, [activeTab, id]);



    // Atualizar os campos do formulário
    function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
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

        if (!id) return;

        setError("");
        setSuccess("");

        if (form.title.trim().length < 3) {
            setError("Campaign title must have at least 3 characters.");
            return;
        }

        const isValidDate = (value: string) => {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

            const date = new Date(`${value}T00:00:00Z`);

            return (
                !Number.isNaN(date.getTime()) &&
                date.toISOString().slice(0, 10) === value
            );
        };

        if (!isValidDate(form.startDate) || !isValidDate(form.endDate)) {
            setError("Invalid campaign dates.");
            return;
        }

        if (form.endDate <= form.startDate) {
            setError("End date must be after start date.");
            return;
        }

        const formData = new FormData();

        formData.append("title", form.title.trim());
        formData.append("description", form.description.trim());
        formData.append("theme", form.theme);
        formData.append("prizeDescription", form.prizeDescription.trim());
        formData.append("startDate", form.startDate);
        formData.append("endDate", form.endDate);

        if (image) {
            formData.append("photoFile", image);
        }

        try {
            setSaving(true);

            const updatedCampaign = await updateCampaign(id, formData);

            setImageUrl(getImageUrl(updatedCampaign.photoFile));
            removeImage();

            setSuccess("Campaign updated successfully.");
        } catch (err) {
            console.error(err);
            setError("Unable to update campaign. Please try again.");
        } finally {
            setSaving(false);
        }

    }

    function handleEditMission(missionId: string) {
        const mission = missions.find((item) => item.id === missionId);

        if (!mission) return;

        setEditingMissionId(mission.id);

        setMissionForm({
            title: mission.title,
            description: mission.description,
            points: mission.points,
        });

        setMissionsError("");
        setMissionModalOpen(true);
    }

    async function handleDelete() {
        if (!id || deleting) return;

        try {
            setDeleting(true);
            setError("");

            if (isAdminView) {
                await deleteAdminCampaign(id);
                navigate("/admin");
            } else {
                await deleteCampaign(id);
                navigate("/campanhas");
            }
        } catch (error) {
            console.error(error);
            setError("Impossivel deletar essa campanha.");
            setDeleteModalOpen(false);
        } finally {
            setDeleting(false);
        }
    }

    if (loading) {
        return (
            <p className="py-10 text-center text-text-secondary">
                Carregando campanha...
            </p>
        );
    }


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

    function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];

        if (!file) return;

        const validationError = validateImage(file, 5);

        if (validationError) {
            removeImage();
            setError(validationError);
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

    function handleMissionChange(
        event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) {
        const { name, value } = event.target;

        setMissionForm((previous) => ({
            ...previous,
            [name]: name === "points" ? Number(value) : value,
        }));
    }

    async function handleSaveMission(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!id || missionSaving) return;

        if (
            !missionForm.title.trim() ||
            !missionForm.description.trim() ||
            !Number.isInteger(missionForm.points) ||
            missionForm.points < 0
        ) {
            setMissionsError("Invalid mission data.");
            return;
        }

        try {
            setMissionSaving(true);
            setMissionsError("");

            const data = {
                title: missionForm.title.trim(),
                description: missionForm.description.trim(),
                points: missionForm.points,
            };

            if (editingMissionId) {
                // Atualizar missão existente
                await updateMission(editingMissionId, data);
            } else {
                // Criar nova missão
                await createMission(id, data);
            }

            // Recarregar as missões
            const response = await getCampaignMissions(
                id,
                1,
                MISSIONS_PER_PAGE
            );

            setMissions(response.data);

            // Fechar e limpar o modal
            setMissionModalOpen(false);
            setEditingMissionId(null);

            setMissionForm({
                title: "",
                description: "",
                points: 1,
            });

        } catch (error) {
            console.error("Error saving mission:", error);
            setMissionsError("Unable to save mission.");
        } finally {
            setMissionSaving(false);
        }
    }

    async function handleFinish() {
        if (!id || statusLoading) return;

        const confirmed = window.confirm(
            "Are you sure you want to finish this campaign?"
        );

        if (!confirmed) return;

        try {
            setStatusLoading(true);
            setError("");

            const campaign = await finishCampaign(id);

            setCampaignStatus(campaign.status);
            setSuccess("Campaign finished successfully.");
        } catch (error) {
            console.error(error);
            setError("Unable to finish campaign.");
        } finally {
            setStatusLoading(false);
        }
    }

    async function handleDeactivate() {
        if (!id || statusLoading || !isAdminView) return;



        try {
            setStatusLoading(true);
            setError("");

            await deactivateAdminCampaign(id);

            setCampaignStatus("INACTIVE");
            setSuccess("Campaign deactivated successfully.");
        } catch (error) {
            console.error(error);
            setError("Unable to deactivate campaign.");
        } finally {
            setStatusLoading(false);
        }
    }

    async function handleActivate() {
        if (!id || statusLoading) return;



        try {
            setStatusLoading(true);
            setError("");

            if (isAdminView) {
                await reactivateAdminCampaign(id);
                setCampaignStatus("ACTIVE");
            } else {
                const campaign = await activateCampaign(id);
                setCampaignStatus(campaign.status);
            }
            setSuccess("Campanha ativada com sucesso.");
        } catch (error) {
            console.error(error);
            setError("Impossível ativar campanha.");
        } finally {
            setStatusLoading(false);
        }
    }

    async function handleRemoveParticipant() {
        if (!id || !participantToRemove || removingParticipant) return;

        try {
            setRemovingParticipant(true);
            setParticipantsError("");

            await removeCampaignParticipant(id, participantToRemove);

            const response = await getCampaignParticipants(id, 1, 10);

            setParticipants(response.data);

            setParticipantToRemove(null);
            setSuccess("Participante removido com sucesso.");
        } catch (error) {
            console.error("Error removing participant:", error);
            setParticipantsError("Não foi possível remover o participante.");
        } finally {
            setRemovingParticipant(false);
        }
    }

    async function handleReviewSubmission(review: SubmissionReview) {
        if (!selectedSubmission || !id) return;

        try {
            setSubmissionsError("");

            await reviewSubmission(selectedSubmission.id, review);

            const response = await getSubmissionsByCampaign(id, 1, 9);

            setSubmissions(response.data);

            setSelectedSubmission(null);

            setSuccess(
                review.status === "Aprovada"
                    ? "Evidence approved successfully."
                    : "Evidence rejected successfully."
            );
        } catch (error) {
            console.error("Error reviewing submission:", error);
            throw error;
        }
    }



    return (
        <section className="mx-auto w-full max-w-4xl px-6">

            {/* Cabeçalho */}
            <div className="mb-8">
                <button
                    type="button"
                    onClick={() =>
                        navigate(isAdminView ? "/admin" : "/campanhas")
                    }
                    className="mb-5 flex cursor-pointer items-center gap-2 text-sm text-primary hover:underline"
                >
                    <ArrowLeft size={18} />
                    {isAdminView
                        ? "Voltar ao painel administrativo"
                        : "Voltar para campanhas"}
                </button>

                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-primary/10 p-3 text-primary">
                        <Leaf size={28} />
                    </div>

                    <div>
                        <h1 className="text-3xl font-bold text-text-primary">
                            {isAdminView ? "Visualizar campanha" : "Gerenciar campanha"}
                        </h1>

                        <p className="mt-1 text-text-secondary">
                            {isAdminView
                                ? "Visualize as informações e modere esta campanha."
                                : "Atualize as informações, adicione missões."}
                        </p>
                    </div>
                </div>





            </div>

            {/* Menu de gerenciamento */}
            <div className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-2 [&>*:last-child:nth-child(odd)]:sm:col-span-2">
                <Button
                    type="button"
                    variant={activeTab === "edit" ? "primary" : "outline"}
                    onClick={() => setActiveTab("edit")}
                    className="w-full gap-2"
                >
                    <Pencil size={18} />
                    Editar campanha
                </Button>

                <Button
                    type="button"
                    variant={activeTab === "missions" ? "primary" : "outline"}
                    onClick={() => setActiveTab("missions")}
                    className="w-full gap-2"
                >
                    <ListTodo size={18} />
                    Gerenciar missões
                </Button>

                <Button
                    type="button"
                    variant={activeTab === "participants" ? "primary" : "outline"}
                    onClick={() => setActiveTab("participants")}
                    className="w-full gap-2"
                >
                    <Users size={18} />
                    Gerenciar participantes
                </Button>

                <Button
                    type="button"
                    variant={activeTab === "submissions" ? "primary" : "outline"}
                    onClick={() => setActiveTab("submissions")}
                    className="w-full gap-2"
                >
                    <Users size={18} />
                    Acessar submissões
                </Button>

                <Button
                    type="button"
                    variant={activeTab === "settings" ? "primary" : "outline"}
                    onClick={() => setActiveTab("settings")}
                    className="w-full gap-2"
                >
                    <Settings size={18} />
                    Configurações
                </Button>
            </div>

            {activeTab === "edit" && (


                <form
                    onSubmit={handleSubmit}
                    className="rounded-2xl bg-white p-6 shadow-md sm:p-8"
                >

                    <fieldset disabled={isAdminView}>
                        <CampaignForm
                            form={form}
                            onChange={handleChange}
                            readOnly={isAdminView}
                        />
                    </fieldset>





                    {/* Imagem da campanha */}
                    <div className="mt-6 space-y-2">
                        <Label htmlFor="photoFile">
                            Imagem da campanha
                        </Label>

                        <input
                            ref={fileInputRef}
                            id="photoFile"
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            onChange={handleImageChange}
                            className="sr-only"
                        />

                        {preview || imageUrl ? (
                            <div className="relative overflow-hidden rounded-xl border border-gray-200">
                                <img
                                    src={preview ?? imageUrl ?? ""}
                                    alt="Imagem da campanha"
                                    className="h-64 w-full object-cover"
                                />

                                {preview && (
                                    <button
                                        type="button"
                                        onClick={removeImage}
                                        aria-label="Cancelar nova imagem"
                                        className="absolute right-3 top-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white text-danger shadow-md hover:bg-gray-100"
                                    >
                                        <X size={20} />
                                    </button>
                                )}
                            </div>
                        ) : (
                            <div className="flex h-48 items-center justify-center rounded-xl bg-secondary text-text-secondary">
                                Nenhuma imagem disponível
                            </div>
                        )}

                        {!isAdminView && (
                            <label htmlFor="photoFile" className=" flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-primary px-4 py-3 text-sm font-medium text-primary transition-colors hover:bg-secondary">
                                <ImagePlus size={18} />
                                {image ? "Selecionar outra imagem" : "Alterar imagem"}
                            </label>
                        )}

                        <p className="text-xs text-text-secondary">
                            JPG, PNG, WEBP ou GIF — até 5 MB
                        </p>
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
                    {!isAdminView && (
                        <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-200 pt-6 sm:flex-row">
                            <Button
                                type="button"
                                variant="outline"
                                className="w-full sm:w-auto"
                                onClick={() => navigate("/campanhas")}
                                disabled={saving}
                            >
                                Cancelar
                            </Button>

                            <Button
                                type="submit"
                                variant="primary"
                                className="w-full gap-2 sm:w-auto"
                                disabled={saving || Boolean(error && !form.title)}
                            >
                                <Save size={18} />
                                {saving ? "Salvando..." : "Salvar alterações"}
                            </Button>

                        </div>
                    )}


                </form>

            )}


            {/* Aba de missões */}
            {activeTab === "missions" && (
                missionsLoading ? (
                    <p className="py-10 text-center text-text-secondary">
                        Carregando missões...
                    </p>
                ) : missionsError ? (
                    <p role="alert" className="py-10 text-center text-danger">
                        {missionsError}
                    </p>
                ) : (
                    <ManageMissions
                        missions={missions}
                        onAddMission={() => {
                            setEditingMissionId(null);

                            setMissionForm({
                                title: "",
                                description: "",
                                points: 1,
                            });

                            setMissionModalOpen(true);
                        }}
                        onEditMission={handleEditMission}
                        readOnly={isAdminView}
                    />
                )
            )}


            {/* Aba de participantes */}
            {activeTab === "participants" && (
                <ManageParticipants
                    participants={participants}
                    loading={participantsLoading}
                    error={participantsError}
                    readOnly={isAdminView}
                    onRemove={(userId) => setParticipantToRemove(userId)}
                />
            )}


            {/* Modal da missão */}
            {activeTab === "missions" && (
                <MissionForm
                    isOpen={missionModalOpen}
                    isEditing={editingMissionId !== null}
                    form={missionForm}
                    loading={missionSaving}
                    onClose={() => {
                        setMissionModalOpen(false);
                        setEditingMissionId(null);
                    }}
                    onChange={handleMissionChange}
                    onSubmit={handleSaveMission}
                />
            )}

            {/* Aba de submissões */}
            {activeTab === "submissions" && (
                <ManageSubmissions
                    submissions={submissions}
                    loading={submissionsLoading}
                    error={submissionsError}
                    onReview={(submissionId) => {
                        const submission = submissions.find(
                            (item) => item.id === submissionId
                        );

                        if (submission) {
                            setSelectedSubmission(submission);
                        }
                    }}
                    readOnly={isAdminView}
                />
            )}

            {activeTab === "settings" && (
                <CampaignSettings
                    status={campaignStatus}
                    loading={statusLoading || deleting}
                    readOnly={isAdminView}
                    onFinish={handleFinish}
                    onActivate={handleActivate}
                    onDeactivate={handleDeactivate}
                    onDelete={() => setDeleteModalOpen(true)}
                />
            )}

            {/* Modal de  confirmação para  deletar campanha */}
            <ConfirmDeleteModal
                isOpen={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={handleDelete}
                loading={deleting}
                title="Deletar campanha?"
                message="Tem certeza de que deseja excluir esta campanha? Esta ação não pode ser desfeita."
            />

            {/* Modal de avaliação de evidência */}
            {selectedSubmission && (
                <ReviewSubmissionModal
                    submission={selectedSubmission}
                    onClose={() => setSelectedSubmission(null)}
                    onSubmit={handleReviewSubmission}
                />
            )}

            {/* Modal de remoção de participante */}
            <ConfirmDeleteModal
                isOpen={participantToRemove !== null}
                onClose={() => setParticipantToRemove(null)}
                onConfirm={handleRemoveParticipant}
                loading={removingParticipant}
                title="Remover participante?"
                message="Tem certeza de que deseja remover este participante da campanha? Ele não poderá participar novamente."
            />
        </section>


    );
}
