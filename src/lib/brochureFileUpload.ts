import path from "path";

export const BROCHURE_UPLOAD_MAX_BYTES = 50 * 1024 * 1024;

const SAFE_EXT = new Set([
  ".pdf",
  ".jpg",
  ".jpeg",
  ".png",
  ".gif",
  ".webp",
  ".doc",
  ".docx",
  ".ppt",
  ".pptx",
  ".xls",
  ".xlsx",
  ".txt",
  ".csv",
]);

function normalizeExt(ext: string): string {
  const e = ext.toLowerCase();
  if (e === ".jpeg") return ".jpg";
  return e;
}

function extFromFileName(fileName: string): string {
  const base = (fileName || "").trim();
  if (!base) return "";
  const lower = base.toLowerCase();
  for (const ext of SAFE_EXT) {
    if (lower.endsWith(ext)) return ext;
  }
  return normalizeExt(path.extname(base));
}

function looksLikePdf(buf: Buffer): boolean {
  return buf.length >= 5 && buf.subarray(0, 5).toString("ascii") === "%PDF-";
}

function extFromMime(mime: string): string | null {
  const m = mime.toLowerCase().trim();
  if (!m) return null;
  if (
    m === "application/pdf" ||
    m === "application/x-pdf" ||
    m === "application/acrobat" ||
    m.includes("pdf")
  ) {
    return ".pdf";
  }
  if (m === "image/jpeg") return ".jpg";
  if (m === "image/png") return ".png";
  if (m === "image/webp") return ".webp";
  if (m === "image/gif") return ".gif";
  if (m === "application/msword") return ".doc";
  if (m.includes("wordprocessingml")) return ".docx";
  if (m.includes("spreadsheetml")) return ".xlsx";
  if (m === "application/vnd.ms-excel") return ".xls";
  if (m.includes("presentationml")) return ".pptx";
  if (m === "application/vnd.ms-powerpoint") return ".ppt";
  if (m === "text/csv") return ".csv";
  if (m === "text/plain") return ".txt";
  if (m === "application/octet-stream" || m === "binary/octet-stream") {
    return null;
  }
  return null;
}

export type BrochureUploadValidation = {
  ext: string;
};

/**
 * Accept PDFs even when the browser sends an empty or wrong MIME type (common on Windows).
 */
export function validateBrochureUploadFile(
  fileName: string,
  mime: string,
  buffer: Buffer,
): { ok: true; value: BrochureUploadValidation } | { ok: false; error: string } {
  if (!buffer.length) {
    return { ok: false, error: "File is empty." };
  }

  let ext = extFromFileName(fileName) || extFromMime(mime) || "";
  if (!ext && looksLikePdf(buffer)) {
    ext = ".pdf";
  }

  if (!ext || !SAFE_EXT.has(ext)) {
    return {
      ok: false,
      error:
        "Unsupported file type. Use PDF, images, Word, Excel, PowerPoint, or plain text.",
    };
  }

  return { ok: true, value: { ext } };
}
