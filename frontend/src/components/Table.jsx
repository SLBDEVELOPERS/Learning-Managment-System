export default function Table({ columns = [], rows = [] }) {
    return (
        <div className="overflow-x-auto bg-white rounded-lg shadow-sm border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gradient-to-r from-blue-50 to-indigo-50">
                    <tr>
                        {columns.map(c => (
                            <th 
                                key={c.key} 
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                            >
                                {c.label}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {rows.map((r, i) => (
                        <tr key={i} className="hover:bg-blue-50 transition-colors">
                            {columns.map(c => (
                                <td 
                                    key={c.key} 
                                    className="px-6 py-4 whitespace-nowrap text-sm text-gray-900"
                                >
                                    {c.render ? c.render(r) : r[c.key]}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}