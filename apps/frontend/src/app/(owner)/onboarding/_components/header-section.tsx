export function SectionHeader({ title }: { title: string }) {
    return (
        <div className="border-l-4 border-blue-600 bg-blue-50/60 px-4 py-3">
            <h2 className="font-semibold text-neutral-900">{title}</h2>
        </div>
    )
}