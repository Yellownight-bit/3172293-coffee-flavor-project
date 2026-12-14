// Dibujo de una mesa con sus sillas (plano de mesas)
// Lo usan el selector de mesa de la orden y la ventana para administrar mesas.

import { STAGE, TABLE_STATE_STYLES, getLayout } from "../constants/tableLayout";

export default function TableGraphic({ variant, state, number }) {
    const styles = TABLE_STATE_STYLES[state];
    const { body, chairs } = getLayout(variant);

    const bodyRadius = variant.shape === "round" ? "rounded-full" : "rounded-lg";

    return (
        <div
            className="relative mx-auto shrink-0"
            style={{ width: STAGE.w, height: STAGE.h }}
            aria-hidden="true"
        >
            {chairs.map((chair) => (
                <span
                    key={chair.key}
                    className={`absolute rounded border ${styles.chair}`}
                    style={{
                        left: chair.left,
                        top: chair.top,
                        width: chair.width,
                        height: chair.height,
                    }}
                />
            ))}

            <div
                className={`absolute flex items-center justify-center border-2 text-medium font-heading ${bodyRadius} ${styles.body}`}
                style={{
                    left: body.left,
                    top: body.top,
                    width: body.width,
                    height: body.height,
                }}
            >
                {number}
            </div>
        </div>
    );
}
