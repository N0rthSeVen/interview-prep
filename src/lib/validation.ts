import { QuestionType } from "@/generated/prisma/client";

const MAX_LENGTH = 120;
const MAX_PROMPT_LENGTH = 500;

export type RoleInput = { company: string; title: string };

export type FieldErrors = { company?: string; title?: string };

export type RoleValidationResult =
  | { ok: true; data: RoleInput }
  | { ok: false; fieldErrors: FieldErrors };

export function validateRoleInput(body: unknown): RoleValidationResult {
  const fieldErrors: FieldErrors = {};
  const { company, title } = (body ?? {}) as Record<string, unknown>;

  const trimmedCompany = typeof company === "string" ? company.trim() : "";
  const trimmedTitle = typeof title === "string" ? title.trim() : "";

  if (!trimmedCompany) {
    fieldErrors.company = "Company is required";
  } else if (trimmedCompany.length > MAX_LENGTH) {
    fieldErrors.company = `Company must be at most ${MAX_LENGTH} characters`;
  }

  if (!trimmedTitle) {
    fieldErrors.title = "Title is required";
  } else if (trimmedTitle.length > MAX_LENGTH) {
    fieldErrors.title = `Title must be at most ${MAX_LENGTH} characters`;
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }
  return { ok: true, data: { company: trimmedCompany, title: trimmedTitle } };
}

export type QuestionInput = { text: string; type: QuestionType };

export type QuestionFieldErrors = { text?: string; type?: string };

export type QuestionValidationResult =
  | { ok: true; data: QuestionInput }
  | { ok: false; fieldErrors: QuestionFieldErrors };

export function validateQuestionInput(body: unknown): QuestionValidationResult {
  const fieldErrors: QuestionFieldErrors = {};
  const { text, type } = (body ?? {}) as Record<string, unknown>;

  const trimmedText = typeof text === "string" ? text.trim() : "";

  if (!trimmedText) {
    fieldErrors.text = "Question text is required";
  } else if (trimmedText.length > MAX_PROMPT_LENGTH) {
    fieldErrors.text = `Question text must be at most ${MAX_PROMPT_LENGTH} characters`;
  }

  if (
    typeof type !== "string" ||
    !(type in QuestionType)
  ) {
    fieldErrors.type = "Type must be BEHAVIORAL or TECHNICAL";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }
  return {
    ok: true,
    data: { text: trimmedText, type: type as QuestionType },
  };
}

const MAX_NOTES_LENGTH = 5000;

export type AttemptInput = { score: number; notes: string };

export type AttemptFieldErrors = { score?: string; notes?: string };

export type AttemptValidationResult =
  | { ok: true; data: AttemptInput }
  | { ok: false; fieldErrors: AttemptFieldErrors };

export function validateAttemptInput(body: unknown): AttemptValidationResult {
  const fieldErrors: AttemptFieldErrors = {};
  const { score, notes } = (body ?? {}) as Record<string, unknown>;

  if (
    typeof score !== "number" ||
    !Number.isInteger(score) ||
    score < 1 ||
    score > 5
  ) {
    fieldErrors.score = "Score must be an integer between 1 and 5";
  }

  let trimmedNotes = "";
  if (notes === undefined || notes === null) {
    trimmedNotes = "";
  } else if (typeof notes !== "string") {
    fieldErrors.notes = "Notes must be a string";
  } else if (notes.trim().length > MAX_NOTES_LENGTH) {
    fieldErrors.notes = `Notes must be at most ${MAX_NOTES_LENGTH} characters`;
  } else {
    trimmedNotes = notes.trim();
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }
  return { ok: true, data: { score: score as number, notes: trimmedNotes } };
}
