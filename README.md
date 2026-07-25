# Aurora Notes

Aurora Notes is a production-style notes application built with Vite, React, TypeScript, Redux Toolkit, React Redux, Tailwind CSS, shadcn/ui components, Sonner toasts, date-fns, and Lucide React icons.

The app uses Redux Toolkit as the single source of truth for notes, filters, search, selected note, tags, theme, sidebar state, errors, and local persistence. React component state is only used for short-lived UI interactions such as dialog visibility and the sidebar tag input.

## Running The App

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Typecheck only:

```bash
npm run typecheck
```

Lint the app code:

```bash
npx eslint src/App.tsx src/main.tsx src/app src/features
```

The full `npm run lint` currently reports issues in pre-existing generated shadcn/ui scaffold files. The notes application files pass lint with the targeted command above.

## Tech Stack

- `React 19` for UI rendering.
- `TypeScript` for type safety.
- `Vite` for local development and production builds.
- `Redux Toolkit` for state, reducers, generated actions, and memoized selectors.
- `React Redux` for Provider, typed dispatch, and typed selectors.
- `Tailwind CSS v4` for styling.
- `shadcn/ui` for Button, Card, Input, Textarea, AlertDialog, DropdownMenu, Sheet, Select, Checkbox, Switch, Tooltip, Skeleton, Badge, Avatar, Separator, ScrollArea, and Sonner integration.
- `Lucide React` for icons.
- `date-fns` for relative timestamps.

## Project Structure

```text
src/
  app/
    hooks.ts
    persistence.ts
    store.ts
  components/
    ui/
      ...
  features/
    notes/
      components/
        AppThemeEffect.tsx
        NotesApp.tsx
      noteMeta.ts
      notesSlice.ts
      selectors.ts
  lib/
    utils.ts
  App.tsx
  index.css
  main.tsx
```

## Entry Flow

`src/main.tsx`

This is the browser entry point. It creates the React root, imports global styles, and wraps the application in the Redux `Provider`.

```tsx
<Provider store={store}>
  <App />
</Provider>
```

`src/App.tsx`

This file lazy-loads the notes application shell and renders a shadcn `Skeleton` fallback while that chunk loads. It also mounts `AppThemeEffect`, which applies the persisted Redux theme to the document root.

## Redux Store

`src/app/store.ts`

The Redux store is configured with `configureStore`.

Responsibilities:

- Registers `notesReducer` under the `notes` key.
- Loads persisted state from localStorage through `loadPersistedState`.
- Subscribes to store changes and writes the latest state through `persistState`.
- Exports `RootState` and `AppDispatch` for strongly typed app usage.

```ts
export const store = configureStore({
  reducer: {
    notes: notesReducer,
  },
  preloadedState: loadPersistedState(),
})
```

`src/app/hooks.ts`

Provides typed hooks:

- `useAppDispatch` for dispatching typed actions.
- `useAppSelector` for selecting from `RootState`.

All app components use these hooks instead of importing raw React Redux hooks.

## Persistence

`src/app/persistence.ts`

The app persists all Redux-managed application data into localStorage under:

```text
aurora-notes-state-v1
```

Persistence includes:

- Notes
- Recently deleted notes
- Tags
- Selected note
- Search query
- Active filter
- Selected tag filters
- Sort mode
- Theme
- Sidebar collapsed state
- Last error field

The persistence layer validates stored data before hydrating Redux. If JSON is corrupted or the object shape is invalid, the localStorage entry is removed and the app falls back to the default Redux initial state.

Validation helpers:

- `isRecord`
- `isStringArray`
- `isNote`
- `isDeletedNote`
- `isNotesState`

Writes are best effort. If localStorage is unavailable or quota is exceeded, the app continues running without crashing.

## Notes State Model

`src/features/notes/notesSlice.ts`

Core note type:

```ts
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
```

Supported colors:

- `neutral`
- `rose`
- `amber`
- `emerald`
- `sky`
- `violet`

Supported filters:

- `all`
- `favorites`
- `archived`
- `pinned`

Supported sort modes:

- `newest`
- `oldest`
- `edited`
- `alphabetical`
- `pinned`

Root notes state:

```ts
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
```

## Reducers And Actions

The notes slice owns all business mutations.

`createNewNote`

Creates a new note using Redux Toolkit `prepare`, generates a unique ID with `nanoid`, selects the note, and resets the main filter to `all`.

`selectNote`

Sets `selectedNoteId` only if the note exists.

`updateNote`

Updates title, content, or color. Content updates recalculate `wordCount` and `characterCount`. Any update refreshes `updatedAt`.

`duplicateNote`

Copies an existing note, assigns a new ID, appends `copy` to the title, refreshes timestamps, and selects the duplicate.

`deleteNote`

Removes a note from `notes`, places it at the start of `deletedNotes`, limits recent deletions to 10 entries, and selects the next available note.

`restoreDeletedNote`

Moves a note from `deletedNotes` back into `notes`, refreshes `updatedAt`, and selects the restored note.

`toggleFavorite`

Flips the selected note's favorite status and updates the timestamp.

`togglePinned`

Flips the selected note's pinned status and updates the timestamp.

`toggleArchive`

Flips archived status. If the current view is not archived, archiving the selected note moves selection to another unarchived note.

`createTag`

Normalizes a tag, rejects empty tags, rejects duplicates, sorts tags, and stores validation errors in Redux.

`toggleNoteTag`

Adds or removes a tag on a note. Unknown tags are created automatically and sorted.

`removeTag`

Deletes a tag globally, removes it from selected tag filters, and removes it from every note.

`setSearchQuery`

Stores the live search query.

`setFilter`

Stores the active sidebar filter.

`toggleSelectedTag`

Adds or removes a tag from the multi-tag filter.

`clearSelectedTags`

Clears all active tag filters.

`setSortMode`

Stores the active sort strategy.

`setTheme`

Stores light or dark mode in Redux.

`toggleSidebar`

Stores the collapsed state of the desktop sidebar.

`clearError`

Clears the last validation/action error after it has been shown as a toast.

## Selectors

`src/features/notes/selectors.ts`

Selectors keep filtering, searching, sorting, and derived counts out of React components.

Primitive selectors:

- `selectNotesState`
- `selectAllNotes`
- `selectDeletedNotes`
- `selectTags`
- `selectSelectedNoteId`
- `selectSearchQuery`
- `selectFilter`
- `selectSelectedTags`
- `selectSortMode`
- `selectTheme`
- `selectSidebarCollapsed`
- `selectLastError`

Memoized selectors:

`selectVisibleNotes`

Combines:

- Search over title and content
- Sidebar filter
- Multi-tag filtering
- Active sort mode

Archived notes are hidden from `all`, `favorites`, and `pinned` views.

`selectSelectedNote`

Finds the selected note by ID. If the ID is missing or stale, it falls back to the first note or `null`.

`selectNoteCounts`

Returns counts for the sidebar filters:

- all
- favorites
- archived
- pinned

`selectTagCounts`

Builds a tag-to-count map from all notes.

## Metadata Constants

`src/features/notes/noteMeta.ts`

This file centralizes UI-facing constants that map domain values to labels and Tailwind classes.

`NOTE_COLORS`

Defines each note color's value, label, swatch class, surface class, and border class.

`FILTERS`

Defines sidebar filter labels.

`SORT_MODES`

Defines sort menu labels.

`getColorMeta`

Returns metadata for a note color and falls back to neutral if needed.

## Main UI Shell

`src/features/notes/components/NotesApp.tsx`

This file contains the main app shell and several memoized local components.

### IconButton

A small reusable icon-only shadcn `Button` wrapped with `Tooltip`.

Used for actions such as:

- Favorite
- Pin
- Archive / restore from archive

### Sidebar

Desktop sidebar and mobile sheet content.

Responsibilities:

- Shows app identity.
- Displays filter navigation with counts.
- Manages tag filters.
- Creates new tags.
- Removes tags.
- Toggles light/dark mode.
- Restores the most recently deleted note.

Redux selectors used:

- `selectFilter`
- `selectSelectedTags`
- `selectTags`
- `selectNoteCounts`
- `selectTagCounts`
- `selectTheme`
- `selectDeletedNotes`

Local state used:

- `newTag`, because the input is temporary UI state before dispatching `createTag`.

### NotesList

Middle column containing search, sort, and note cards.

Responsibilities:

- Creates new notes.
- Updates live search query.
- Updates sort mode.
- Displays filtered/sorted notes from `selectVisibleNotes`.
- Selects notes.
- Shows title, preview, tags, relative edit time, word count, favorite status, pinned status, and color styling.

No filtering or sorting logic lives in this component. It only renders selector output.

### Editor

Main writing surface.

Responsibilities:

- Edits title and content in real time.
- Changes note color.
- Toggles tags on the selected note.
- Toggles favorite, pinned, and archived status.
- Duplicates notes.
- Deletes notes through an accessible confirmation dialog.
- Exports currently visible notes as JSON.
- Displays word count, character count, reading time, and tag count.

Local state used:

- `deleteTarget`, because dialog open/close state is a temporary UI concern.

Derived UI value:

- `readingTime`, calculated with `useMemo` from the selected note's word count.

### MobileSidebar

Wraps `Sidebar` inside shadcn `Sheet` for smaller screens.

### NotesApp

Top-level feature shell.

Responsibilities:

- Renders responsive layout.
- Shows desktop collapsible sidebar.
- Shows mobile header and sheet trigger.
- Registers the `Ctrl/Cmd + N` shortcut for creating a new note.
- Displays Redux validation errors through Sonner toast.
- Renders `Toaster`.

## Theme Handling

`src/features/notes/components/AppThemeEffect.tsx`

The theme is stored in Redux as `light` or `dark`. This effect subscribes to `selectTheme` and updates `document.documentElement` with the corresponding class.

The previous starter `ThemeProvider` remains in the repository but is no longer used by the app entry point. This keeps theme preference inside Redux, as required by the architecture.

## Styling And Layout

The UI is built with Tailwind utility classes and existing shadcn/ui components.

Layout:

- Full-height app shell with `h-svh`.
- Desktop: sidebar + notes list + editor.
- Tablet and mobile: notes list and editor stack into a responsive grid, with sidebar available through a sheet.
- Sidebar can collapse on desktop.
- Note cards use color metadata from `NOTE_COLORS`.

Important UI conventions:

- Icon-only actions have accessible labels and tooltips.
- Buttons use Lucide icons where suitable.
- Controls use shadcn components instead of another UI library.
- Scrollable regions use shadcn `ScrollArea`.

## Accessibility

Accessibility features included:

- `aria-label` on icon-only buttons and form controls.
- `aria-pressed` on active filter/tag buttons.
- `aria-current` on the selected note card.
- shadcn/Base UI primitives for dialogs, dropdowns, tooltips, sheet, select, checkbox, and switch.
- Keyboard shortcut avoids firing while the user is typing in inputs, textareas, selects, or editable content.
- Delete confirmation uses `AlertDialog`.

## Performance Choices

- `React.lazy` splits the main notes app chunk.
- `Suspense` renders a lightweight skeleton during lazy load.
- `React.memo` wraps stable subcomponents.
- `useCallback` memoizes tag creation.
- `useMemo` memoizes reading time.
- `createSelector` memoizes expensive derived state.
- Filtering, searching, sorting, and counts are computed in selectors, not directly inside render logic.

## Data Flow

Typical edit flow:

1. User types in the title or content field.
2. `Editor` dispatches `updateNote`.
3. `notesSlice` updates the note and recalculates stats if content changed.
4. Store subscribers persist the new state to localStorage.
5. Selectors recompute only when their inputs change.
6. UI re-renders with the latest note data.

Typical filter/search flow:

1. User changes search, sidebar filter, selected tags, or sort mode.
2. The relevant Redux action updates view state.
3. `selectVisibleNotes` derives the visible list.
4. `NotesList` renders the selector output.

Typical delete/restore flow:

1. User confirms deletion in `AlertDialog`.
2. `deleteNote` moves the note to `deletedNotes`.
3. Sidebar shows a restore button when at least one deleted note exists.
4. `restoreDeletedNote` moves the most recent deleted note back into `notes`.

## Error Handling

Validation and recoverable errors are stored in Redux as `lastError`.

Examples:

- Empty tag name.
- Duplicate tag name.
- Missing note for update, delete, or duplicate actions.

`NotesApp` watches `lastError`, shows a Sonner error toast, and dispatches `clearError`.

Persistence errors are intentionally swallowed after validation or write failure because localStorage availability should not interrupt note editing.

## JSON Export

The editor dropdown includes `Export visible notes`.

This exports the currently visible selector result as:

```json
{
  "notes": []
}
```

The import button currently displays a toast placeholder. The reducer and persistence architecture are ready for a future import action that validates incoming JSON and merges or replaces notes.

## Extending The App

Add a new note property:

1. Update `Note` in `notesSlice.ts`.
2. Update `createNote`.
3. Update persistence validation in `persistence.ts`.
4. Add UI controls in `Editor` if the property is editable.
5. Add selectors if the property affects derived views.

Add a new filter:

1. Extend `NotesFilter`.
2. Add the filter to `FILTERS`.
3. Update `matchesFilter` in `selectors.ts`.
4. Ensure counts in `selectNoteCounts` include the new filter if it appears in the sidebar.

Add a new sort mode:

1. Extend `SortMode`.
2. Add the mode to `SORT_MODES`.
3. Update the sort switch in `selectVisibleNotes`.

Add a new color:

1. Extend `NoteColor`.
2. Add metadata to `NOTE_COLORS`.
3. Ensure the Tailwind classes are statically present so they are included in the generated CSS.

Add import support:

1. Add a reducer such as `importNotes`.
2. Validate imported note shape before dispatching or inside the reducer.
3. Decide whether import should merge, replace, or skip duplicate IDs.
4. Wire a file input or dialog into the existing import button.

## Known Notes

- The app intentionally uses Redux for theme rather than `next-themes` or Context.
- `createAsyncThunk` is not currently necessary because all operations are local and synchronous.
- The codebase includes generated shadcn/ui components, some of which trip the current ESLint configuration's fast-refresh rules.
- The workspace currently is not a Git repository, so Git diff/status commands are unavailable unless Git is initialized later.
