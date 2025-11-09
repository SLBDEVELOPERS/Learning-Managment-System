export default function FormField({ label, children }) {
    return (
        <label className="block mb-3">
            <div className="text-sm text-gray-600 mb-1">{label}</div>
            {children}
        </label>
    )
}