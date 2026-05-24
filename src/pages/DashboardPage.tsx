import { useProductStore } from '@/stores/productStore';
import { useCustomerStore } from '@/stores/customerStore';
import { useInvoiceStore } from '@/stores/invoiceStore';
import { useSupplierStore } from '@/stores/supplierStore';
import StatsCard from '@/components/dashboard/StatsCard';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import {
  TrendingUp,
  FileText,
  Package,
  Users,
  AlertTriangle,
  ArrowUpLeft,
} from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function DashboardPage() {
  const { products } = useProductStore();
  const { customers } = useCustomerStore();
  const { saleInvoices } = useInvoiceStore();
  const { suppliers } = useSupplierStore();

  // Calculate stats
  const todaySales = saleInvoices
    .filter((inv) => inv.date === '2025-04-12' && inv.status === 'paid')
    .reduce((sum, inv) => sum + inv.total, 0);

  const todayInvoicesCount = saleInvoices.filter((inv) => inv.date === '2025-04-12').length;
  const totalProducts = products.length;
  const lowStockProducts = products.filter((p) => p.status === 'low').length;
  const outOfStockProducts = products.filter((p) => p.status === 'out').length;
  const totalCustomers = customers.length;
  void suppliers;
  const pendingInvoices = saleInvoices.filter((inv) => inv.status === 'pending').length;

  // Top products
  const productSales: Record<string, { name: string; total: number; qty: number }> = {};
  saleInvoices.forEach((inv) => {
    inv.items.forEach((item) => {
      if (!productSales[item.productId]) {
        productSales[item.productId] = { name: item.productName, total: 0, qty: 0 };
      }
      productSales[item.productId].total += item.total;
      productSales[item.productId].qty += item.quantity;
    });
  });
  const topProducts = Object.values(productSales)
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  // Chart data - Sales by day
  const salesByDay: Record<string, number> = {};
  const days = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
  days.forEach((d) => (salesByDay[d] = 0));

  const dateMap: Record<string, string> = {
    '2025-04-06': 'الأحد',
    '2025-04-07': 'الاثنين',
    '2025-04-08': 'الثلاثاء',
    '2025-04-09': 'الأربعاء',
    '2025-04-10': 'الخميس',
    '2025-04-11': 'الجمعة',
    '2025-04-12': 'السبت',
  };

  saleInvoices.forEach((inv) => {
    const day = dateMap[inv.date];
    if (day) salesByDay[day] += inv.total;
  });

  const lineChartData = {
    labels: days,
    datasets: [
      {
        label: 'المبيعات',
        data: days.map((d) => salesByDay[d]),
        borderColor: '#2B6CB0',
        backgroundColor: 'rgba(43, 108, 176, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#2B6CB0',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
      },
    ],
  };

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1A202C',
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (context: any) => `${context.parsed.y.toFixed(2)} ر.س`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: '#E2E8F0' },
        ticks: {
          callback: (value: any) => `${value} ر.س`,
          font: { family: 'Cairo', size: 11 },
        },
      },
      x: {
        grid: { display: false },
        ticks: { font: { family: 'Cairo', size: 11 } },
      },
    },
  };

  // Category distribution
  const categoryData: Record<string, number> = {};
  saleInvoices.forEach((inv) => {
    inv.items.forEach((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (product) {
        categoryData[product.category] = (categoryData[product.category] || 0) + item.total;
      }
    });
  });

  const doughnutData = {
    labels: Object.keys(categoryData),
    datasets: [
      {
        data: Object.values(categoryData),
        backgroundColor: ['#2B6CB0', '#38A169', '#D69E2E', '#E53E3E', '#805AD5', '#319795'],
        borderWidth: 0,
      },
    ],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          padding: 16,
          font: { family: 'Cairo', size: 11 },
          usePointStyle: true,
        },
      },
      tooltip: {
        backgroundColor: '#1A202C',
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (context: any) => `${context.label}: ${context.parsed.toFixed(2)} ر.س`,
        },
      },
    },
  };

  // Payment methods bar chart
  const paymentData: Record<string, number> = { cash: 0, card: 0, credit: 0 };
  const paymentLabels: Record<string, string> = { cash: 'نقدي', card: 'بطاقة', credit: 'آجل' };
  saleInvoices.forEach((inv) => {
    paymentData[inv.paymentMethod] += inv.total;
  });

  const barData = {
    labels: Object.keys(paymentData).map((k) => paymentLabels[k]),
    datasets: [
      {
        label: 'المبيعات',
        data: Object.values(paymentData),
        backgroundColor: ['#2B6CB0', '#38A169', '#D69E2E'],
        borderRadius: 8,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1A202C',
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (context: any) => `${context.parsed.y.toFixed(2)} ر.س`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: '#E2E8F0' },
        ticks: {
          callback: (value: any) => `${value} ر.س`,
          font: { family: 'Cairo', size: 11 },
        },
      },
      x: {
        grid: { display: false },
        ticks: { font: { family: 'Cairo', size: 11 } },
      },
    },
  };

  // Recent activity
  const recentActivity = saleInvoices.slice(-5).reverse();

  return (
    <div className="space-y-6" style={{ direction: 'rtl' }}>
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="مبيعات اليوم"
          value={`${todaySales.toFixed(2)} ر.س`}
          icon={<TrendingUp size={24} />}
          trend={12.5}
          trendLabel="مقارنة بالأمس"
          color="green"
        />
        <StatsCard
          title="فواتير اليوم"
          value={todayInvoicesCount.toString()}
          icon={<FileText size={24} />}
          trend={8.2}
          trendLabel="مقارنة بالأمس"
          color="blue"
        />
        <StatsCard
          title="إجمالي المنتجات"
          value={totalProducts.toString()}
          icon={<Package size={24} />}
          color="purple"
        />
        <StatsCard
          title="العملاء"
          value={totalCustomers.toString()}
          icon={<Users size={24} />}
          color="yellow"
        />
      </div>

      {/* Warning cards */}
      {(lowStockProducts > 0 || outOfStockProducts > 0 || pendingInvoices > 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {lowStockProducts > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-center gap-3">
              <AlertTriangle size={20} className="text-yellow-600 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-yellow-800">تنبيه مخزون منخفض</p>
                <p className="text-xs text-yellow-600">{lowStockProducts} منتج وصل للحد الأدنى</p>
              </div>
              <ArrowUpLeft size={16} className="text-yellow-500 mr-auto" />
            </div>
          )}
          {outOfStockProducts > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
              <AlertTriangle size={20} className="text-red-600 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-red-800">منتجات نفذت من المخزن</p>
                <p className="text-xs text-red-600">{outOfStockProducts} منتج غير متوفر</p>
              </div>
              <ArrowUpLeft size={16} className="text-red-500 mr-auto" />
            </div>
          )}
          {pendingInvoices > 0 && (
            <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 flex items-center gap-3">
              <FileText size={20} className="text-orange-600 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-orange-800">فواتير معلقة</p>
                <p className="text-xs text-orange-600">{pendingInvoices} فاتورة بيع معلقة</p>
              </div>
              <ArrowUpLeft size={16} className="text-orange-500 mr-auto" />
            </div>
          )}
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Line Chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">حركة المبيعات الأسبوعية</h3>
          <div className="h-72">
            <Line data={lineChartData} options={lineChartOptions} />
          </div>
        </div>

        {/* Doughnut Chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">توزيع المبيعات حسب التصنيف</h3>
          <div className="h-72">
            <Doughnut data={doughnutData} options={doughnutOptions} />
          </div>
        </div>
      </div>

      {/* Second Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Methods Bar Chart */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">المبيعات حسب طريقة الدفع</h3>
          <div className="h-64">
            <Bar data={barData} options={barOptions} />
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">المنتجات الأكثر مبيعًا</h3>
          <div className="space-y-3">
            {topProducts.map((product, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-[#2B6CB0] to-[#1A4A7A] rounded-lg flex items-center justify-center text-white text-sm font-bold">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-gray-800">{product.name}</p>
                    <p className="text-sm font-bold text-[#2B6CB0]">{product.total.toFixed(2)} ر.س</p>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-xs text-gray-500">{product.qty} قطعة</p>
                    <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-l from-[#2B6CB0] to-[#3182CE] rounded-full"
                        style={{ width: `${Math.min((product.total / topProducts[0].total) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4">آخر الفواتير</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="py-3 px-4 text-sm font-semibold text-gray-600">رقم الفاتورة</th>
                <th className="py-3 px-4 text-sm font-semibold text-gray-600">العميل</th>
                <th className="py-3 px-4 text-sm font-semibold text-gray-600">التاريخ</th>
                <th className="py-3 px-4 text-sm font-semibold text-gray-600">المنتجات</th>
                <th className="py-3 px-4 text-sm font-semibold text-gray-600">المبلغ</th>
                <th className="py-3 px-4 text-sm font-semibold text-gray-600">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentActivity.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-3 px-4 text-sm font-semibold text-[#2B6CB0]">{invoice.invoiceNumber}</td>
                  <td className="py-3 px-4 text-sm text-gray-700">{invoice.customerName}</td>
                  <td className="py-3 px-4 text-sm text-gray-500">{invoice.date}</td>
                  <td className="py-3 px-4 text-sm text-gray-600">{invoice.items.length} منتج</td>
                  <td className="py-3 px-4 text-sm font-bold text-gray-800">{invoice.total.toFixed(2)} ر.س</td>
                  <td className="py-3 px-4">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                      invoice.status === 'paid'
                        ? 'bg-green-100 text-green-700'
                        : invoice.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {invoice.status === 'paid' ? 'مدفوعة' : invoice.status === 'pending' ? 'معلقة' : 'ملغاة'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
