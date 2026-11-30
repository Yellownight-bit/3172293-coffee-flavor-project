// Página ResetPassword (módulo Contraseña)
// Paso 3 de 3: el usuario crea su nueva contraseña.
// - Cada error se muestra en su campo; los errores del servidor van debajo del formulario.
// - Al terminar se usa la alerta del sistema (antes era alert() del navegador).
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock } from "lucide-react";
import { Input, Button } from "@/shared";
import { showSuccessAlert } from "@/shared/services/alertService";
import { resetPassword } from "@/features/auth/services/authService.js";
import PasswordLayout from "../components/PasswordLayout";

const EMPTY_ERRORS = { password: "", confirmPassword: "", form: "" };

const ResetPassword = () => {
    const navigate = useNavigate();

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState(EMPTY_ERRORS);

    const handlePasswordChange = (e) => {
        setPassword(e.target.value);
        setErrors((prev) => ({ ...prev, password: "", form: "" }));
    };

    const handleConfirmChange = (e) => {
        setConfirmPassword(e.target.value);
        setErrors((prev) => ({ ...prev, confirmPassword: "", form: "" }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!password) {
            setErrors({ ...EMPTY_ERRORS, password: "Ingresa tu nueva contraseña" });
            return;
        }

        if (password.length < 8) {
            setErrors({ ...EMPTY_ERRORS, password: "La contraseña debe tener mínimo 8 caracteres" });
            return;
        }

        if (password !== confirmPassword) {
            setErrors({ ...EMPTY_ERRORS, confirmPassword: "Las contraseñas no coinciden" });
            return;
        }

        const resetToken = sessionStorage.getItem("resetToken");

        if (!resetToken) {
            setErrors({ ...EMPTY_ERRORS, form: "No tienes autorización para restablecer la contraseña" });
            return;
        }

        try {
            setLoading(true);
            setErrors(EMPTY_ERRORS);

            await resetPassword(resetToken, password);

            sessionStorage.removeItem("resetToken");
            sessionStorage.removeItem("recoveryEmail");

            await showSuccessAlert({
                title: "Contraseña restablecida",
                text: "Ya puedes iniciar sesión con tu nueva contraseña.",
            });

            navigate("/auth");
        } catch (error) {
            setErrors({ ...EMPTY_ERRORS, form: error.message });
        } finally {
            setLoading(false);
        }
    };

    return (
        <PasswordLayout
            title="Restablecer contraseña"
            description="Ingresa tu nueva contraseña para recuperar el acceso a tu cuenta."
            backLink={{ to: "/auth", label: "Volver al inicio de sesión" }}
        >
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <Input
                    label="Nueva contraseña"
                    name="password"
                    type="password"
                    value={password}
                    onChange={handlePasswordChange}
                    placeholder="Mínimo 8 caracteres"
                    leadingIcon={Lock}
                    autoComplete="new-password"
                    disabled={loading}
                    error={errors.password}
                />

                <Input
                    label="Confirmar contraseña"
                    name="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={handleConfirmChange}
                    placeholder="Repite la nueva contraseña"
                    leadingIcon={Lock}
                    autoComplete="new-password"
                    disabled={loading}
                    error={errors.confirmPassword}
                />

                {errors.form && (
                    <p role="alert" className="text-medium font-medium text-error">
                        {errors.form}
                    </p>
                )}

                <Button type="submit" size="lg" disabled={loading} className="w-full">
                    {loading ? "Restableciendo..." : "Restablecer contraseña"}
                </Button>
            </form>
        </PasswordLayout>
    );
};

export default ResetPassword;