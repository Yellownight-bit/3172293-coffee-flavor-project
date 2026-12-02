import { ORDER_STATUS_DOT } from "../constants/orderStatus";

export default function OrderStatusBadge({ status }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span
        aria-hidden="true"
        className={`size-2.5 rounded-full ${ORDER_STATUS_DOT[status] || "bg-border-strong"}`}
      />
      {status || "Sin estado"}
    </span>
  );
}
