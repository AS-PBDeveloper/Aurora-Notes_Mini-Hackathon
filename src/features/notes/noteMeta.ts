import type { NoteColor, NotesFilter, SortMode } from "@/features/notes/notesSlice"

export const NOTE_COLORS: Array<{
  value: NoteColor
  label: string
  swatch: string
  surface: string
  border: string
}> = [
  {
    value: "neutral",
    label: "Slate",
    swatch: "bg-zinc-400",
    surface: "bg-zinc-50 dark:bg-zinc-900/40",
    border: "border-zinc-300 dark:border-zinc-700",
  },
  {
    value: "rose",
    label: "Rose",
    swatch: "bg-rose-400",
    surface: "bg-rose-50 dark:bg-rose-950/30",
    border: "border-rose-200 dark:border-rose-900",
  },
  {
    value: "amber",
    label: "Amber",
    swatch: "bg-amber-400",
    surface: "bg-amber-50 dark:bg-amber-950/30",
    border: "border-amber-200 dark:border-amber-900",
  },
  {
    value: "emerald",
    label: "Emerald",
    swatch: "bg-emerald-400",
    surface: "bg-emerald-50 dark:bg-emerald-950/30",
    border: "border-emerald-200 dark:border-emerald-900",
  },
  {
    value: "sky",
    label: "Sky",
    swatch: "bg-sky-400",
    surface: "bg-sky-50 dark:bg-sky-950/30",
    border: "border-sky-200 dark:border-sky-900",
  },
  {
    value: "violet",
    label: "Violet",
    swatch: "bg-violet-400",
    surface: "bg-violet-50 dark:bg-violet-950/30",
    border: "border-violet-200 dark:border-violet-900",
  },
]

export const FILTERS: Array<{
  value: NotesFilter
  label: string
}> = [
  { value: "all", label: "All Notes" },
  { value: "favorites", label: "Favorites" },
  { value: "pinned", label: "Pinned" },
  { value: "archived", label: "Archived" },
]

export const SORT_MODES: Array<{
  value: SortMode
  label: string
}> = [
  { value: "edited", label: "Last edited" },
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "alphabetical", label: "Alphabetical" },
  { value: "pinned", label: "Pinned first" },
]

export function getColorMeta(color: NoteColor) {
  return NOTE_COLORS.find((item) => item.value === color) ?? NOTE_COLORS[0]
}
