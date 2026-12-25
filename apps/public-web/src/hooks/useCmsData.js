import { useState, useEffect } from 'react'

const API_BASE = '/api'

export const useCmsCollection = (collection, limit = 50) => {
    const [data, setData] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch(`${API_BASE}/${collection}?limit=${limit}&depth=2&t=${Date.now()}`)
                if (res.ok) {
                    const json = await res.json()
                    // Si json.docs existe, mapeamos para sacar la URL de las imágenes si vienen como objetos
                    const cleaned = (json.docs || []).map(doc => ({
                        ...doc,
                        image: doc.image?.url || doc.image
                    }))
                    setData(cleaned)
                }
            } catch (err) {
                console.error(`Error loading ${collection}:`, err)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [collection, limit])

    return { data, loading }
}

export const useCmsGlobal = (slug) => {
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch(`${API_BASE}/globals/${slug}?depth=2&t=${Date.now()}`)
                if (res.ok) {
                    const json = await res.json()
                    setData(json)
                }
            } catch (err) {
                console.error(`Error loading global ${slug}:`, err)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [slug])

    return { data, loading }
}
