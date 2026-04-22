import type { MembershipApplication } from "@shared/schema";
import { formatDateForDisplay } from "./date-utils";

export interface CSVExportOptions {
  includePersonalInfo?: boolean;
  includeTestimony?: boolean;
  includeMembershipInfo?: boolean;
  includeContactInfo?: boolean;
  approvedOnly?: boolean;
}

const defaultOptions: CSVExportOptions = {
  includePersonalInfo: true,
  includeTestimony: false,
  includeMembershipInfo: true,
  includeContactInfo: true,
  approvedOnly: false,
};

export function exportMembershipCSV(
  applications: MembershipApplication[], 
  options: CSVExportOptions = defaultOptions
) {
  const opts = { ...defaultOptions, ...options };
  
  // Filter data if needed
  const dataToExport = opts.approvedOnly 
    ? applications.filter(app => app.status === "approved")
    : applications;

  if (dataToExport.length === 0) {
    throw new Error("No data to export");
  }

  // Define CSV headers based on options
  const headers: string[] = [
    "ID",
    "Nombre Completo",
    "Estado",
    "Fecha de Envío",
  ];

  if (opts.includePersonalInfo) {
    headers.push(
      "Fecha de Nacimiento",
      "Edad",
      "Género",
      "Estado Civil",
      "Nacionalidad",
      "Dirección"
    );
  }

  if (opts.includeContactInfo) {
    headers.push(
      "Email",
      "Teléfono",
      "Móvil",
      "Contacto de Emergencia"
    );
  }

  if (opts.includeMembershipInfo) {
    headers.push(
      "Fecha de Bautismo",
      "Lugar de Bautismo",
      "Fecha de Membresía",
      "Estado de Membresía",
      "Ministerio",
      "Tiempo Asistiendo"
    );
  }

  if (opts.includeTestimony) {
    headers.push(
      "Vida Antes de Cristo",
      "Cómo Obró Dios",
      "Vida Después de Cristo",
      "Qué es el Evangelio"
    );
  }

  // Additional fields
  headers.push(
    "Acepta Estatutos",
    "Leyó Declaración",
    "Acepta Declaración",
    "Tiene Desacuerdos",
    "Acepta Pacto",
    "Habilidades",
    "Disponibilidad",
    "Notas"
  );

  // Generate CSV rows
  const rows = dataToExport.map(app => {
    const row: string[] = [
      app.id?.toString() || "",
      app.fullName || "",
      getStatusLabel(app.status),
      app.submittedAt ? formatDateForDisplay(new Date(app.submittedAt).toISOString().split('T')[0]) : "",
    ];

    if (opts.includePersonalInfo) {
      const age = app.dateOfBirth ? calculateAge(app.dateOfBirth) : "";
      row.push(
        formatDateForDisplay(app.dateOfBirth),
        age.toString(),
        app.gender || "",
        app.maritalStatus || "",
        app.nationality || "",
        app.address || ""
      );
    }

    if (opts.includeContactInfo) {
      row.push(
        app.email || "",
        app.phone || "",
        app.mobile || "",
        app.emergencyContact || ""
      );
    }

    if (opts.includeMembershipInfo) {
      row.push(
        formatDateForDisplay(app.baptismDate),
        app.baptismPlace || "",
        formatDateForDisplay(app.membershipDate),
        getMembershipStatusLabel(app.membershipStatus),
        app.ministry || "",
        app.attendanceLength || ""
      );
    }

    if (opts.includeTestimony) {
      row.push(
        cleanTextForCSV(app.lifeBeforeSalvation),
        cleanTextForCSV(app.howGodWorked),
        cleanTextForCSV(app.lifeAfterSalvation),
        cleanTextForCSV(app.whatIsGospel)
      );
    }

    // Additional fields
    row.push(
      app.agreeToStatutes || "",
      app.readStatement || "",
      app.agreeWithStatement || "",
      app.hasDisagreements || "",
      app.covenantAgreement ? "Sí" : "No",
      cleanTextForCSV(app.skills),
      cleanTextForCSV(app.availability),
      cleanTextForCSV(app.notes)
    );

    return row;
  });

  // Convert to CSV format
  const csvContent = [headers, ...rows]
    .map(row => row.map(field => `"${field.replace(/"/g, '""')}"`).join(","))
    .join("\n");

  // Add UTF-8 BOM for proper Excel encoding
  const BOM = "\uFEFF";
  
  return BOM + csvContent;
}

function getStatusLabel(status: string | null): string {
  switch (status) {
    case "approved": return "Aprobado";
    case "rejected": return "Rechazado";
    case "pending": return "Pendiente";
    default: return "Pendiente";
  }
}

function getMembershipStatusLabel(status: string | null): string {
  switch (status) {
    case "active": return "Activo";
    case "inactive": return "Inactivo";
    case "undefined": return "Indefinido";
    default: return "";
  }
}

function calculateAge(birthDate: string): number {
  const [year, month, day] = birthDate.split('-').map(Number);
  const birth = new Date(year, month - 1, day);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  
  return age;
}

function cleanTextForCSV(text: string | null | undefined): string {
  if (!text) return "";
  
  // Remove line breaks and normalize whitespace
  return text
    .replace(/\r\n/g, " ")
    .replace(/\n/g, " ")
    .replace(/\r/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function downloadCSV(csvContent: string, filename: string = "membresía-iglesia") {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `${filename}-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}