
import { useEffect, useState } from "react";
import { ArrowLeft, Pencil, UserRound, UserX } from "lucide-react";
import {
    Button,
    DetailItem,
    FormLayout,
    FormPage,
    PageMessage,
    StatusSwitch,
} from "@/shared";
import { useNavigate, useParams } from "react-router-dom";
import {
    getAllUsers,
    updateStatusSwitch,
} from "../services/userServices.js";
import { checkUserPermission } from "@/features/access/services/permissionService";
import { API_URL } from "@/features/config";

export default function ReadUser() {

    const navigate = useNavigate();
    const { id } = useParams();

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [canDisableUser, setCanDisableUser] = useState(false);
    const [canUpdateUser, setCanUpdateUser] = useState(false);
    const [imageError, setImageError] = useState(false);

    const goToList = () => navigate("/dashboard/userList");

    const getImageUrl = (image) => {
        if (!image) return null;

        if (image.startsWith("http")) return image;

        const serverUrl = API_URL.replace(/\/api\/?$/, "");

        return `${serverUrl}${image.startsWith("/") ? image : `/${image}`}`;
    };

    useEffect(() => {

        const loadUser = async () => {
            try {
                setLoading(true);

                try {
                    const [canDisable, canUpdate] = await Promise.all([
                        checkUserPermission("disable_user"),
                        checkUserPermission("update_user"),
                    ]);

                    setCanDisableUser(canDisable);
                    setCanUpdateUser(canUpdate);

                } catch (error) {
                    console.error("Error al verificar los permisos:", error);
                    setCanDisableUser(false);
                    setCanUpdateUser(false);
                }

                const users = await getAllUsers();

                const userData = users.find(
                    (user) => Number(user.id) === Number(id)
                );

                if (userData) {
                    setUser({
                        id: userData.id,
                        userName: userData.user_name,
                        userImage: userData.user_image,
                        documentType: userData.user_document_types,
                        documentNumber: userData.user_document_number,
                        userType: userData.rol || "Sin rol asignado",
                        userEmail: userData.user_email,
                        userPhone: userData.user_phone,
                        address: userData.user_address,
                        startDate: userData.created_at
                            ? new Date(userData.created_at).toLocaleDateString("es-CO")
                            : "Sin definir",
                        status: userData.is_active,
                    });
                } else {
                    setUser(null);
                }

            } catch (error) {
                console.error("Error al cargar el usuario:", error);
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        loadUser();

    }, [id]);

    const imageUrl = getImageUrl(user?.userImage);

    const handleStatusChange = async (value) => {
        try {
            await updateStatusSwitch(user.id, value);

            setUser((currentUser) => ({
                ...currentUser,
                status: value,
            }));

        } catch (error) {
            console.error("Error al cambiar el estado del usuario:", error);
        }
    };

    if (loading) {
        return <PageMessage loading title="Cargando información del usuario..." />;
    }

    if (!user) {
        return (
            <PageMessage
                icon={UserX}
                title="No encontramos este usuario"
                description={`No existe un usuario con ID ${id}.`}
                actionLabel="Volver a usuarios"
                actionIcon={ArrowLeft}
                onAction={goToList}
            />
        );
    }

    return (
        <FormPage
            title="Perfil de usuario"
            description="Consulta los datos y el estado de la cuenta."
            icon={UserRound}
            onBack={goToList}
            actions={
                <Button
                    variant="primary"
                    onClick={() => navigate(`/UpdateUser/${id}`)}
                    disabled={!canUpdateUser}
                >
                    <Pencil aria-hidden="true" className="size-4" />
                    Editar
                </Button>
            }
        >
            <FormLayout
                media={
                    <div className="flex flex-col items-center gap-4 text-center">
                        <div className="flex aspect-square w-full max-w-60 items-center justify-center overflow-hidden rounded-xl bg-panel-muted">
                            {imageUrl && !imageError ? (
                                <img
                                    src={imageUrl}
                                    alt={`Fotografía de ${user.userName}`}
                                    className="h-full w-full object-cover"
                                    onError={() => setImageError(true)}
                                />
                            ) : (
                                <span
                                    aria-hidden="true"
                                    className="text-display font-heading uppercase text-text-secondary"
                                >
                                    {user.userName?.trim().slice(0, 2)}
                                </span>
                            )}
                        </div>

                        <div>
                            <h2 className="text-subtitle font-heading text-text-primary">
                                {user.userName}
                            </h2>

                            <p className="mt-1 text-medium capitalize text-text-secondary">
                                {user.userType}
                            </p>
                        </div>
                    </div>
                }
                side={
                    <div className="flex min-h-12 items-center justify-between gap-4">
                        <div>
                            <p className="text-medium font-semibold text-text-primary">
                                Estado
                            </p>

                            <p className="text-small text-text-secondary">
                                {user.status ? "Cuenta activa" : "Cuenta desactivada"}
                            </p>
                        </div>

                        <StatusSwitch
                            checked={user.status}
                            onChange={handleStatusChange}
                            disabled={!canDisableUser}
                            label="Estado de la cuenta"
                        />
                    </div>
                }
            >
                <section aria-labelledby="user-data-title">
                    <h2
                        id="user-data-title"
                        className="text-small font-semibold uppercase tracking-wide text-text-secondary"
                    >
                        Datos de la cuenta
                    </h2>

                    <div className="mt-2">
                        <DetailItem label="Tipo de documento" value={user.documentType} />
                        <DetailItem label="Número de documento" value={user.documentNumber} />
                        <DetailItem label="Correo electrónico" value={user.userEmail} />
                        <DetailItem label="Número telefónico" value={user.userPhone} />
                        <DetailItem label="Dirección" value={user.address} />
                        <DetailItem label="Fecha de registro" value={user.startDate} />
                    </div>
                </section>
            </FormLayout>
        </FormPage>
    );
}
