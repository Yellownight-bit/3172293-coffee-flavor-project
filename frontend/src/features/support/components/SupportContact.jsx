// Componente SupportContact
// Botón flotante de soporte con un panel que muestra el correo de contacto.
// - Colores solo con tokens: se ve bien en tema claro y oscuro.
// - Botón flotante extendido M3: 56 px de alto, esquinas de 16 px, ícono + texto.
// - Accesibilidad: el panel es un diálogo no modal con título; Escape lo cierra
//   y devuelve el foco al botón; los estados se anuncian con role.
import { useEffect, useId, useRef, useState } from "react";
import { Headset, Mail, X } from "lucide-react";
import { IconButton } from "@/shared";
import { getSupportEmail } from "../services/supportService";

export default function SupportContact() {
    const titleId = useId();
    const panelId = useId();
    const toggleRef = useRef(null);

    const [isOpen, setIsOpen] = useState(false);
    const [supportEmail, setSupportEmail] = useState("");
    const [loading, setLoading] = useState(true);

    // Consultar el correo de soporte una sola vez
    useEffect(() => {
        getSupportEmail()
            .then(setSupportEmail)
            .catch((error) => {
                console.error("Error consultando soporte:", error);
                setSupportEmail("");
            })
            .finally(() => setLoading(false));
    }, []);

    // Cerrar el panel y devolver el foco al botón flotante
    const closePanel = () => {
        setIsOpen(false);
        toggleRef.current?.focus();
    };

    // Escape cierra el panel
    const handleKeyDown = (e) => {
        if (e.key === "Escape") closePanel();
    };

    return (
        <div className="fixed bottom-6 left-5 z-50 flex flex-col items-start gap-3">
            {isOpen && (
                <section
                    id={panelId}
                    role="dialog"
                    aria-labelledby={titleId}
                    onKeyDown={handleKeyDown}
                    className="w-72 rounded-2xl border border-border-soft bg-panel p-5 text-text-primary shadow-xl"
                >
                    <header className="mb-3 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <Headset aria-hidden="true" className="size-5 text-brand" />

                            <h2 id={titleId} className="text-body font-heading">
                                Soporte del sistema
                            </h2>
                        </div>

                        <IconButton size="sm" ariaLabel="Cerrar soporte" onClick={closePanel}>
                            <X />
                        </IconButton>
                    </header>

                    <p className="mb-3 text-medium text-text-secondary">
                        ¿Necesitas ayuda? Comunícate con nosotros a través
                        del siguiente correo:
                    </p>

                    {loading ? (
                        <p role="status" className="text-medium text-text-muted">
                            Cargando correo...
                        </p>
                    ) : supportEmail ? (
                        <a
                            href={`mailto:${supportEmail}`}
                            className="flex min-h-12 items-center gap-2 break-all rounded-lg text-medium font-semibold text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
                        >
                            <Mail aria-hidden="true" className="size-5 shrink-0" />
                            {supportEmail}
                        </a>
                    ) : (
                        <p role="alert" className="text-medium text-error">
                            El correo de soporte no está disponible.
                        </p>
                    )}
                </section>
            )}

            <button
                ref={toggleRef}
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                aria-expanded={isOpen}
                aria-controls={isOpen ? panelId : undefined}
                className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-brand px-5 text-on-brand shadow-lg transition-colors hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
                {isOpen ? (
                    <X aria-hidden="true" className="size-6" />
                ) : (
                    <Headset aria-hidden="true" className="size-6" />
                )}

                <span className="text-medium font-button">Soporte</span>
            </button>
        </div>
    );
}