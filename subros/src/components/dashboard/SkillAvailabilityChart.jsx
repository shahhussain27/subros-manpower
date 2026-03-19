import React, { useEffect, useState } from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    LabelList,
} from 'recharts';
import Card from '../ui/Card';
import { getSkillLevel } from '../../services/api';

const SkillAvailabilityChart = ({ filters }) => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        setLoading(true);
        setError(null);
        getSkillLevel(filters)
            .then(setData)
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }, [filters.department, filters.section, filters.startDate, filters.endDate]);

    const title = `Skill Level wise Availability — ${filters?.department || 'All Departments'} / ${filters?.section || 'All Sections'}`;

    return (
        <Card title={title}>
            {loading && <div className="flex items-center justify-center h-full text-sm text-gray-400">Loading…</div>}
            {error  && <div className="flex items-center justify-center h-full text-sm text-red-400">Error: {error}</div>}
            {!loading && !error && (
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: '12px', marginTop: '10px' }} />
                        <Bar dataKey="required" name="Required" fill="#1e3a8a" barSize={20}>
                            <LabelList dataKey="required" position="top" style={{ fontSize: '11px' }} />
                        </Bar>
                        <Bar dataKey="actual" name="Actual" fill="#2563eb" barSize={20}>
                            <LabelList dataKey="actual" position="top" style={{ fontSize: '11px' }} />
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            )}
        </Card>
    );
};

export default SkillAvailabilityChart;
