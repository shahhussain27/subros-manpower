import React, { useEffect, useState } from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    LabelList,
} from 'recharts';
import Card from '../ui/Card';
import { getAttrition } from '../../services/api';

const AttritionChart = ({ filters }) => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        setLoading(true);
        setError(null);
        getAttrition(filters)
            .then(setData)
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }, [filters.department, filters.section, filters.startDate, filters.endDate]);

    const title = `Attrition Trend — ${filters?.department || 'All Departments'} / ${filters?.section || 'All Sections'}`;

    return (
        <Card title={title}>
            {loading && <div className="flex items-center justify-center h-full text-sm text-gray-400">Loading…</div>}
            {error  && <div className="flex items-center justify-center h-full text-sm text-red-400">Error: {error}</div>}
            {!loading && !error && (
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                        <YAxis
                            tick={{ fontSize: 12 }}
                            label={{ value: '%', angle: -90, position: 'insideLeft' }}
                        />
                        <Tooltip formatter={(val) => `${val}`} />
                        <Legend wrapperStyle={{ fontSize: '12px' }} />
                        <Line
                            type="monotone"
                            dataKey="target"
                            stroke="#2563eb"
                            name="Target"
                            strokeWidth={2}
                            dot={{ r: 4 }}
                        >
                            <LabelList dataKey="target" position="top" formatter={(val) => `${val}`} style={{ fontSize: '10px' }} />
                        </Line>
                        <Line
                            type="monotone"
                            dataKey="attrition"
                            stroke="#ca8a04"
                            name="Attrition"
                            strokeWidth={2}
                            dot={{ r: 4 }}
                        >
                            <LabelList dataKey="attrition" position="top" formatter={(val) => `${val}`} style={{ fontSize: '10px' }} />
                        </Line>
                    </LineChart>
                </ResponsiveContainer>
            )}
        </Card>
    );
};

export default AttritionChart;
