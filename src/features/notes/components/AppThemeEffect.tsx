import { memo, useEffect } from "react"

import { useAppSelector } from "@/app/hooks"
import { selectTheme } from "@/features/notes/selectors"

export const AppThemeEffect = memo(function AppThemeEffect() {
  const theme = useAppSelector(selectTheme)

  useEffect(() => {
    document.documentElement.classList.remove("light", "dark")
    document.documentElement.classList.add(theme)
  }, [theme])

  return null
})
