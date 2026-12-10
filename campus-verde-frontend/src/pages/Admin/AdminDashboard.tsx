import {
    ShieldCheck,
    LayoutDashboard,
    Users,
    UserPlus,
    Megaphone,
    UserCheck,
} from "lucide-react";

import { useEffect, useState } from "react";

import { getAdminUsers, suspendAdminUser, getAdminMetrics } from "../../services/platformAdminService";
import SuspendUserModal from "../../components/admin/SuspendUserModal";
import type { AdminUser, PaginatedAdminUsersResponse, } from "../../services/platformAdminService";
import type { SuspendUserData, } from "../../services/platformAdminService";
import ConfirmDeleteModal from "../../components/ui/ConfirmDeleteModal";



import Button from "../../components/ui/Button";
import UserListItem from "../../components/ui/UserListItem";
import ManagePlatformUsers from "../../components/admin/ManagePlatformUsers";

import CreatePlatformUser from "../../components/admin/CreatePlatformUser";



type AdminTab = "overview" | "users" | "campaigns";


import Pagination from "../../components/ui/Pagination";
import type { AdminMetrics } from "../../types/AdminMetrics";
import ManagePlatformCampaigns from "../../components/admin/ManagePlatformCampaigns";

export default function AdminDashboard() {
    const [metrics, setMetrics] = useState<AdminMetrics | null>(null);
    const [metricsLoading, setMetricsLoading] = useState(true);
    const [metricsError, setMetricsError] = useState("");
    const [activeTab, setActiveTab] = useState<AdminTab>("overview");




    const [users, setUsers] = useState<AdminUser[]>([]);
    const [usersLoading, setUsersLoading] = useState(false);
    const [usersError, setUsersError] = useState("");

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalUsers, setTotalUsers] = useState(0);

    const [userToSuspend, setUserToSuspend] = useState<AdminUser | null>(null);
    const [suspending, setSuspending] = useState(false);
    const [createUserModalOpen, setCreateUserModalOpen] = useState(false);


    const cards = [
        {
            title: "Usuários cadastrados",
            value: metrics?.totalUsers,
            icon: Users,
        },
        {
            title: "Usuários cadastrados ativos",
            value: metrics?.activeUsers,
            icon: Users,
        },
        {
            title: "Campanhas cadastradas",
            value: metrics?.totalCampaigns,
            icon: Megaphone,
        },
        {
            title: "Campanhas ativas",
            value: metrics?.activeCampaigns,
            icon: Megaphone,
        },
        {
            title: "Participações",
            value: metrics?.totalParticipations,
            icon: UserCheck,
        },
    ];

    useEffect(() => {
        if (activeTab !== "users") return;

        let cancelled = false;

        async function loadUsers() {
            try {
                setUsersLoading(true);
                setUsersError("");

                const response = await getAdminUsers(page, 10);

                if (!cancelled) {
                    setUsers(response.data);
                    setTotalPages(response.totalPages);
                    setTotalUsers(response.total);
                }
            } catch (error) {
                console.error(error);

                if (!cancelled) {
                    setUsersError("Unable to load platform users.");
                }
            } finally {
                if (!cancelled) {
                    setUsersLoading(false);
                }
            }
        }

        void loadUsers();

        return () => {
            cancelled = true;
        };
    }, [activeTab, page]);

    useEffect(() => {
        let cancelled = false;

        async function loadMetrics() {
            try {
                setMetricsLoading(true);
                setMetricsError("");

                const response = await getAdminMetrics();

                if (!cancelled) {
                    setMetrics(response);
                }
            } catch (error) {
                console.error("Error loading admin metrics:", error);

                if (!cancelled) {
                    setMetricsError("Unable to load platform metrics.");
                }
            } finally {
                if (!cancelled) {
                    setMetricsLoading(false);
                }
            }
        }

        void loadMetrics();

        return () => {
            cancelled = true;
        };
    }, []);


    async function handleSuspendUser(data: SuspendUserData) {
        if (!userToSuspend || suspending) return;

        try {
            setSuspending(true);
            setUsersError("");

            await suspendAdminUser(userToSuspend.id, data);

            const response = await getAdminUsers(page, 10);

            setUsers(response.data);
            setTotalUsers(response.total);
            setTotalPages(response.totalPages);

            setUserToSuspend(null);
        } catch (error) {
            console.error("Error suspending user:", error);
            throw error;
        } finally {
            setSuspending(false);
        }
    }






    return (
        <section className="mx-auto w-full max-w-4xl px-6">
            {/* Cabeçalho */}
            <div className="mb-8 flex items-center gap-3">
                <div className="rounded-xl bg-primary/10 p-3 text-primary">
                    <ShieldCheck size={28} />
                </div>

                <div>
                    <h1 className="text-3xl font-bold text-text-primary">
                        Painel administrativo
                    </h1>

                    <p className="mt-1 text-text-secondary">
                        Gerencie os usuários e acompanhe a plataforma.
                    </p>
                </div>
            </div>

            {/* Menu */}
            <div className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-2 [&>*:last-child:nth-child(odd)]:sm:col-span-2">
                <Button
                    type="button"
                    variant={activeTab === "overview" ? "primary" : "outline"}
                    onClick={() => setActiveTab("overview")}
                    className="w-full gap-2"
                >
                    <LayoutDashboard size={18} />
                    Visão geral
                </Button>

                <Button
                    type="button"
                    variant={activeTab === "users" ? "primary" : "outline"}
                    onClick={() => setActiveTab("users")}
                    className="w-full gap-2"
                >
                    <Users size={18} />
                    Gerenciar usuários
                </Button>

                <Button
                    type="button"
                    variant={activeTab === "campaigns" ? "primary" : "outline"}
                    onClick={() => setActiveTab("campaigns")}
                    className="w-full gap-2"
                >
                    <UserPlus size={18} />
                    Gerenciar Campanhas
                </Button>
            </div>

            {metricsError && (
                <p role="alert" className="mb-4 text-sm text-danger">
                    {metricsError}
                </p>
            )}

            {/* Visão geral */}
            {activeTab === "overview" && (
                <div className="rounded-2xl bg-white p-6 shadow-md sm:p-8">
                    <h2 className="mb-6 text-xl font-semibold text-text-primary">
                        Visão geral da plataforma
                    </h2>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {cards.map((card) => {
                            const Icon = card.icon;

                            return (
                                <div
                                    key={card.title}
                                    className="rounded-xl border border-gray-200 p-5"
                                >
                                    <div className="mb-3 flex items-center justify-between">
                                        <p className="text-sm text-text-secondary">
                                            {card.title}
                                        </p>

                                        <Icon size={22} className="text-primary" />
                                    </div>

                                    <p className="text-3xl font-bold text-text-primary">
                                        {metricsLoading ? "..." : card.value ?? "—"}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Gerenciar usuários */}
            {activeTab === "users" && (
                <>
                    <ManagePlatformUsers
                        users={users}
                        total={totalUsers}
                        loading={usersLoading}
                        error={usersError}
                        onSuspend={(userId) => {
                            const selectedUser = users.find(
                                (user) => user.id === userId
                            );

                            if (selectedUser) {
                                setUserToSuspend(selectedUser);
                            }
                        }}
                        onCreate={() => setCreateUserModalOpen(true)}
                    />

                    {!usersLoading && !usersError && (
                        <Pagination
                            currentPage={page}
                            totalPages={totalPages}
                            onPageChange={setPage}
                            ariaLabel="Paginação de usuários"
                        />
                    )}
                </>
            )}

            {activeTab === "campaigns" && (
                <ManagePlatformCampaigns />
            )}

            {createUserModalOpen && (
                <CreatePlatformUser
                    onSuccess={async () => {
                        setCreateUserModalOpen(false);

                        const response = await getAdminUsers(page, 10);

                        setUsers(response.data);
                        setTotalUsers(response.total);
                        setTotalPages(response.totalPages);
                    }}
                    onCancel={() => setCreateUserModalOpen(false)}
                />
            )}



            {userToSuspend && (
                <SuspendUserModal
                    username={userToSuspend.username}
                    loading={suspending}
                    onClose={() => setUserToSuspend(null)}
                    onConfirm={handleSuspendUser}
                />
            )}
        </section>
    );
}
