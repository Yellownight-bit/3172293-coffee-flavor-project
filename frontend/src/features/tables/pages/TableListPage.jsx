import { useEffect, useState } from "react";
import { Armchair } from "lucide-react";
import { Button, DataTable, FormPage, PageMessage } from "@/shared";
import usePermissions from "@/features/access/hooks/usePermissions";
import {
  showSuccessAlert,
  showUserErrorAlert,
} from "@/shared/services/alertService";
import TableFormModal from "../components/TableFormModal";
import { tableColumns } from "../table/TableColumns";
import { getAllTables, updateTableStatus } from "../services/tableServices";

const PERMISSIONS = ["create_table", "update_table", "disable_table"];

const byNumber = (a, b) => a.table_number - b.table_number;

export default function TableListPage() {
  const [tables, setTables] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [modal, setModal] = useState({ open: false, table: null });

  const { permissions, loaded } = usePermissions(PERMISSIONS);

  useEffect(() => {
    getAllTables()
      .then(setTables)
      .catch((error) => setLoadError(error.message));
  }, []);

  const handleStatusChange = async (id, value) => {
    try {
      const { table } = await updateTableStatus(id, value);

      setTables((current) =>
        current.map((item) => (item.id === id ? table : item))
      );
    } catch (error) {
      showUserErrorAlert({ title: "No se pudo cambiar el estado", text: error.message });
    }
  };

  const handleSaved = (saved) => {
    const isNew = !tables.some((item) => item.id === saved.id);

    setTables((current) =>
      (isNew
        ? [...current, saved]
        : current.map((item) => (item.id === saved.id ? saved : item))
      ).sort(byNumber)
    );

    setModal({ open: false, table: null });
    showSuccessAlert({
      title: isNew ? "Mesa creada" : "Mesa actualizada",
      text: `La mesa ${saved.table_number} quedó guardada.`,
    });
  };

  const columns = tableColumns({
    onStatusChange: handleStatusChange,
    onEdit: (table) => setModal({ open: true, table }),
    canDisable: loaded && permissions.disable_table,
    canEdit: loaded && permissions.update_table,
  });

  const canCreate = loaded && permissions.create_table;

  return (
    <>
      <FormPage
        title="Mesas"
        description="Configura las mesas del restaurante y cuántos puestos tiene cada una."
        icon={Armchair}
        actions={
          <span
            className={canCreate ? "inline-flex" : "inline-flex cursor-not-allowed"}
            title={canCreate ? "" : "No tienes permiso para crear mesas"}
          >
            <Button
              variant="primary"
              className="w-full sm:w-auto"
              disabled={!canCreate}
              onClick={() => setModal({ open: true, table: null })}
            >
              Crear mesa
            </Button>
          </span>
        }
      >
        {loadError ? (
          <PageMessage
            icon={Armchair}
            title="No pudimos cargar las mesas"
            description={loadError}
          />
        ) : (
          <DataTable data={tables} columns={columns} />
        )}
      </FormPage>

      {modal.open && (
        <TableFormModal
          isOpen
          table={modal.table}
          onClose={() => setModal({ open: false, table: null })}
          onSaved={handleSaved}
        />
      )}
    </>
  );
}
