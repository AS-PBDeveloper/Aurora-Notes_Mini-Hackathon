import type { Note, NotesState } from "@/features/notes/notesSlice"

const STORAGE_KEY = "aurora-notes-state-v1"

export type PersistedState = {
  notes: NotesState
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string")
}

function isNote(value: unknown): value is Note {
  if (!isRecord(value)) {
    return false
  }

  return (
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.content === "string" &&
    typeof value.createdAt === "string" &&
    typeof value.updatedAt === "string" &&
    isStringArray(value.tags) &&
    typeof value.color === "string" &&
    typeof value.favorite === "boolean" &&
    typeof value.archived === "boolean" &&
    typeof value.pinned === "boolean" &&
    typeof value.wordCount === "number" &&
    typeof value.characterCount === "number"
  )
}

function isDeletedNote(value: unknown): value is NotesState["deletedNotes"][number] {
  return (
    isRecord(value) &&
    isNote(value.note) &&
    typeof value.deletedAt === "string"
  )
}

function isNotesState(value: unknown): value is NotesState {
  if (!isRecord(value)) {
    return false
  }

  return (
    Array.isArray(value.notes) &&
    value.notes.every(isNote) &&
    Array.isArray(value.deletedNotes) &&
    value.deletedNotes.every(isDeletedNote) &&
    isStringArray(value.tags) &&
    (typeof value.selectedNoteId === "string" || value.selectedNoteId === null) &&
    typeof value.searchQuery === "string" &&
    typeof value.filter === "string" &&
    isStringArray(value.selectedTags) &&
    typeof value.sortMode === "string" &&
    (value.theme === "light" || value.theme === "dark") &&
    typeof value.sidebarCollapsed === "boolean"
  )
}

export function loadPersistedState(): PersistedState | undefined {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return undefined
    }

    const parsed = JSON.parse(raw) as unknown
    if (!isRecord(parsed) || !isNotesState(parsed.notes)) {
      localStorage.removeItem(STORAGE_KEY)
      return undefined
    }

    return parsed as PersistedState
  } catch {
    localStorage.removeItem(STORAGE_KEY)
    return undefined
  }
}

export function persistState(state: PersistedState) {
  try {
    const data: PersistedState = {
      notes: state.notes,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // Persistence is best-effort so private browsing or quota issues never break editing.
  }
}
