import React, { useEffect, useState } from 'react';
import {
    ComposedChart,
    Bar,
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
import { getAbsenteeism } from '../../services/api';

const TARGET = 8; // Absenteeism target % line

const AbsenteeismChart = ({ filters }) => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        setLoading(true);
        setError(null);
        getAbsenteeism(filters)
            .then(setData)
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }, [filters.department, filters.section, filters.startDate, filters.endDate]);

    const title = `Absenteeism Daily — ${filters?.department || 'All Departments'} / ${filters?.section || 'All Sections'}`;

    return (
        <Card title={title}>
            {loading && <div className="flex items-center justify-center h-full text-sm text-gray-400">Loading…</div>}
            {error  && <div className="flex items-center justify-center h-full text-sm text-red-400">Error: {error}</div>}
            {!loading && !error && (
                <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                        <YAxis
                            tick={{ fontSize: 12 }}
                            label={{ value: '%', angle: -90, position: 'insideLeft' }}
                        />
                        <Tooltip formatter={(val) => `${val}%`} />
                        <Legend wrapperStyle={{ fontSize: '12px' }} />
                        <Bar dataKey="absent" fill="#ea580c" name="Absent %" barSize={20}>
                            <LabelList
                                dataKey="absent"
                                position="top"
                                formatter={(val) => `${val}%`}
                                style={{ fontSize: '11px' }}
                            />
                        </Bar>
                        <Line
                            type="monotone"
                            dataKey={() => TARGET}
                            stroke="#2563eb"
                            name={`Target (${TARGET}%)`}
                            dot={false}
                            strokeWidth={2}
                        />
                    </ComposedChart>
                </ResponsiveContainer>
            )}
        </Card>
    );
};

export default AbsenteeismChart;
