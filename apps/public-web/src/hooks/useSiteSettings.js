import { useState, useEffect } from 'react'

export const useSiteSettings = () => {
    const [settings, setSettings] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchSettings = async () => {
            const controller = new AbortController()
            const id = setTimeout(() => controller.abort(), 10000) // 10 second timeout

            try {
                // Fetch direct physical file injected by CMS
                const res = await fetch(`/shared/settings.json?v=${new Date().getTime()}`, {
                    signal: controller.signal
                })
                clearTimeout(id)
                if (res.ok) {
                    const data = await res.json()
                    setSettings(data)
                }
            } catch (err) {
                console.error("Failed to load site settings", err)
            } finally {
                setLoading(false)
            }
        }

        fetchSettings()
    }, [])

    return { settings, loading }
}
