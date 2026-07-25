import { lazy, Suspense } from "react"

import { AppThemeEffect } from "@/features/notes/components/AppThemeEffect"
import { Skeleton } from "@/components/ui/skeleton"

const NotesApp = lazy(() => import("@/features/notes/components/NotesApp"))

export function App() {
  return (
    <>
      <AppThemeEffect />
      <Suspense
        fallback={
          <div className="grid h-svh grid-cols-[18rem_minmax(0,1fr)] gap-0 bg-background p-3">
            <Skeleton className="h-full rounded-lg" />
            <Skeleton className="h-full rounded-lg" />
          </div>
        }
      >
        <NotesApp />
      </Suspense>
    </>
  )
}

export default App
