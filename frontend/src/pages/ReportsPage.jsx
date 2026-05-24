import React, { useEffect, useState } from 'react';
import { reportsAPI } from '../api/apiClient';
import { Card } from '../components/common/FormElements';
import { Button } from '../components/common/FormElements';
import { SalesChart, RevenueChart } from '../components/charts/Charts';
import { Download, Calendar } from 'lucide-react';

export const ReportsPage = () => {
  const [reportType, setReportType] = useState('sales');
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });

  const chartData = [
    { date: 'Mon', sales: 4000, target: 3000 },
    { date: 'Tue', sales: 3000, target: 3200 },
    { date: 'Wed', sales: 4200, target: 3500 },
    { date: 'Thu', sales: 3500, target: 4000 },
    { date: 'Fri', sales: 5000, target: 4200 },
    { date: 'Sat', sales: 4300, target: 4800 },
    { date: 'Sun', sales: 4800, target: 5000 }
  ];

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Reports</h1>
        <p className="text-gray-600 dark:text-gray-400">Comprehensive business analytics and insights</p>
      </div>

      <Card>
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-2">Report Type</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="input-field"
            >
              <option value="sales">Sales Report</option>
              <option value="inventory">Inventory Report</option>
              <option value="financial">Financial Report</option>
              <option value="purchase">Purchase Report</option>
            </select>
          </div>

          <div className="flex-1">
            <label className="block text-sm font-medium mb-2">Start Date</label>
            <input
              type="date"
              value={dateRange.startDate}
              onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="flex-1">
            <label className="block text-sm font-medium mb-2">End Date</label>
            <input
              type="date"
              value={dateRange.endDate}
              onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
              className="input-field"
            />
          </div>

          <div className="flex items-end">
            <Button variant="primary" className="w-full">
              <Download className="w-4 h-4 mr-2" />
              Export PDF
            </Button>
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="text-lg font-semibold mb-4">Sales Performance</h3>
        <SalesChart data={chartData} />
      </Card>

      <Card>
        <h3 className="text-lg font-semibold mb-4">Revenue Analysis</h3>
        <RevenueChart data={[
          { month: 'Jan', revenue: 40000, cost: 24000 },
          { month: 'Feb', revenue: 30000, cost: 13980 },
          { month: 'Mar', revenue: 20000, cost: 9800 },
          { month: 'Apr', revenue: 27800, cost: 39080 },
          { month: 'May', revenue: 18900, cost: 48000 },
          { month: 'Jun', revenue: 23900, cost: 38000 }
        ]} />
      </Card>
    </div>
  );
};

export default ReportsPage;
