interface Props {
    allocated: number;
    max: number;
}

const CapacityBar = ({ allocated, max }: Props) => {
    const over = allocated > max;
    const width = max > 0 ? Math.min((allocated / max) * 100, 100) : 0;
    return (
        <div>
            <p className={`text-sm mb-1 ${over ? 'text-red-600 font-semibold' : 'text-gray-600'}`}>
                {allocated}% of {max}% allocated{over && ' (over capacity)'}
            </p>
            <div className="w-full bg-gray-200 rounded h-4 overflow-hidden">
                <div className={`h-4 rounded ${over ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: `${width}%` }} />
            </div>
        </div>
    );
};

export default CapacityBar;
