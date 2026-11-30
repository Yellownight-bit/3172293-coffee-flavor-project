// Página VerifyCode (módulo Contraseña)
// Paso 2 de 3: el usuario escribe el código de 6 dígitos que recibió.
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, KeyRound } from "lucide-react";
import { Input, Button } from "@/shared";
import { verifyResetCode } from "@/features/auth/services/authService.js";
import PasswordLayout from "../components/PasswordLayout";

const VerifyCode = () => {
    const navigate = useNavigate();

    // Correo guardado en el paso 1 (se lee una sola vez)
    const [email] = useState(() => sessionStorage.getItem("recoveryEmail") || "");

    const [code, setCode] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!/^\d{6}$/.test(code)) {
            setError("Ingresa un código válido de seis dígitos");
            return;
        }

        if (!email) {
            setError("No encontramos una solicitud de recuperación");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const data = await verifyResetCode(email, code);

            sessionStorage.setItem("resetToken", data.resetToken);

            navigate("/reset-password");
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <PasswordLayout
            title="Verificar código"
            description={
                email
                    ? `Ingresa el código de 6 dígitos que enviamos a ${email}.`
                    : "Ingresa el código de 6 dígitos que enviamos a tu correo."
            }
            backLink={{ to: "/recover-password", label: "Solicitar otro código" }}
        >
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <Input
                    label="Código de verificación"
                    name="code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={code}
                    onChange={handleChange}
                    placeholder="123456"
                    maxLength={6}
                    leadingIcon={KeyRound}
                    disabled={loading}
                    error={error}
                />

                <Button type="submit" size="lg" disabled={loading} className="w-full">
                    {loading ? "Verificando..." : "Verificar"}
                    <ArrowRight aria-hidden="true" className="size-5" />
                </Button>
            </form>
        </PasswordLayout>
    );
};

export default VerifyCode;