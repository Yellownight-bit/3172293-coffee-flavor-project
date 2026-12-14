// Medidas, formas y colores del plano de mesas

// Área de dibujo de cada mesa (todas iguales para que alineen en la grilla)
export const STAGE = { w: 104, h: 72 };

// Medidas de las sillas en px
const CHAIR = { length: 14, thickness: 8, gap: 3 };

// Formas de mesa. "chairs" = cantidad de sillas por cada lado.
const TABLE_VARIANTS = [
    { id: "round-4", seats: 4, shape: "round", w: 44, h: 44, chairs: { top: 1, bottom: 1, left: 1, right: 1 } },
    { id: "rect-4", seats: 4, shape: "rect", w: 56, h: 40, chairs: { top: 2, bottom: 2 } },
    { id: "square-4", seats: 4, shape: "square", w: 44, h: 44, chairs: { top: 1, bottom: 1, left: 1, right: 1 } },
    { id: "rect-6", seats: 6, shape: "rect", w: 76, h: 40, chairs: { top: 2, bottom: 2, left: 1, right: 1 } },
    { id: "round-2", seats: 2, shape: "round", w: 40, h: 40, chairs: { top: 1, bottom: 1 } },
    { id: "round-6", seats: 6, shape: "round", w: 48, h: 48, chairs: { top: 2, bottom: 2, left: 1, right: 1 } },
    { id: "rect-8", seats: 8, shape: "rect", w: 76, h: 40, chairs: { top: 3, bottom: 3, left: 1, right: 1 } },
];

// Puestos que se pueden dibujar (los mismos que acepta el backend)
export const TABLE_CAPACITIES = [2, 4, 6, 8];

// Colores de la mesa y del recuadro según su estado
export const TABLE_STATE_STYLES = {
    available: {
        card: "border-border bg-surface hover:border-brand-strong hover:bg-brand-subtle",
        body: "border-success bg-surface text-text-primary",
        chair: "border-success bg-success/30",
        status: "text-success",
        detail: "text-text-secondary",
    },
    selected: {
        card: "border-brand-strong bg-brand-subtle ring-2 ring-brand-strong/20",
        body: "border-brand-strong bg-brand-strong text-on-brand",
        chair: "border-brand-strong bg-brand-strong",
        status: "text-brand-strong",
        detail: "text-brand-strong",
    },
    // Ocupada: fondo error-soft y texto/ícono error (sin opacidades)
    occupied: {
        card: "border-error bg-error-soft cursor-not-allowed",
        body: "border-error bg-error-soft text-error",
        chair: "border-error bg-error",
        status: "text-error",
        detail: "text-error",
    },
    // Deshabilitada: solo se ve al administrar las mesas
    disabled: {
        card: "border-border-soft bg-surface-muted",
        body: "border-border-strong bg-surface-muted text-text-muted",
        chair: "border-border-strong bg-surface-muted",
        status: "text-text-muted",
        detail: "text-text-muted",
    },
};

// Si la mesa trae capacidad (capacity / seats / capacidad) se usa esa;
// si no, la forma se reparte según el número de mesa (siempre la misma por mesa).
export const getVariant = (table, index) => {
    const seats = Number(table.capacity ?? table.seats ?? table.capacidad);
    const matching = seats
        ? TABLE_VARIANTS.filter((variant) => variant.seats === seats)
        : [];
    const pool = matching.length > 0 ? matching : TABLE_VARIANTS;

    const numericValue = Number(table.value);
    const key = Number.isFinite(numericValue) ? numericValue : index;

    return pool[Math.abs(key) % pool.length];
};

// Calcula la posición de la mesa y de sus sillas dentro del área de dibujo
export const getLayout = (variant) => {
    const { w, h, chairs } = variant;
    const { length, thickness, gap } = CHAIR;

    const left = (STAGE.w - w) / 2;
    const top = (STAGE.h - h) / 2;

    const items = [];

    const horizontal = (side, count, y) => {
        for (let i = 1; i <= count; i += 1) {
            const cx = left + (w * i) / (count + 1);
            items.push({
                key: `${side}-${i}`,
                left: cx - length / 2,
                top: y,
                width: length,
                height: thickness,
            });
        }
    };

    const vertical = (side, count, x) => {
        for (let i = 1; i <= count; i += 1) {
            const cy = top + (h * i) / (count + 1);
            items.push({
                key: `${side}-${i}`,
                left: x,
                top: cy - length / 2,
                width: thickness,
                height: length,
            });
        }
    };

    horizontal("top", chairs.top || 0, top - gap - thickness);
    horizontal("bottom", chairs.bottom || 0, top + h + gap);
    vertical("left", chairs.left || 0, left - gap - thickness);
    vertical("right", chairs.right || 0, left + w + gap);

    return { body: { left, top, width: w, height: h }, chairs: items };
};
