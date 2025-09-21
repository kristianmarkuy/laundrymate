
interface PageHeaderProps {
    headerLabel: string;
    subHeaderLabel?: string;
}

export default function PageHeader({ headerLabel, subHeaderLabel }: PageHeaderProps) {

    return (
        <>
            <header className="p-4 bg-gray-50 sticky top-0 z-10">
                <h2 className="text-xl font-bold text-gray-900">
                    {headerLabel}
                </h2>
                <p className="text-gray-600 text-sm">{subHeaderLabel}</p>
            </header>
        </>

    );
}