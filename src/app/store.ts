import { configureStore } from "@reduxjs/toolkit"

import notesReducer from "@/features/notes/notesSlice"
import { loadPersistedState, persistState } from "@/app/persistence"

export const store = configureStore({
  reducer: {
    notes: notesReducer,
  },
  preloadedState: loadPersistedState(),
})

store.subscribe(() => {
  persistState(store.getState())
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
