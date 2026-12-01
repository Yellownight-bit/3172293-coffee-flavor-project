// Tipos de documento para proveedores.

export const getSupplierDocumentTypes = async () => {
  return [
    { value: "NIT", label: "NIT" },
    { value: "RUT", label: "RUT" },
    { value: "Cámara de Comercio", label: "Cámara de Comercio" },
    { value: "Cédula de ciudadania", label: "Cédula de ciudadanía" },
    { value: "Cédula extranjeta", label: "Cédula de extranjería" },
    { value: "Permiso especial de permanencia", label: "Permiso especial de permanencia" },
  ];
};