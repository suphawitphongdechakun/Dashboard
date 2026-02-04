import React from 'react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  LineChart, Line
} from 'recharts';

// Eco-friendly color palette
const COLORS = ['#10b981', '#34d399', '#6ee7b7', '#a7f3d0', '#059669', '#047857'];

interface CustomTooltipProps {
    active?: boolean;
    payload?: any[];
    label?: string;
}

const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white p-3 border border-emerald-100 shadow-md rounded-lg">
                <p className="text-sm font-semibold text-gray-700">{label ? `${label}` : ''}</p>
                <p className="text-sm text-emerald-600">
                    {`${payload[0].name}: ${payload[0].value.toLocaleString()}`}
                </p>
            </div>
        );
    }
    return null;
};

export const UsagePieChart: React.FC<{ data: any[] }> = ({ data }) => {
  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            fill="#8884d8"
            paddingAngle={5}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend verticalAlign="bottom" height={36} iconType="circle" />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export const DepartmentBarChart: React.FC<{ data: any[] }> = ({ data }) => {
  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
          <XAxis type="number" hide />
          <YAxis 
            dataKey="name" 
            type="category" 
            width={100} 
            tick={{fontSize: 12, fill: '#4b5563'}} 
            interval={0}
          />
          <Tooltip 
            cursor={{fill: '#ecfdf5'}} 
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
          />
          <Bar dataKey="value" fill="#10b981" radius={[0, 4, 4, 0]} barSize={20} name="Sheets Used" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export const TrendLineChart: React.FC<{ data: any[] }> = ({ data }) => {
  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
          <XAxis 
            dataKey="date" 
            tick={{fontSize: 12, fill: '#9ca3af'}} 
            tickMargin={10}
            minTickGap={30}
          />
          <YAxis 
            tick={{fontSize: 12, fill: '#9ca3af'}} 
            axisLine={false}
            tickLine={false}
          />
          <Tooltip 
             contentStyle={{ borderRadius: '8px', border: '1px solid #d1fae5' }}
          />
          <Line 
            type="monotone" 
            dataKey="sheets" 
            stroke="#059669" 
            strokeWidth={3} 
            dot={{ r: 4, fill: '#059669', strokeWidth: 2, stroke: '#fff' }}
            activeDot={{ r: 6 }}
            name="Annual Usage"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};