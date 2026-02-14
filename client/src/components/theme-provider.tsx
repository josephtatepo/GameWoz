import { createContext, useContext, useEffect, useState } from "react"

// Base themes that users can select
export type BaseTheme = "default" | "creamy" | "neon" | "dracula" | "nord" | "afro" | "cyber"

type ThemeProviderProps = {
  children: React.ReactNode
  defaultTheme?: BaseTheme
  storageKey?: string
}

type ThemeProviderState = {
  theme: BaseTheme
  setTheme: (theme: BaseTheme) => void
  isDarkMode: boolean
  toggleDarkMode: (checked: boolean) => void
}

const initialState: ThemeProviderState = {
  theme: "default",
  setTheme: () => null,
  isDarkMode: true, // Default to dark mode for the "Default" theme experience
  toggleDarkMode: () => null,
}

const ThemeProviderContext = createContext<ThemeProviderState>(initialState)

export function ThemeProvider({
  children,
  defaultTheme = "default",
  storageKey = "gamewoz-ui-theme",
  ...props
}: ThemeProviderProps) {
  // Load base theme
  const [theme, setTheme] = useState<BaseTheme>(
    () => (localStorage.getItem(storageKey) as BaseTheme) || defaultTheme
  )

  // Load dark mode preference
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const stored = localStorage.getItem(`${storageKey}-mode`)
    if (stored !== null) return stored === "true"
    return window.matchMedia("(prefers-color-scheme: dark)").matches
  })

  useEffect(() => {
    const root = window.document.documentElement

    // Remove all possible theme classes
    root.classList.remove(
      "light", "dark", "cyber", "dracula", "nord", "afro",
      "dracula-light", "afro-light", "creamy-dark", "neon-light",
      "nord-light", "cyber-light"
    )

    // Calculate which class to apply based on Theme + Mode
    let className = ""

    switch (theme) {
      case "default":
        className = isDarkMode ? "dark" : "light"
        break
      case "creamy":
        className = isDarkMode ? "creamy-dark" : "light"
        break
      case "neon":
        className = isDarkMode ? "dark" : "neon-light"
        break
      case "dracula":
        className = isDarkMode ? "dracula" : "dracula-light"
        break
      case "nord":
        className = isDarkMode ? "nord" : "nord-light" // Need to add nord-light
        break
      case "afro":
        className = isDarkMode ? "afro" : "afro-light"
        break
      case "cyber":
        className = isDarkMode ? "cyber" : "cyber-light" // Need to add cyber-light
        break
      default:
        className = isDarkMode ? "dark" : "light"
    }

    root.classList.add(className)
  }, [theme, isDarkMode])

  const value = {
    theme,
    setTheme: (newTheme: BaseTheme) => {
      localStorage.setItem(storageKey, newTheme)
      setTheme(newTheme)
    },
    isDarkMode,
    toggleDarkMode: (checked: boolean) => {
      localStorage.setItem(`${storageKey}-mode`, String(checked))
      setIsDarkMode(checked)
    }
  }

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  )
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext)

  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider")

  return context
}
