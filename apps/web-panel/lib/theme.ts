import { defaultPalettes, type EducationLevel, type TenantSettings } from './education-config'

export function applyTenantTheme(educationLevel: EducationLevel, settings?: TenantSettings) {
    // Get colors from tenant settings or use defaults
    const defaultColors = defaultPalettes[educationLevel] || defaultPalettes.SCHOOL
    const customColors = settings

    const primaryVal = customColors?.colors?.primary || customColors?.primaryColor || '#10b981'
    const secondaryVal = customColors?.colors?.secondary || customColors?.secondaryColor || defaultColors.secondary

    const colors = {
        primary: primaryVal,
        secondary: secondaryVal,
        accent: customColors?.colors?.accent || customColors?.accentColor || defaultColors.accent,
        sidebar: customColors?.colors?.sidebar || customColors?.sidebarColor || primaryVal || '#1e293b',
        sidebarText: customColors?.colors?.sidebarText || customColors?.sidebarTextColor || '#ffffff',
    }

    // Apply CSS variables to root
    const root = document.documentElement

    root.style.setProperty('--color-primary', colors.primary)
    root.style.setProperty('--color-secondary', colors.secondary)
    root.style.setProperty('--color-accent', colors.accent)
    root.style.setProperty('--color-sidebar', colors.sidebar)
    root.style.setProperty('--color-sidebar-text', colors.sidebarText)

    // Apply to shadcn primary (HSL format)
    if (colors.primary.startsWith('#')) {
        const hsl = hexToHsl(colors.primary)
        root.style.setProperty('--primary', `${hsl.h} ${hsl.s}% ${hsl.l}%`)
    }
}

function hexToHsl(hex: string) {
    hex = hex.replace('#', '')
    const r = parseInt(hex.substring(0, 2), 16) / 255
    const g = parseInt(hex.substring(2, 4), 16) / 255
    const b = parseInt(hex.substring(4, 6), 16) / 255

    const max = Math.max(r, g, b), min = Math.min(r, g, b)
    let h = 0, s, l = (max + min) / 2

    if (max !== min) {
        const d = max - min
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
        if (max === r) h = (g - b) / d + (g < b ? 6 : 0)
        else if (max === g) h = (b - r) / d + 2
        else if (max === b) h = (r - g) / d + 4
        h /= 6
    } else {
        s = 0
    }

    return {
        h: Math.round(h * 360),
        s: Math.round(s * 100),
        l: Math.round(l * 100)
    }
}
