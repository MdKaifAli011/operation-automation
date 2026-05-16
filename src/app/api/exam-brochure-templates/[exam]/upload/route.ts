import { randomUUID } from "crypto";
import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import {
  BROCHURE_UPLOAD_MAX_BYTES,
  validateBrochureUploadFile,
} from "@/lib/brochureFileUpload";
import {
  brochureItemsFromDoc,
  escapeRegexLiteral,
  isValidBrochureKey,
  normalizeBrochureCourseId,
  resolveExamForBrochureUpload,
} from "@/lib/examBrochureTemplates";
import { ensureExamBrochureTemplateIndexes } from "@/lib/examBrochureTemplateIndexes";
import { getActiveTargetExamValues } from "@/lib/serverTargetExams";
import connectDB from "@/lib/mongodb";
import ExamBrochureTemplateModel from "@/models/ExamBrochureTemplate";

export const runtime = "nodejs";
export const maxDuration = 120;

/** Resolve disk path for a stored URL under this exam (legacy flat or key/subfolder). */
function uploadsPathForUrl(publicUrl: string, exam: string): string | null {
  const prefix = `/uploads/exam-brochures/${exam}/`;
  if (!publicUrl.startsWith(prefix)) return null;
  const rest = publicUrl.slice(prefix.length);
  if (!rest || rest.includes("..")) return null;
  const parts = rest.split("/").filter(Boolean);
  if (parts.length === 1) {
    const f = parts[0]!;
    if (f.includes("\\")) return null;
    return path.join(
      process.cwd(),
      "public",
      "uploads",
      "exam-brochures",
      exam,
      f,
    );
  }
  if (parts.length === 2) {
    const [keySeg, fname] = parts;
    if (
      !keySeg ||
      !fname ||
      !/^[a-zA-Z0-9_-]+$/.test(keySeg) ||
      fname.includes("..") ||
      fname.includes("/") ||
      fname.includes("\\")
    ) {
      return null;
    }
    return path.join(
      process.cwd(),
      "public",
      "uploads",
      "exam-brochures",
      exam,
      keySeg,
      fname,
    );
  }
  return null;
}

async function removeStoredFile(publicUrl: string, exam: string) {
  const full = uploadsPathForUrl(publicUrl, exam);
  if (!full) return;
  try {
    await unlink(full);
  } catch {
    /* gone */
  }
}

async function resolveExamFromRequest(
  rawExam: string,
  allowedList: readonly string[],
): Promise<string | null> {
  const decoded = decodeURIComponent(rawExam || "").trim();
  if (!decoded) return null;

  const canonical = resolveExamForBrochureUpload(decoded, allowedList, null);
  if (canonical) return canonical;

  await connectDB();
  const hit = await ExamBrochureTemplateModel.findOne({
    exam: new RegExp(`^${escapeRegexLiteral(decoded)}$`, "i"),
  })
    .lean()
    .exec();
  const stored =
    hit && typeof hit.exam === "string" ? hit.exam.trim() : null;
  return resolveExamForBrochureUpload(decoded, allowedList, stored);
}

type Ctx = { params: Promise<{ exam: string }> };

export async function POST(req: Request, context: Ctx) {
  try {
    const { exam: rawExam } = await context.params;
    const allowedList = await getActiveTargetExamValues();
    const exam = await resolveExamFromRequest(rawExam, allowedList);
    if (!exam) {
      return NextResponse.json(
        { error: "Invalid or unknown exam for brochure upload." },
        { status: 400 },
      );
    }

    const formData = await req.formData();
    const brochureKeyRaw = formData.get("brochureKey");
    const brochureKey =
      typeof brochureKeyRaw === "string" ? brochureKeyRaw.trim() : "";
    if (!brochureKey || !isValidBrochureKey(brochureKey)) {
      return NextResponse.json(
        { error: "Missing or invalid brochureKey" },
        { status: 400 },
      );
    }

    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "Missing file" }, { status: 400 });
    }
    if (file.size > BROCHURE_UPLOAD_MAX_BYTES) {
      return NextResponse.json(
        {
          error: `File too large (max ${Math.round(BROCHURE_UPLOAD_MAX_BYTES / (1024 * 1024))} MB)`,
        },
        { status: 400 },
      );
    }

    const buf = Buffer.from(await file.arrayBuffer());
    const validated = validateBrochureUploadFile(
      file.name || "",
      file.type || "",
      buf,
    );
    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 400 });
    }
    const ext = validated.value.ext;

    const url = new URL(req.url);
    const courseId = normalizeBrochureCourseId(
      url.searchParams.get("courseId"),
    );

    await connectDB();
    await ensureExamBrochureTemplateIndexes(ExamBrochureTemplateModel);
    const examRe = new RegExp(`^${escapeRegexLiteral(exam)}$`, "i");
    const existing = await ExamBrochureTemplateModel.findOne(
      courseId
        ? { exam: examRe, courseId }
        : {
            exam: examRe,
            $or: [{ courseId: "" }, { courseId: { $exists: false } }],
          },
    ).lean();
    const brochures = brochureItemsFromDoc(existing);
    const idx = brochures.findIndex((b) => b.key === brochureKey);
    const prevUrl =
      idx >= 0 ? brochures[idx]!.storedFileUrl?.trim() || null : null;
    if (typeof prevUrl === "string" && prevUrl) {
      await removeStoredFile(prevUrl, exam);
    }

    const safeName = `${randomUUID()}${ext}`;
    const dir = path.join(
      process.cwd(),
      "public",
      "uploads",
      "exam-brochures",
      exam,
      brochureKey,
    );
    await mkdir(dir, { recursive: true });
    const fullPath = path.join(dir, safeName);
    await writeFile(fullPath, buf);

    const storedFileUrl = `/uploads/exam-brochures/${exam}/${brochureKey}/${safeName}`;
    const storedFileName = (file.name && file.name.trim()) || safeName;

    let next = [...brochures];
    if (idx >= 0) {
      next[idx] = {
        ...next[idx]!,
        storedFileUrl,
        storedFileName,
      };
    } else {
      next.push({
        key: brochureKey,
        title: "",
        summary: "",
        linkUrl: "",
        linkLabel: "",
        storedFileUrl,
        storedFileName,
        sortOrder: next.length,
      });
    }
    next.sort((a, b) => a.sortOrder - b.sortOrder || a.key.localeCompare(b.key));

    const filter = existing?._id
      ? { _id: existing._id }
      : courseId
        ? { exam, courseId }
        : {
            exam: examRe,
            $or: [{ courseId: "" }, { courseId: { $exists: false } }],
          };
    await ExamBrochureTemplateModel.findOneAndUpdate(
      filter,
      {
        $set: { exam, courseId, brochures: next },
        $unset: {
          title: "",
          summary: "",
          linkUrl: "",
          linkLabel: "",
          storedFileUrl: "",
          storedFileName: "",
        },
      },
      { upsert: true, returnDocument: "after" },
    );

    return NextResponse.json({
      storedFileUrl,
      storedFileName,
      exam,
      courseId,
      brochureKey,
    });
  } catch (e) {
    console.error("Brochure upload error:", e);
    const message =
      e instanceof Error && e.message
        ? e.message
        : "Upload failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: Request, context: Ctx) {
  try {
    const { exam: rawExam } = await context.params;
    const allowedList = await getActiveTargetExamValues();
    const exam = await resolveExamFromRequest(rawExam, allowedList);
    if (!exam) {
      return NextResponse.json({ error: "Invalid exam" }, { status: 400 });
    }

    const url = new URL(req.url);
    const brochureKey = (url.searchParams.get("brochureKey") ?? "").trim();
    if (!brochureKey || !isValidBrochureKey(brochureKey)) {
      return NextResponse.json(
        { error: "Query brochureKey is required" },
        { status: 400 },
      );
    }

    const courseId = normalizeBrochureCourseId(
      url.searchParams.get("courseId"),
    );

    await connectDB();
    await ensureExamBrochureTemplateIndexes(ExamBrochureTemplateModel);
    const examRe = new RegExp(`^${escapeRegexLiteral(exam)}$`, "i");
    const existing = await ExamBrochureTemplateModel.findOne(
      courseId
        ? { exam: examRe, courseId }
        : {
            exam: examRe,
            $or: [{ courseId: "" }, { courseId: { $exists: false } }],
          },
    ).lean();
    const brochures = brochureItemsFromDoc(existing);
    const idx = brochures.findIndex((b) => b.key === brochureKey);
    if (idx < 0) {
      return NextResponse.json({ ok: true });
    }
    const urlRm = brochures[idx]!.storedFileUrl?.trim() || null;
    if (typeof urlRm === "string" && urlRm) {
      await removeStoredFile(urlRm, exam);
    }
    const next = brochures.map((b, i) =>
      i === idx
        ? { ...b, storedFileUrl: null, storedFileName: null }
        : { ...b },
    );

    const filter = existing?._id
      ? { _id: existing._id }
      : courseId
        ? { exam, courseId }
        : {
            exam: examRe,
            $or: [{ courseId: "" }, { courseId: { $exists: false } }],
          };
    await ExamBrochureTemplateModel.findOneAndUpdate(
      filter,
      {
        $set: { exam, courseId, brochures: next },
        $unset: {
          title: "",
          summary: "",
          linkUrl: "",
          linkLabel: "",
          storedFileUrl: "",
          storedFileName: "",
        },
      },
      { upsert: true },
    );

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not remove file" }, { status: 500 });
  }
}
