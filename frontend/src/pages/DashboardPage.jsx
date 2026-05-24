import React, { useEffect, useState } from 'react';
import { dashboardAPI } from '../api/apiClient';
import { StatCard, LoadingSkeleton } from '../components/common/DataDisplay';
import { SalesChart, RevenueChart, ProductDistribution } from '../components/charts/Charts';
import { TrendingUp, ShoppingCart, Package, AlertCircle } from 'lucide-react';
import { Card } from '../components/common/FormElements';

export const DashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await dashboardAPI.getData();
      setData(response);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSkeleton count={6} />;
  }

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
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400">Welcome back! Here's your business overview.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          label="Today Sales"
          value={`$${data?.todaySales?.total.toLocaleString() || 0}`}
          icon={ShoppingCart}
          color="blue"
        />
        <StatCard
          label="Total Orders"
          value={data?.todaySales?.count || 0}
          icon={TrendingUp}
          color="green"
        />
        <StatCard
          label="Purchases"
          value={`$${data?.todayPurchases?.total.toLocaleString() || 0}`}
          icon={Package}
          color="yellow"
        />
        <StatCard
          label="Low Stock Items"
          value={data?.lowStockAlerts?.length || 0}
          icon={AlertCircle}
          color="red"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-lg font-semibold mb-4">Sales Trend</h3>
          <SalesChart data={chartData} />
        </Card>
        <Card>
          <h3 className="text-lg font-semibold mb-4">Product Distribution</h3>
          <ProductDistribution data={[
            { name: 'Electronics', value: 4000 },
            { name: 'Clothing', value: 3000 },
            { name: 'Home & Garden', value: 2000 }
          ]} />
        </Card>
      </div>

      {/* Recent Data */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-lg font-semibold mb-4">Recent Invoices</h3>
          <div className="space-y-3">
            {data?.recentInvoices?.slice(0, 5).map((inv) => (
              <div key={inv.id} className="flex justify-between items-center border-b pb-3 last:border-0">
                <div>
                  <p className="font-medium">{inv.customer.name}</p>
                  <p className="text-sm text-gray-500">{inv.invoiceNumber}</p>
                </div>
                <p className="font-semibold">${inv.totalAmount.toLocaleString()}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold mb-4">Low Stock Alerts</h3>
          <div className="space-y-3">
            {data?.lowStockAlerts?.slice(0, 5).map((product) => (
              <div key={product.id} className="flex justify-between items-center border-b pb-3 last:border-0">
                <div>
                  <p className="font-medium">{product.name}</p>
                  <p className="text-sm text-gray-500">SKU: {product.sku}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-red-600">{product.totalQuantity} units</p>
                  <p className="text-sm text-gray-500">Min: {product.minimumStock}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default DashboardPage;
