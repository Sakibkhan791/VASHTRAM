import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useThemeStore = create(
  persist(
    (set, get) => ({
      // Default to dark mode
      isDarkMode: true,
      
      // Toggle theme
      toggleTheme: () => {
        const newMode = !get().isDarkMode
        set({ isDarkMode: newMode })
        
        // Apply to document
        if (newMode) {
          document.documentElement.classList.add('dark')
          document.documentElement.classList.remove('light')
        } else {
          document.documentElement.classList.add('light')
          document.documentElement.classList.remove('dark')
        }
      },
      
      // Set specific mode
      setDarkMode: (value) => {
        set({ isDarkMode: value })
        
        if (value) {
          document.documentElement.classList.add('dark')
          document.documentElement.classList.remove('light')
        } else {
          document.documentElement.classList.add('light')
          document.documentElement.classList.remove('dark')
        }
      },
      
      // Initialize theme on app load
      initTheme: () => {
        const isDark = get().isDarkMode
        if (isDark) {
          document.documentElement.classList.add('dark')
          document.documentElement.classList.remove('light')
        } else {
          document.documentElement.classList.add('light')
          document.documentElement.classList.remove('dark')
        }
      }
    }),
    {
      name: 'vashtram-theme', // localStorage key
    }
  )
)
