import React from 'react';
import { useUI } from '../../context/UIContext';
import { useAuth } from '../../context/AuthContext';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  FileText,
  Settings,
  BarChart3,
  Warehouse,
  TrendingUp,
  Calculator,
  CheckSquare,
  ChevronDown
} from 'lucide-react';

const menuItems = [
  {
    icon: LayoutDashboard,
    label: 'Dashboard',
    path: '/dashboard',
    roles: ['ADMIN', 'MANAGER', 'CASHIER', 'ACCOUNTANT']
  },
  {
    icon: ShoppingCart,
    label: 'Sales',
    path: '/sales',
    roles: ['ADMIN', 'MANAGER', 'CASHIER'],
    submenu: [
      { label: 'Sales Invoices', path: '/sales/invoices' },
      { label: 'POS', path: '/sales/pos' },
      { label: 'Returns', path: '/sales/returns' }
    ]
  },
  {
    icon: CheckSquare,
    label: 'Purchases',
    path: '/purchases',
    roles: ['ADMIN', 'MANAGER'],
    submenu: [
      { label: 'Purchase Orders', path: '/purchases/orders' },
      { label: 'Invoices', path: '/purchases/invoices' },
      { label: 'Returns', path: '/purchases/returns' }
    ]
  },
  {
    icon: Package,
    label: 'Inventory',
    path: '/inventory',
    roles: ['ADMIN', 'MANAGER', 'WAREHOUSE'],
    submenu: [
      { label: 'Products', path: '/inventory/products' },
      { label: 'Categories', path: '/inventory/categories' },
      { label: 'Warehouses', path: '/inventory/warehouses' },
      { label: 'Stock Transfer', path: '/inventory/transfers' }
    ]
  },
  {
    icon: Users,
    label: 'Customers',
    path: '/customers',
    roles: ['ADMIN', 'MANAGER', 'CASHIER']
  },
  {
    icon: TrendingUp,
    label: 'Suppliers',
    path: '/suppliers',
    roles: ['ADMIN', 'MANAGER']
  },
  {
    icon: Calculator,
    label: 'Accounting',
    path: '/accounting',
    roles: ['ADMIN', 'ACCOUNTANT'],
    submenu: [
      { label: 'Dashboard', path: '/accounting/dashboard' },
      { label: 'Chart of Accounts', path: '/accounting/accounts' },
      { label: 'Journal Entries', path: '/accounting/journal' },
      { label: 'Reports', path: '/accounting/reports' }
    ]
  },
  {
    icon: BarChart3,
    label: 'Reports',
    path: '/reports',
    roles: ['ADMIN', 'MANAGER', 'ACCOUNTANT']
  },
  {
    icon: Settings,
    label: 'Settings',
    path: '/settings',
    roles: ['ADMIN']
  }
];

export const Sidebar = () => {
  const { sidebarOpen } = useUI();
  const { user } = useAuth();
  const location = useLocation();
  const [expandedMenu, setExpandedMenu] = React.useState(null);

  const userMenuItems = menuItems.filter(item =>
    item.roles.includes(user?.role)
  );

  return (
    <aside className={`${
      sidebarOpen ? 'w-64' : 'w-20'
    } bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 fixed h-full z-30 transition-all duration-300`}>
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <h2 className={`text-2xl font-bold text-primary-600 ${!sidebarOpen && 'text-center'}`}>
          {sidebarOpen ? 'ERP' : '📦'}
        </h2>
      </div>

      <nav className="p-4 space-y-2 overflow-y-auto h-[calc(100vh-120px)]">
        {userMenuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname.startsWith(item.path);
          const isExpanded = expandedMenu === item.path;

          return (
            <div key={item.path}>
              <button
                onClick={() => setExpandedMenu(isExpanded ? null : item.path)}
                className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {sidebarOpen && (
                  <>
                    <span className="flex-1 text-left">{item.label}</span>
                    {item.submenu && (
                      <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded && 'rotate-180'}`} />
                    )}
                  </>
                )}
              </button>

              {sidebarOpen && item.submenu && isExpanded && (
                <div className="ml-4 mt-2 space-y-1 border-l border-gray-200 dark:border-gray-700 pl-2">
                  {item.submenu.map((subitem) => (
                    <Link
                      key={subitem.path}
                      to={subitem.path}
                      className={`block px-4 py-2 text-sm rounded-lg transition-colors ${
                        location.pathname === subitem.path
                          ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                    >
                      {subitem.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
