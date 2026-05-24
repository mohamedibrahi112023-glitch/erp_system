import React from 'react';
import { Card, Button, Input } from '../components/common/FormElements';
import { Save, Building2, Lock, Globe } from 'lucide-react';

export const SettingsPage = () => {
  const [settings, setSettings] = React.useState({
    companyName: 'Premium Retail Corp',
    email: 'info@retailcorp.com',
    phone: '+1-555-0100',
    currency: 'USD',
    taxRate: '15',
    language: 'en'
  });

  const handleChange = (field, value) => {
    setSettings({ ...settings, [field]: value });
  };

  const handleSave = () => {
    console.log('Settings saved:', settings);
  };

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Settings</h1>
        <p className="text-gray-600 dark:text-gray-400">Manage your system configuration and preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sidebar */}
        <div className="space-y-2">
          <button className="w-full text-left px-4 py-2 rounded-lg bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400">
            <Building2 className="w-4 h-4 inline mr-2" />
            Company
          </button>
          <button className="w-full text-left px-4 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
            <Globe className="w-4 h-4 inline mr-2" />
            Localization
          </button>
          <button className="w-full text-left px-4 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
            <Lock className="w-4 h-4 inline mr-2" />
            Security
          </button>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-2">
          <Card>
            <h3 className="text-lg font-semibold mb-6">Company Settings</h3>

            <div className="space-y-4">
              <Input
                label="Company Name"
                value={settings.companyName}
                onChange={(e) => handleChange('companyName', e.target.value)}
              />

              <Input
                label="Email Address"
                type="email"
                value={settings.email}
                onChange={(e) => handleChange('email', e.target.value)}
              />

              <Input
                label="Phone Number"
                value={settings.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
              />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Currency</label>
                  <select
                    value={settings.currency}
                    onChange={(e) => handleChange('currency', e.target.value)}
                    className="input-field"
                  >
                    <option value="USD">USD - US Dollar</option>
                    <option value="EUR">EUR - Euro</option>
                    <option value="GBP">GBP - British Pound</option>
                    <option value="SAR">SAR - Saudi Riyal</option>
                    <option value="AED">AED - UAE Dirham</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Tax Rate (%)</label>
                  <input
                    type="number"
                    value={settings.taxRate}
                    onChange={(e) => handleChange('taxRate', e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Language</label>
                <select
                  value={settings.language}
                  onChange={(e) => handleChange('language', e.target.value)}
                  className="input-field"
                >
                  <option value="en">English</option>
                  <option value="ar">Arabic</option>
                </select>
              </div>

              <div className="pt-4 flex gap-2">
                <Button onClick={handleSave} variant="primary">
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
                <Button variant="secondary">Cancel</Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
