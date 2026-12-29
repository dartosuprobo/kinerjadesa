import type { ManagedUser } from "./data";

export const userImportCsvHeaders = [
  "full_name",
  "email",
  "role",
  "scope_subdistrict",
  "scope_village",
  "scope_hamlet",
  "bpd_member_name",
  "bpd_member_village",
  "aparatur_member_name",
  "aparatur_member_village",
] as const;

type UserImportCsvField = (typeof userImportCsvHeaders)[number];

export type UserImportCsvRow = Record<UserImportCsvField, string> & {
  rowNumber: number;
};

const userExportCsvHeaders = [...userImportCsvHeaders, "is_active"];

function parseCsvRows(input: string): string[][] {
  const text = input.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  let afterQuote = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];

    if (inQuotes) {
      if (character === '"') {
        if (text[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          inQuotes = false;
          afterQuote = true;
        }
      } else {
        field += character;
      }
      continue;
    }

    if (afterQuote && character !== "," && character !== "\r" && character !== "\n") {
      if (character.trim() === "") continue;
      throw new Error("Format CSV tidak valid: ada karakter setelah tanda kutip.");
    }

    if (character === '"') {
      if (field !== "") throw new Error("Format CSV tidak valid: tanda kutip tidak berpasangan.");
      inQuotes = true;
    } else if (character === ",") {
      row.push(field);
      field = "";
      afterQuote = false;
    } else if (character === "\r" || character === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      afterQuote = false;
      if (character === "\r" && text[index + 1] === "\n") index += 1;
    } else {
      field += character;
    }
  }

  if (inQuotes) throw new Error("Format CSV tidak valid: tanda kutip belum ditutup.");
  if (field !== "" || row.length > 0 || afterQuote) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

export function parseUserImportCsv(input: string): UserImportCsvRow[] {
  const [headerRow, ...dataRows] = parseCsvRows(input);
  if (!headerRow) throw new Error("File CSV kosong.");

  const headers = headerRow.map((header) => header.trim().toLowerCase());
  if (new Set(headers).size !== headers.length) {
    throw new Error("File CSV memiliki nama kolom yang berulang.");
  }
  const indexes = new Map(headers.map((header, index) => [header, index]));
  const missingHeaders = userImportCsvHeaders
    .slice(0, 3)
    .filter((header) => !indexes.has(header));
  if (missingHeaders.length > 0) {
    throw new Error(`Kolom wajib tidak ditemukan: ${missingHeaders.join(", ")}.`);
  }

  return dataRows.flatMap((values, index) => {
    if (values.every((value) => value.trim() === "")) return [];
    if (values.length > headers.length) {
      throw new Error(`Baris ${index + 2} memiliki kolom berlebih.`);
    }

    const getValue = (header: UserImportCsvField) => {
      const columnIndex = indexes.get(header);
      return columnIndex === undefined ? "" : (values[columnIndex] ?? "").trim();
    };
    return [{
      rowNumber: index + 2,
      full_name: getValue("full_name"),
      email: getValue("email"),
      role: getValue("role"),
      scope_subdistrict: getValue("scope_subdistrict"),
      scope_village: getValue("scope_village"),
      scope_hamlet: getValue("scope_hamlet"),
      bpd_member_name: getValue("bpd_member_name"),
      bpd_member_village: getValue("bpd_member_village"),
      aparatur_member_name: getValue("aparatur_member_name"),
      aparatur_member_village: getValue("aparatur_member_village"),
    }];
  });
}

function escapeCsvValue(value: string) {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

function serializeCsv(headers: readonly string[], rows: string[][]) {
  return [headers, ...rows]
    .map((row) => row.map((value) => escapeCsvValue(value)).join(","))
    .join("\r\n");
}

export function createUserImportCsvTemplate() {
  return serializeCsv(userImportCsvHeaders, []);
}

export function createUsersCsv(users: ManagedUser[]) {
  return serializeCsv(
    userExportCsvHeaders,
    users.map((user) => [
      user.display_name,
      user.email,
      user.role ?? "",
      user.scope_subdistrict ?? "",
      user.scope_village ?? "",
      user.scope_hamlet ?? "",
      user.bpd_member_name ?? "",
      user.bpd_member_village ?? "",
      user.aparatur_member_name ?? "",
      user.aparatur_member_village ?? "",
      user.is_active ? "true" : "false",
    ]),
  );
}
