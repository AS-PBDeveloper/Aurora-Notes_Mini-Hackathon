import { createSelector } from "@reduxjs/toolkit"

import type { RootState } from "@/app/store"
import type { Note } from "@/features/notes/notesSlice"

export const selectNotesState = (state: RootState) => state.notes
export const selectAllNotes = (state: RootState) => state.notes.notes
export const selectDeletedNotes = (state: RootState) => state.notes.deletedNotes
export const selectTags = (state: RootState) => state.notes.tags
export const selectSelectedNoteId = (state: RootState) =>
  state.notes.selectedNoteId
export const selectSearchQuery = (state: RootState) => state.notes.searchQuery
export const selectFilter = (state: RootState) => state.notes.filter
export const selectSelectedTags = (state: RootState) => state.notes.selectedTags
export const selectSortMode = (state: RootState) => state.notes.sortMode
export const selectTheme = (state: RootState) => state.notes.theme
export const selectSidebarCollapsed = (state: RootState) =>
  state.notes.sidebarCollapsed
export const selectLastError = (state: RootState) => state.notes.lastError

function matchesText(note: Note, query: string) {
  if (!query) {
    return true
  }

  const searchable = `${note.title} ${note.content}`.toLowerCase()
  return searchable.includes(query)
}

function matchesFilter(note: Note, filter: RootState["notes"]["filter"]) {
  if (filter === "favorites") {
    return note.favorite && !note.archived
  }

  if (filter === "archived") {
    return note.archived
  }

  if (filter === "pinned") {
    return note.pinned && !note.archived
  }

  return !note.archived
}

function matchesTags(note: Note, selectedTags: string[]) {
  if (selectedTags.length === 0) {
    return true
  }

  return selectedTags.every((tag) => note.tags.includes(tag))
}

export const selectVisibleNotes = createSelector(
  [selectAllNotes, selectSearchQuery, selectFilter, selectSelectedTags, selectSortMode],
  (notes, searchQuery, filter, selectedTags, sortMode) => {
    const query = searchQuery.trim().toLowerCase()
    const filtered = notes.filter(
      (note) =>
        matchesFilter(note, filter) &&
        matchesText(note, query) &&
        matchesTags(note, selectedTags)
    )

    return [...filtered].sort((left, right) => {
      if (sortMode === "alphabetical") {
        return left.title.localeCompare(right.title)
      }

      if (sortMode === "oldest") {
        return (
          new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime()
        )
      }

      if (sortMode === "newest") {
        return (
          new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
        )
      }

      if (sortMode === "pinned") {
        return Number(right.pinned) - Number(left.pinned)
      }

      return (
        new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime()
      )
    })
  }
)

export const selectSelectedNote = createSelector(
  [selectAllNotes, selectSelectedNoteId],
  (notes, selectedNoteId) =>
    notes.find((note) => note.id === selectedNoteId) ?? notes[0] ?? null
)

export const selectNoteCounts = createSelector([selectAllNotes], (notes) => ({
  all: notes.filter((note) => !note.archived).length,
  favorites: notes.filter((note) => note.favorite && !note.archived).length,
  archived: notes.filter((note) => note.archived).length,
  pinned: notes.filter((note) => note.pinned && !note.archived).length,
}))

export const selectTagCounts = createSelector([selectAllNotes], (notes) =>
  notes.reduce<Record<string, number>>((counts, note) => {
    note.tags.forEach((tag) => {
      counts[tag] = (counts[tag] ?? 0) + 1
    })
    return counts
  }, {})
)
