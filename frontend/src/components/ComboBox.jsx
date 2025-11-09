import { useEffect, useMemo, useState } from 'react'


/**
* Simple searchable combo box.
* props:
* - options: [{ value:any, label:string }]
* - value: any | ''
* - onChange: (value) => void
* - placeholder?: string
*/
export default function ComboBox({ options = [], value = '', onChange, placeholder = 'Select...' }) {
    const labelMap = useMemo(() => Object.fromEntries(options.map(o => [String(o.value), o.label])), [options])
    const [open, setOpen] = useState(false)
    const [query, setQuery] = useState(value ? (labelMap[String(value)] || '') : '')


    useEffect(() => { setQuery(value ? (labelMap[String(value)] || '') : '') }, [value, labelMap])


    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        if (!q) return options.slice(0, 50)
        return options.filter(o => o.label.toLowerCase().includes(q)).slice(0, 50)
    }, [options, query])


    const pick = (opt) => { onChange?.(opt.value); setQuery(opt.label); setOpen(false) }


    return (
        <div className="relative">
            <input className="input" placeholder={placeholder}
                value={query}
                onChange={e => { setQuery(e.target.value); setOpen(true) }}
                onFocus={() => setOpen(true)}
                onBlur={() => setTimeout(() => setOpen(false), 150)} />
            {open && (
                <div className="absolute z-10 mt-1 w-full rounded-md border border-gray-200 bg-white shadow">
                    <ul className="max-h-60 overflow-auto">
                        {filtered.length === 0 && <li className="px-3 py-2 text-sm text-gray-500">No results</li>}
                        {filtered.map(opt => (
                            <li key={opt.value}
                                className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
                                onMouseDown={() => pick(opt)}>
                                {opt.label}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    )
}