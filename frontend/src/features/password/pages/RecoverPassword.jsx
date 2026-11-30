// Página RecoverPassword (módulo Contraseña)
// Paso 1 de 3: el usuario escribe su correo y recibe un código.
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Mail } from "lucide-react";
import { Input, Button } from "@/shared";
import { recoverPassword } from "@/features/auth/services/authService.js";
import PasswordLayout from "../components/PasswordLayout";

const RecoverPassword = () => {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setEmail(e.target.value);
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const cleanEmail = email.trim();

        if (!cleanEmail) {
            setError("Ingresa tu correo electrónico");
            return;
        }

        try {
            setLoading(true);
            setError("");

            await recoverPassword(cleanEmail);

            sessionStorage.setItem("recoveryEmail", cleanEmail);

            navigate("/verify-code");
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <PasswordLayout
            title="Recuperar contraseña"
            description="Ingresa tu correo registrado para recibir el código de recuperación."
            backLink={{ to: "/auth", label: "Volver al inicio de sesión" }}
        >
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <Input
                    label="Correo electrónico"
                    name="email"
                    type="email"
                    value={email}
                    onChange={handleChange}
                    placeholder="Ingresa tu correo"
                    leadingIcon={Mail}
                    autoComplete="email"
                    disabled={loading}
                    error={error}
                />

                <Button type="submit" size="lg" disabled={loading} className="w-full">
                    {loading ? "Enviando código..." : "Enviar código"}
                    <ArrowRight aria-hidden="true" className="size-5" />
                </Button>
            </form>
        </PasswordLayout>
    );
};

export default RecoverPassword;