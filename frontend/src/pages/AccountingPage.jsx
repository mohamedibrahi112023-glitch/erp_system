import React, { useEffect, useState } from 'react';
import { accountingAPI } from '../api/apiClient';
import { StatCard } from '../components/common/DataDisplay';
import { Button, Card } from '../components/common/FormElements';
import { BarChart, LineChart, TrendingUp } from 'lucide-react';
import { RevenueChart } from '../components/charts/Charts';
import { useAsync } from '../hooks/useAsync';

export const AccountingPage = () => {
  const { data: dashboard, execute: fetchDashboard } = useAsync(
    accountingAPI.getDashboard
  );
  const { data: plReport, execute: fetchPL } = useAsync(
    accountingAPI.getPLReport
  );

  useEffect(() => {
    fetchDashboard();
    fetchPL();
  }, []);

  const chartData = [
    { month: 'Jan', revenue: 4000, cost: 2400 },
    { month: 'Feb', revenue: 3000, cost: 1398 },
    { month: 'Mar', revenue: 2000, cost: 9800 },
    { month: 'Apr', revenue: 2780, cost: 3908 },
    { month: 'May', revenue: 1890, cost: 4800 },
    { month: 'Jun', revenue: 2390, cost: 3800 }
  ];

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Accounting Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400">Financial overview and reporting</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          label="Total Revenue"
          value={`$${plReport?.revenues?.toLocaleString() || 0}`}
          icon={TrendingUp}
          color="green"
        />
        <StatCard
          label="Total Expenses"
          value={`$${plReport?.expenses?.toLocaleString() || 0}`}
          icon={TrendingUp}
          color="red"
        />
        <StatCard
          label="Net Income"
          value={`$${plReport?.netIncome?.toLocaleString() || 0}`}
          icon={BarChart}
          color="blue"
        />
        <StatCard
          label="Total Assets"
          value={`$${dashboard?.totalAssets?.toLocaleString() || 0}`}
          icon={LineChart}
          color="yellow"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-lg font-semibold mb-4">Revenue Trend</h3>
          <RevenueChart data={chartData} />
        </Card>

        <Card>
          <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <Button variant="secondary" className="w-full">
              Create Journal Entry
            </Button>
            <Button variant="secondary" className="w-full">
              View Chart of Accounts
            </Button>
            <Button variant="secondary" className="w-full">
              Generate Financial Report
            </Button>
            <Button variant="secondary" className="w-full">
              Export P&L Statement
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AccountingPage;
