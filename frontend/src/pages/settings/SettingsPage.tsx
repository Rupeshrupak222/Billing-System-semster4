import { useState } from 'react';
import { Save, Building2, FileText, CreditCard, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

const tabs = [
  { id: 'company',  label: 'Company',  icon: Building2 },
  { id: 'invoice',  label: 'Invoice',  icon: FileText },
  { id: 'payment',  label: 'Payment',  icon: CreditCard },
  { id: 'security', label: 'Security', icon: Shield },
];

const inputCls = 'border-gray-200 bg-gray-50 focus-visible:ring-orange-400 focus-visible:border-orange-400';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('company');

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500">Manage your billing system preferences</p>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1 border-b border-gray-200">
        {tabs.map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`relative flex items-center gap-2 pb-2.5 pr-5 text-[13px] font-semibold transition-colors ${
              activeTab === tab.id ? 'text-orange-700' : 'text-gray-400 hover:text-gray-600'
            }`}>
            <tab.icon size={14} />
            {tab.label}
            {activeTab === tab.id && <span className="absolute bottom-0 left-0 right-5 h-0.5 bg-orange-600 rounded-full" />}
          </button>
        ))}
      </div>

      {activeTab === 'company' && (
        <Card className="border-gray-100 bg-white shadow-sm">
          <CardHeader className="border-b border-gray-100 px-5 py-4">
            <CardTitle className="text-sm font-semibold text-gray-800">Company Details</CardTitle>
            <CardDescription className="text-xs text-gray-400">Update your company information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="companyName">Company Name</Label>
                <Input id="companyName" defaultValue="Adyapan Edutech Pvt Ltd" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="gstNumber">GST Number</Label>
                <Input id="gstNumber" defaultValue="36ABCDE1234F1Z5" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" defaultValue="+91 8179124566" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="companyEmail">Email</Label>
                <Input id="companyEmail" defaultValue="support@adyapan.com" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input id="address" defaultValue="Sattva Magnus, Sabza Colony, Toli Chowki, Hyderabad, Telangana 500008" />
            </div>
            <div className="space-y-1.5"><Label className="text-xs font-medium text-gray-600">Address</Label><Input className={inputCls} defaultValue="123 Tech Park, Bangalore, Karnataka 560001" /></div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input id="city" defaultValue="Hyderabad" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="state">State</Label>
                <Input id="state" defaultValue="Telangana" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pincode">Pincode</Label>
                <Input id="pincode" defaultValue="560001" />
              </div>
            </div>
            <Button className="h-9 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700"><Save size={14} className="mr-1.5" />Save Changes</Button>
          </CardContent>
        </Card>
      )}

      {activeTab === 'invoice' && (
        <Card className="border-gray-100 bg-white shadow-sm">
          <CardHeader className="border-b border-gray-100 px-5 py-4">
            <CardTitle className="text-sm font-semibold text-gray-800">Invoice Settings</CardTitle>
            <CardDescription className="text-xs text-gray-400">Configure invoice numbering and templates</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5"><Label className="text-xs font-medium text-gray-600">Invoice Prefix</Label><Input className={inputCls} defaultValue="INV" /></div>
              <div className="space-y-1.5"><Label className="text-xs font-medium text-gray-600">Next Invoice Number</Label><Input className={inputCls} defaultValue="1235" /></div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5"><Label className="text-xs font-medium text-gray-600">Default GST %</Label><Input className={inputCls} type="number" defaultValue="18" /></div>
              <div className="space-y-1.5"><Label className="text-xs font-medium text-gray-600">Payment Due Days</Label><Input className={inputCls} type="number" defaultValue="30" /></div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-gray-600">Default Terms & Conditions</Label>
              <textarea className="flex min-h-[80px] w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" defaultValue="Payment is due within 30 days." />
            </div>
            <Button className="h-9 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700"><Save size={14} className="mr-1.5" />Save Changes</Button>
          </CardContent>
        </Card>
      )}

      {activeTab === 'payment' && (
        <Card className="border-gray-100 bg-white shadow-sm">
          <CardHeader className="border-b border-gray-100 px-5 py-4">
            <CardTitle className="text-sm font-semibold text-gray-800">Payment Gateway</CardTitle>
            <CardDescription className="text-xs text-gray-400">Configure Razorpay and bank details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5"><Label className="text-xs font-medium text-gray-600">Razorpay Key ID</Label><Input className={inputCls} placeholder="rzp_live_xxxxxxxxxx" /></div>
              <div className="space-y-1.5"><Label className="text-xs font-medium text-gray-600">Razorpay Secret</Label><Input className={inputCls} type="password" placeholder="••••••••" /></div>
            </div>
            <div className="space-y-1.5"><Label className="text-xs font-medium text-gray-600">UPI ID</Label><Input className={inputCls} placeholder="business@upi" /></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5"><Label className="text-xs font-medium text-gray-600">Bank Name</Label><Input className={inputCls} placeholder="State Bank of India" /></div>
              <div className="space-y-1.5"><Label className="text-xs font-medium text-gray-600">Account Number</Label><Input className={inputCls} placeholder="1234567890" /></div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5"><Label className="text-xs font-medium text-gray-600">IFSC Code</Label><Input className={inputCls} placeholder="SBIN0001234" /></div>
              <div className="space-y-1.5"><Label className="text-xs font-medium text-gray-600">Branch</Label><Input className={inputCls} placeholder="Main Branch" /></div>
            </div>
            <Button className="h-9 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700"><Save size={14} className="mr-1.5" />Save Changes</Button>
          </CardContent>
        </Card>
      )}

      {activeTab === 'security' && (
        <Card className="border-gray-100 bg-white shadow-sm">
          <CardHeader className="border-b border-gray-100 px-5 py-4">
            <CardTitle className="text-sm font-semibold text-gray-800">Security Settings</CardTitle>
            <CardDescription className="text-xs text-gray-400">Manage access and security preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 p-5">
            <div className="space-y-1.5"><Label className="text-xs font-medium text-gray-600">Current Password</Label><Input className={inputCls} type="password" /></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5"><Label className="text-xs font-medium text-gray-600">New Password</Label><Input className={inputCls} type="password" /></div>
              <div className="space-y-1.5"><Label className="text-xs font-medium text-gray-600">Confirm New Password</Label><Input className={inputCls} type="password" /></div>
            </div>
            <Button className="h-9 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700"><Save size={14} className="mr-1.5" />Update Password</Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
