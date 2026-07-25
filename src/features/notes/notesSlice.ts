import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit"

export type NoteColor =
  | "neutral"
  | "rose"
  | "amber"
  | "emerald"
  | "sky"
  | "violet"

export type NotesFilter = "all" | "favorites" | "archived" | "pinned"
export type SortMode =
  | "newest"
  | "oldest"
  | "edited"
  | "alphabetical"
  | "pinned"
export type ThemeMode = "light" | "dark"

export type Note = {
  id: string
  title: string
  content: string
  createdAt: string
  updatedAt: string
  tags: string[]
  color: NoteColor
  favorite: boolean
  archived: boolean
  pinned: boolean
  wordCount: number
  characterCount: number
}

export type DeletedNote = {
  note: Note
  deletedAt: string
}

export type NotesState = {
  notes: Note[]
  deletedNotes: DeletedNote[]
  tags: string[]
  selectedNoteId: string | null
  searchQuery: string
  filter: NotesFilter
  selectedTags: string[]
  sortMode: SortMode
  theme: ThemeMode
  sidebarCollapsed: boolean
  lastError: string | null
}

type UpdateNotePayload = {
  id: string
  changes: Partial<Pick<Note, "title" | "content" | "color">>
}

const now = () => new Date().toISOString()

function getStats(content: string) {
  const trimmed = content.trim()

  return {
    wordCount: trimmed ? trimmed.split(/\s+/).length : 0,
    characterCount: content.length,
  }
}

function createNote(overrides: Partial<Note> = {}): Note {
  const timestamp = now()
  const content = overrides.content ?? ""

  return {
    id: overrides.id ?? nanoid(),
    title: overrides.title ?? "Untitled note",
    content,
    createdAt: overrides.createdAt ?? timestamp,
    updatedAt: overrides.updatedAt ?? timestamp,
    tags: overrides.tags ?? [],
    color: overrides.color ?? "neutral",
    favorite: overrides.favorite ?? false,
    archived: overrides.archived ?? false,
    pinned: overrides.pinned ?? false,
    ...getStats(content),
  }
}

const welcomeNote = createNote({
  id: "welcome-note",
  title: "Welcome to Aurora Notes",
  content:
    "Capture ideas, pin what matters, favorite your references, and keep archived notes out of the way. Everything here is stored in Redux and persisted locally.",
  tags: ["product", "ideas"],
  color: "sky",
  pinned: true,
})

const initialState: NotesState = {
  notes: [welcomeNote],
  deletedNotes: [],
  tags: ["product", "ideas", "meeting", "research"],
  selectedNoteId: welcomeNote.id,
  searchQuery: "",
  filter: "all",
  selectedTags: [],
  sortMode: "edited",
  theme: "light",
  sidebarCollapsed: false,
  lastError: null,
}

function normalizeTag(tag: string) {
  return tag.trim().replace(/\s+/g, " ").toLowerCase()
}

const notesSlice = createSlice({
  name: "notes",
  initialState,
  reducers: {
    createNewNote: {
      reducer(state, action: PayloadAction<Note>) {
        state.notes.unshift(action.payload)
        state.selectedNoteId = action.payload.id
        state.filter = "all"
        state.lastError = null
      },
      prepare() {
        return { payload: createNote() }
      },
    },
    selectNote(state, action: PayloadAction<string>) {
      if (state.notes.some((note) => note.id === action.payload)) {
        state.selectedNoteId = action.payload
      }
    },
    updateNote(state, action: PayloadAction<UpdateNotePayload>) {
      const note = state.notes.find((item) => item.id === action.payload.id)
      if (!note) {
        state.lastError = "That note could not be found."
        return
      }

      if (action.payload.changes.title !== undefined) {
        note.title = action.payload.changes.title
      }

      if (action.payload.changes.content !== undefined) {
        note.content = action.payload.changes.content
        Object.assign(note, getStats(note.content))
      }

      if (action.payload.changes.color !== undefined) {
        note.color = action.payload.changes.color
      }

      note.updatedAt = now()
      state.lastError = null
    },
    duplicateNote(state, action: PayloadAction<string>) {
      const source = state.notes.find((note) => note.id === action.payload)
      if (!source) {
        state.lastError = "That note could not be duplicated."
        return
      }

      const copy = createNote({
        ...source,
        id: nanoid(),
        title: `${source.title || "Untitled note"} copy`,
        createdAt: now(),
        updatedAt: now(),
      })
      state.notes.unshift(copy)
      state.selectedNoteId = copy.id
      state.lastError = null
    },
    deleteNote(state, action: PayloadAction<string>) {
      const index = state.notes.findIndex((note) => note.id === action.payload)
      if (index === -1) {
        state.lastError = "That note could not be deleted."
        return
      }

      const [note] = state.notes.splice(index, 1)
      if (note) {
        state.deletedNotes.unshift({ note, deletedAt: now() })
      }
      state.deletedNotes = state.deletedNotes.slice(0, 10)
      state.selectedNoteId = state.notes[0]?.id ?? null
      state.lastError = null
    },
    restoreDeletedNote(state, action: PayloadAction<string>) {
      const index = state.deletedNotes.findIndex(
        (item) => item.note.id === action.payload
      )
      if (index === -1) {
        return
      }

      const [deleted] = state.deletedNotes.splice(index, 1)
      if (deleted) {
        state.notes.unshift({ ...deleted.note, updatedAt: now() })
        state.selectedNoteId = deleted.note.id
      }
    },
    toggleFavorite(state, action: PayloadAction<string>) {
      const note = state.notes.find((item) => item.id === action.payload)
      if (note) {
        note.favorite = !note.favorite
        note.updatedAt = now()
      }
    },
    togglePinned(state, action: PayloadAction<string>) {
      const note = state.notes.find((item) => item.id === action.payload)
      if (note) {
        note.pinned = !note.pinned
        note.updatedAt = now()
      }
    },
    toggleArchive(state, action: PayloadAction<string>) {
      const note = state.notes.find((item) => item.id === action.payload)
      if (note) {
        note.archived = !note.archived
        note.updatedAt = now()
        if (note.archived && state.filter !== "archived") {
          state.selectedNoteId =
            state.notes.find((item) => !item.archived && item.id !== note.id)
              ?.id ?? null
        }
      }
    },
    createTag(state, action: PayloadAction<string>) {
      const tag = normalizeTag(action.payload)
      if (!tag) {
        state.lastError = "Tag names cannot be empty."
        return
      }

      if (state.tags.includes(tag)) {
        state.lastError = "That tag already exists."
        return
      }

      state.tags.push(tag)
      state.tags.sort()
      state.lastError = null
    },
    toggleNoteTag(
      state,
      action: PayloadAction<{ noteId: string; tag: string }>
    ) {
      const tag = normalizeTag(action.payload.tag)
      const note = state.notes.find((item) => item.id === action.payload.noteId)
      if (!note || !tag) {
        return
      }

      if (!state.tags.includes(tag)) {
        state.tags.push(tag)
        state.tags.sort()
      }

      note.tags = note.tags.includes(tag)
        ? note.tags.filter((item) => item !== tag)
        : [...note.tags, tag].sort()
      note.updatedAt = now()
      state.lastError = null
    },
    removeTag(state, action: PayloadAction<string>) {
      const tag = normalizeTag(action.payload)
      state.tags = state.tags.filter((item) => item !== tag)
      state.selectedTags = state.selectedTags.filter((item) => item !== tag)
      state.notes.forEach((note) => {
        note.tags = note.tags.filter((item) => item !== tag)
      })
    },
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload
    },
    setFilter(state, action: PayloadAction<NotesFilter>) {
      state.filter = action.payload
    },
    toggleSelectedTag(state, action: PayloadAction<string>) {
      const tag = normalizeTag(action.payload)
      state.selectedTags = state.selectedTags.includes(tag)
        ? state.selectedTags.filter((item) => item !== tag)
        : [...state.selectedTags, tag]
    },
    clearSelectedTags(state) {
      state.selectedTags = []
    },
    setSortMode(state, action: PayloadAction<SortMode>) {
      state.sortMode = action.payload
    },
    setTheme(state, action: PayloadAction<ThemeMode>) {
      state.theme = action.payload
    },
    toggleSidebar(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed
    },
    clearError(state) {
      state.lastError = null
    },
  },
})

export const {
  clearError,
  clearSelectedTags,
  createNewNote,
  createTag,
  deleteNote,
  duplicateNote,
  removeTag,
  restoreDeletedNote,
  selectNote,
  setFilter,
  setSearchQuery,
  setSortMode,
  setTheme,
  toggleArchive,
  toggleFavorite,
  toggleNoteTag,
  togglePinned,
  toggleSelectedTag,
  toggleSidebar,
  updateNote,
} = notesSlice.actions

export default notesSlice.reducer
