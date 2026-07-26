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

const inputCls = 'border-border bg-background focus-visible:ring-orange-400 focus-visible:border-orange-400';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('company');

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground">Manage your billing system preferences</p>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1 border-b border-border">
        {tabs.map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`relative flex items-center gap-2 pb-2.5 pr-5 text-[13px] font-semibold transition-colors ${
              activeTab === tab.id ? 'text-orange-600 dark:text-orange-400' : 'text-muted-foreground hover:text-foreground'
            }`}>
            <tab.icon size={14} />
            {tab.label}
            {activeTab === tab.id && <span className="absolute bottom-0 left-0 right-5 h-0.5 bg-orange-600 rounded-full" />}
          </button>
        ))}
      </div>

      {activeTab === 'company' && (
        <Card className="border-border bg-card shadow-sm">
          <CardHeader className="border-b border-border px-5 py-4">
            <CardTitle className="text-sm font-semibold text-foreground">Company Details</CardTitle>
            <CardDescription className="text-xs text-muted-foreground">Update your company information</CardDescription>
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
        <Card className="border-border bg-card shadow-sm">
          <CardHeader className="border-b border-border px-5 py-4">
            <CardTitle className="text-sm font-semibold text-foreground">Invoice Settings</CardTitle>
            <CardDescription className="text-xs text-muted-foreground">Configure invoice numbering and templates</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5"><Label className="text-xs font-medium text-muted-foreground">Invoice Prefix</Label><Input className={inputCls} defaultValue="INV" /></div>
              <div className="space-y-1.5"><Label className="text-xs font-medium text-muted-foreground">Next Invoice Number</Label><Input className={inputCls} defaultValue="1235" /></div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5"><Label className="text-xs font-medium text-muted-foreground">Default GST %</Label><Input className={inputCls} type="number" defaultValue="18" /></div>
              <div className="space-y-1.5"><Label className="text-xs font-medium text-muted-foreground">Payment Due Days</Label><Input className={inputCls} type="number" defaultValue="30" /></div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground">Default Terms & Conditions</Label>
              <textarea className="flex min-h-[80px] w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-orange-400" defaultValue="Payment is due within 30 days." />
            </div>
            <Button className="h-9 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700"><Save size={14} className="mr-1.5" />Save Changes</Button>
          </CardContent>
        </Card>
      )}

      {activeTab === 'payment' && (
        <Card className="border-border bg-card shadow-sm">
          <CardHeader className="border-b border-border px-5 py-4">
            <CardTitle className="text-sm font-semibold text-foreground">Payment Gateway</CardTitle>
            <CardDescription className="text-xs text-muted-foreground">Configure Razorpay and bank details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5"><Label className="text-xs font-medium text-muted-foreground">Razorpay Key ID</Label><Input className={inputCls} placeholder="rzp_live_xxxxxxxxxx" /></div>
              <div className="space-y-1.5"><Label className="text-xs font-medium text-muted-foreground">Razorpay Secret</Label><Input className={inputCls} type="password" placeholder="••••••••" /></div>
            </div>
            <div className="space-y-1.5"><Label className="text-xs font-medium text-muted-foreground">UPI ID</Label><Input className={inputCls} placeholder="business@upi" /></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5"><Label className="text-xs font-medium text-muted-foreground">Bank Name</Label><Input className={inputCls} placeholder="State Bank of India" /></div>
              <div className="space-y-1.5"><Label className="text-xs font-medium text-muted-foreground">Account Number</Label><Input className={inputCls} placeholder="1234567890" /></div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5"><Label className="text-xs font-medium text-muted-foreground">IFSC Code</Label><Input className={inputCls} placeholder="SBIN0001234" /></div>
              <div className="space-y-1.5"><Label className="text-xs font-medium text-muted-foreground">Branch</Label><Input className={inputCls} placeholder="Main Branch" /></div>
            </div>
            <Button className="h-9 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700"><Save size={14} className="mr-1.5" />Save Changes</Button>
          </CardContent>
        </Card>
      )}

      {activeTab === 'security' && (
        <Card className="border-border bg-card shadow-sm">
          <CardHeader className="border-b border-border px-5 py-4">
            <CardTitle className="text-sm font-semibold text-foreground">Security Settings</CardTitle>
            <CardDescription className="text-xs text-muted-foreground">Manage access and security preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 p-5">
            <div className="space-y-1.5"><Label className="text-xs font-medium text-muted-foreground">Current Password</Label><Input className={inputCls} type="password" /></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5"><Label className="text-xs font-medium text-muted-foreground">New Password</Label><Input className={inputCls} type="password" /></div>
              <div className="space-y-1.5"><Label className="text-xs font-medium text-muted-foreground">Confirm New Password</Label><Input className={inputCls} type="password" /></div>
            </div>
            <Button className="h-9 text-sm font-semibold text-white bg-orange-600 hover:bg-orange-700"><Save size={14} className="mr-1.5" />Update Password</Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
