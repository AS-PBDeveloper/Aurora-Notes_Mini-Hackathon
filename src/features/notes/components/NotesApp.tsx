import { memo, useCallback, useEffect, useMemo, useState } from "react"
import {
  Archive,
  ArchiveRestore,
  ChevronLeft,
  ChevronRight,
  Copy,
  FileDown,
  FileText,
  Heart,
  Import,
  Menu,
  Moon,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Pin,
  Plus,
  Search,
  Star,
  Sun,
  Tag,
  Trash2,
  Undo2,
  X,
} from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { toast } from "sonner"

import { useAppDispatch, useAppSelector } from "@/app/hooks"
import {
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
  type Note,
  type NoteColor,
  type SortMode,
} from "@/features/notes/notesSlice"
import {
  selectDeletedNotes,
  selectFilter,
  selectLastError,
  selectNoteCounts,
  selectSearchQuery,
  selectSelectedNote,
  selectSelectedTags,
  selectSidebarCollapsed,
  selectSortMode,
  selectTagCounts,
  selectTags,
  selectTheme,
  selectVisibleNotes,
} from "@/features/notes/selectors"
import { FILTERS, NOTE_COLORS, SORT_MODES, getColorMeta } from "@/features/notes/noteMeta"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Toaster } from "@/components/ui/sonner"

function getPreview(note: Note) {
  const text = note.content.trim().replace(/\s+/g, " ")
  return text || "No content yet"
}

function exportNotes(notes: Note[]) {
  const blob = new Blob([JSON.stringify({ notes }, null, 2)], {
    type: "application/json",
  })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = "aurora-notes.json"
  anchor.click()
  URL.revokeObjectURL(url)
}

const IconButton = memo(function IconButton({
  label,
  children,
  onClick,
  variant = "ghost",
}: {
  label: string
  children: React.ReactNode
  onClick?: () => void
  variant?: React.ComponentProps<typeof Button>["variant"]
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            aria-label={label}
            onClick={onClick}
            size="icon"
            type="button"
            variant={variant}
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
})

const Sidebar = memo(function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const dispatch = useAppDispatch()
  const filter = useAppSelector(selectFilter)
  const selectedTags = useAppSelector(selectSelectedTags)
  const tags = useAppSelector(selectTags)
  const counts = useAppSelector(selectNoteCounts)
  const tagCounts = useAppSelector(selectTagCounts)
  const theme = useAppSelector(selectTheme)
  const deletedNotes = useAppSelector(selectDeletedNotes)
  const [newTag, setNewTag] = useState("")

  const handleCreateTag = useCallback(() => {
    dispatch(createTag(newTag))
    setNewTag("")
  }, [dispatch, newTag])

  return (
    <aside className="flex h-full min-h-0 flex-col border-r bg-sidebar text-sidebar-foreground">
      <div className="flex h-16 items-center gap-3 px-4">
        <Avatar className="size-9 rounded-lg">
          <AvatarFallback className="rounded-lg bg-primary text-primary-foreground">
            AN
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold">Aurora Notes</h1>
          <p className="truncate text-xs text-muted-foreground">
            Redux powered workspace
          </p>
        </div>
      </div>
      <Separator />
      <ScrollArea className="min-h-0 flex-1">
        <div className="grid gap-5 p-3">
          <div className="grid gap-1">
            {FILTERS.map((item) => {
              const active = filter === item.value
              const count = counts[item.value]

              return (
                <Button
                  aria-pressed={active}
                  className={cn("justify-between", active && "bg-sidebar-accent")}
                  key={item.value}
                  onClick={() => {
                    dispatch(setFilter(item.value))
                    onNavigate?.()
                  }}
                  type="button"
                  variant="ghost"
                >
                  <span className="flex items-center gap-2">
                    {item.value === "favorites" ? (
                      <Heart className="size-4" />
                    ) : item.value === "archived" ? (
                      <Archive className="size-4" />
                    ) : item.value === "pinned" ? (
                      <Pin className="size-4" />
                    ) : (
                      <FileText className="size-4" />
                    )}
                    {item.label}
                  </span>
                  <Badge variant="secondary">{count}</Badge>
                </Button>
              )
            })}
          </div>

          <div className="grid gap-2">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-xs font-medium uppercase tracking-normal text-muted-foreground">
                Tags
              </h2>
              {selectedTags.length > 0 ? (
                <Button
                  onClick={() => dispatch(clearSelectedTags())}
                  size="xs"
                  type="button"
                  variant="ghost"
                >
                  Clear
                </Button>
              ) : null}
            </div>
            <div className="flex gap-2">
              <Input
                aria-label="New tag"
                onChange={(event) => setNewTag(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    handleCreateTag()
                  }
                }}
                placeholder="Add tag"
                value={newTag}
              />
              <Button
                aria-label="Create tag"
                onClick={handleCreateTag}
                size="icon"
                type="button"
              >
                <Plus className="size-4" />
              </Button>
            </div>
            <div className="grid gap-1">
              {tags.map((tag) => {
                const active = selectedTags.includes(tag)

                return (
                  <div className="flex items-center gap-1" key={tag}>
                    <Button
                      aria-pressed={active}
                      className={cn("min-w-0 flex-1 justify-between", active && "bg-sidebar-accent")}
                      onClick={() => dispatch(toggleSelectedTag(tag))}
                      type="button"
                      variant="ghost"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <Tag className="size-4 shrink-0" />
                        <span className="truncate">{tag}</span>
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {tagCounts[tag] ?? 0}
                      </span>
                    </Button>
                    <Button
                      aria-label={`Remove ${tag}`}
                      onClick={() => dispatch(removeTag(tag))}
                      size="icon-xs"
                      type="button"
                      variant="ghost"
                    >
                      <X className="size-3" />
                    </Button>
                  </div>
                )
              })}
            </div>
          </div>

          <Card className="rounded-lg">
            <CardHeader className="p-3">
              <CardTitle className="text-sm">Settings</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 p-3 pt-0">
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-sm">
                  {theme === "dark" ? (
                    <Moon className="size-4" />
                  ) : (
                    <Sun className="size-4" />
                  )}
                  Dark mode
                </span>
                <Switch
                  aria-label="Toggle dark mode"
                  checked={theme === "dark"}
                  onCheckedChange={(checked) =>
                    dispatch(setTheme(checked ? "dark" : "light"))
                  }
                />
              </div>
              {deletedNotes[0] ? (
                <Button
                  onClick={() => {
                    dispatch(restoreDeletedNote(deletedNotes[0].note.id))
                    toast.success("Last deleted note restored")
                  }}
                  type="button"
                  variant="outline"
                >
                  <Undo2 className="size-4" />
                  Restore deleted
                </Button>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </ScrollArea>
    </aside>
  )
})

const NotesList = memo(function NotesList() {
  const dispatch = useAppDispatch()
  const notes = useAppSelector(selectVisibleNotes)
  const selectedNote = useAppSelector(selectSelectedNote)
  const searchQuery = useAppSelector(selectSearchQuery)
  const sortMode = useAppSelector(selectSortMode)

  return (
    <section className="flex min-h-0 flex-col border-r bg-background">
      <div className="grid gap-3 border-b p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold">Notes</h2>
            <p className="text-xs text-muted-foreground">
              {notes.length} visible
            </p>
          </div>
          <Button
            onClick={() => dispatch(createNewNote())}
            type="button"
          >
            <Plus className="size-4" />
            New
          </Button>
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Search notes"
            className="pl-8"
            onChange={(event) => dispatch(setSearchQuery(event.target.value))}
            placeholder="Search title or content"
            value={searchQuery}
          />
        </div>
        <Select
          onValueChange={(value) => dispatch(setSortMode(value as SortMode))}
          value={sortMode}
        >
          <SelectTrigger aria-label="Sort notes" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_MODES.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <ScrollArea className="min-h-0 flex-1">
        <div className="grid gap-2 p-3">
          {notes.length === 0 ? (
            <div className="grid place-items-center rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
              No notes match this view.
            </div>
          ) : null}
          {notes.map((note) => {
            const color = getColorMeta(note.color)
            const active = selectedNote?.id === note.id

            return (
              <button
                aria-current={active}
                className={cn(
                  "group grid min-h-32 gap-2 rounded-lg border p-3 text-left transition hover:-translate-y-0.5 hover:shadow-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  color.surface,
                  color.border,
                  active && "ring-2 ring-primary"
                )}
                key={note.id}
                onClick={() => dispatch(selectNote(note.id))}
                type="button"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="line-clamp-2 text-sm font-semibold">
                    {note.title.trim() || "Untitled note"}
                  </h3>
                  <div className="flex shrink-0 items-center gap-1 text-muted-foreground">
                    {note.pinned ? <Pin className="size-3.5 fill-current" /> : null}
                    {note.favorite ? (
                      <Star className="size-3.5 fill-current" />
                    ) : null}
                  </div>
                </div>
                <p className="line-clamp-3 text-xs leading-5 text-muted-foreground">
                  {getPreview(note)}
                </p>
                <div className="mt-auto flex flex-wrap gap-1">
                  {note.tags.slice(0, 3).map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>
                    {formatDistanceToNow(new Date(note.updatedAt), {
                      addSuffix: true,
                    })}
                  </span>
                  <span>{note.wordCount} words</span>
                </div>
              </button>
            )
          })}
        </div>
      </ScrollArea>
    </section>
  )
})

const Editor = memo(function Editor() {
  const dispatch = useAppDispatch()
  const note = useAppSelector(selectSelectedNote)
  const tags = useAppSelector(selectTags)
  const visibleNotes = useAppSelector(selectVisibleNotes)
  const [deleteTarget, setDeleteTarget] = useState<Note | null>(null)

  const readingTime = useMemo(() => {
    if (!note) {
      return 0
    }

    return Math.max(1, Math.ceil(note.wordCount / 220))
  }, [note])

  if (!note) {
    return (
      <main className="grid min-h-0 flex-1 place-items-center p-8">
        <div className="grid max-w-sm gap-4 text-center">
          <FileText className="mx-auto size-10 text-muted-foreground" />
          <div>
            <h2 className="font-semibold">No note selected</h2>
            <p className="text-sm text-muted-foreground">
              Create a note or adjust your filters to continue writing.
            </p>
          </div>
          <Button onClick={() => dispatch(createNewNote())} type="button">
            <Plus className="size-4" />
            New note
          </Button>
        </div>
      </main>
    )
  }

  const color = getColorMeta(note.color)

  return (
    <main className="flex min-h-0 flex-1 flex-col bg-background">
      <div className="flex min-h-16 flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <span className={cn("size-3 rounded-full", color.swatch)} />
          <span className="text-sm text-muted-foreground">
            Edited{" "}
            {formatDistanceToNow(new Date(note.updatedAt), {
              addSuffix: true,
            })}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <IconButton
            label={note.favorite ? "Unfavorite" : "Favorite"}
            onClick={() => dispatch(toggleFavorite(note.id))}
          >
            <Heart
              className={cn("size-4", note.favorite && "fill-current text-rose-500")}
            />
          </IconButton>
          <IconButton
            label={note.pinned ? "Unpin" : "Pin"}
            onClick={() => dispatch(togglePinned(note.id))}
          >
            <Pin className={cn("size-4", note.pinned && "fill-current")} />
          </IconButton>
          <IconButton
            label={note.archived ? "Restore from archive" : "Archive"}
            onClick={() => dispatch(toggleArchive(note.id))}
          >
            {note.archived ? (
              <ArchiveRestore className="size-4" />
            ) : (
              <Archive className="size-4" />
            )}
          </IconButton>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button size="icon" variant="ghost" />}>
              <MoreHorizontal className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => {
                  dispatch(duplicateNote(note.id))
                  toast.success("Note duplicated")
                }}
              >
                <Copy className="size-4" />
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportNotes(visibleNotes)}>
                <FileDown className="size-4" />
                Export visible notes
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                data-variant="destructive"
                onClick={() => setDeleteTarget(note)}
              >
                <Trash2 className="size-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <ScrollArea className="min-h-0 flex-1">
        <div className="mx-auto grid w-full max-w-4xl gap-5 p-4 md:p-8">
          <Input
            aria-label="Note title"
            className="h-auto border-0 px-0 text-3xl font-semibold shadow-none focus-visible:ring-0 md:text-4xl"
            onChange={(event) =>
              dispatch(
                updateNote({
                  id: note.id,
                  changes: { title: event.target.value },
                })
              )
            }
            placeholder="Untitled note"
            value={note.title}
          />

          <div className="flex flex-wrap items-center gap-2">
            <Select
              onValueChange={(value) =>
                dispatch(
                  updateNote({
                    id: note.id,
                    changes: { color: value as NoteColor },
                  })
                )
              }
              value={note.color}
            >
              <SelectTrigger aria-label="Note color" className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {NOTE_COLORS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    <span className={cn("size-3 rounded-full", item.swatch)} />
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => {
                const active = note.tags.includes(tag)

                return (
                  <label
                    className={cn(
                      "flex h-8 items-center gap-2 rounded-lg border px-2 text-sm transition",
                      active ? "border-primary bg-primary/10" : "border-border"
                    )}
                    key={tag}
                  >
                    <Checkbox
                      checked={active}
                      onCheckedChange={() =>
                        dispatch(toggleNoteTag({ noteId: note.id, tag }))
                      }
                    />
                    {tag}
                  </label>
                )
              })}
            </div>
          </div>

          <Textarea
            aria-label="Note content"
            className={cn(
              "min-h-[50vh] resize-none border p-4 text-base leading-7 shadow-none",
              color.surface,
              color.border
            )}
            onChange={(event) =>
              dispatch(
                updateNote({
                  id: note.id,
                  changes: { content: event.target.value },
                })
              )
            }
            placeholder="Start writing..."
            value={note.content}
          />

          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span>{note.wordCount} words</span>
            <span>{note.characterCount} characters</span>
            <span>{readingTime} min read</span>
            <span>{note.tags.length} tags</span>
          </div>
        </div>
      </ScrollArea>

      <AlertDialog
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null)
          }
        }}
        open={deleteTarget !== null}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this note?</AlertDialogTitle>
            <AlertDialogDescription>
              The note moves to recently deleted so you can restore it from the
              sidebar.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteTarget) {
                  dispatch(deleteNote(deleteTarget.id))
                  toast.success("Note deleted")
                }
              }}
              variant="destructive"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  )
})

function MobileSidebar() {
  return (
    <Sheet>
      <SheetTrigger render={<Button size="icon" variant="ghost" />}>
        <Menu className="size-4" />
      </SheetTrigger>
      <SheetContent className="w-80 p-0" side="left">
        <Sidebar />
      </SheetContent>
    </Sheet>
  )
}

export default function NotesApp() {
  const dispatch = useAppDispatch()
  const collapsed = useAppSelector(selectSidebarCollapsed)
  const lastError = useAppSelector(selectLastError)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target
      const editable =
        target instanceof HTMLElement &&
        Boolean(target.closest("input, textarea, select, [contenteditable='true']"))

      if (editable) {
        return
      }

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "n") {
        event.preventDefault()
        dispatch(createNewNote())
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [dispatch])

  useEffect(() => {
    if (lastError) {
      toast.error(lastError)
      dispatch(clearError())
    }
  }, [dispatch, lastError])

  return (
    <div className="flex h-svh overflow-hidden bg-background text-foreground">
      <div
        className={cn(
          "hidden min-h-0 transition-[width] duration-200 lg:block",
          collapsed ? "w-0 overflow-hidden" : "w-72"
        )}
      >
        <Sidebar />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-3 lg:hidden">
          <MobileSidebar />
          <span className="text-sm font-semibold">Aurora Notes</span>
        </header>
        <header className="hidden h-12 shrink-0 items-center justify-between border-b px-3 lg:flex">
          <Button
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => dispatch(toggleSidebar())}
            size="icon"
            type="button"
            variant="ghost"
          >
            {collapsed ? (
              <PanelLeftOpen className="size-4" />
            ) : (
              <PanelLeftClose className="size-4" />
            )}
          </Button>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ChevronLeft className="size-3" />
            <span>Write first, organize as you go</span>
            <ChevronRight className="size-3" />
          </div>
          <Button
            onClick={() => {
              toast.info("Import is ready for JSON workflows")
            }}
            size="icon"
            type="button"
            variant="ghost"
            aria-label="Import notes"
          >
            <Import className="size-4" />
          </Button>
        </header>
        <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-[21rem_minmax(0,1fr)]">
          <NotesList />
          <Editor />
        </div>
      </div>
      <Toaster richColors />
    </div>
  )
}
