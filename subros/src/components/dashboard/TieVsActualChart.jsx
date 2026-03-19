import React, { useEffect, useState } from 'react';
import {
    ComposedChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';
import Card from '../ui/Card';
import { getTieVsActual } from '../../services/api';

const TieVsActualChart = ({ filters }) => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        setLoading(true);
        setError(null);
        getTieVsActual(filters)
            .then(setData)
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }, [filters.department, filters.section, filters.startDate, filters.endDate]);

    const title = `MP Present vs Required — ${filters?.department || 'All Departments'} / ${filters?.section || 'All Sections'}`;

    return (
        <Card title={title}>
            {loading && <div className="flex items-center justify-center h-full text-sm text-gray-400">Loading…</div>}
            {error  && <div className="flex items-center justify-center h-full text-sm text-red-400">Error: {error}</div>}
            {!loading && !error && (
                <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={data} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                        <CartesianGrid stroke="#f5f5f5" vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                        <YAxis tick={{ fontSize: 10 }} />
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: '10px' }} />
                        <Bar dataKey="required" name="Required" fill="#1e3a8a" barSize={8} />
                        <Bar dataKey="actual"   name="MP Present" fill="#2563eb" barSize={8} />
                    </ComposedChart>
                </ResponsiveContainer>
            )}
        </Card>
    );
};

export default TieVsActualChart;
