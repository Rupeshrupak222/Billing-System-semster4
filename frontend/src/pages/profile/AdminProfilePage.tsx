import { useState } from 'react';
import { User, Mail, Phone, Building2, Shield, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/context/AuthContext';
import { toast } from '@/hooks/use-toast';
import api from '@/lib/api';

export default function AdminProfilePage() {
  const { user } = useAuth();
  const [editing, setEditing]   = useState(false);
  const [name, setName]         = useState(user?.name ?? '');
  const [phone, setPhone]       = useState('');
  const [saving, setSaving]     = useState(false);

  const handleSave = async () => {
    if (!name.trim()) { toast({ title: 'Name is required', variant: 'destructive' }); return; }
    try {
      setSaving(true);
      await api.put('/auth/profile', { name, phone: phone || undefined });
      toast({ title: 'Profile updated!' });
      setEditing(false);
    } catch (err: any) {
      toast({ title: 'Failed to update', description: err?.response?.data?.message ?? 'Please try again.', variant: 'destructive' });
    } finally { setSaving(false); }
  };

  const roleLabel = (role?: string) => {
    if (!role) return 'Admin';
    const map: Record<string, string> = { EMPLOYEE: 'Employee', STAFF: 'Staff', OWNER: 'Owner', ADMIN: 'Admin' };
    return map[role] ?? role;
  };

  return (
    <div className="space-y-6 w-full">
      <div>
        <h1 className="text-2xl font-bold">My Profile</h1>
        <p className="text-muted-foreground">View and update your profile information</p>
      </div>

      {/* Avatar + role card - full width */}
      <Card>
        <CardContent className="p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-center gap-4 text-center sm:text-left">
            <div className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-adyapan text-white text-xl sm:text-2xl font-bold shrink-0">
              {user?.name?.charAt(0).toUpperCase() ?? 'A'}
            </div>
            <div className="min-w-0">
              <p className="text-lg sm:text-xl font-semibold break-words">{user?.name}</p>
              <p className="text-sm text-muted-foreground break-words">{user?.email}</p>
              <div className="mt-1 flex items-center justify-center sm:justify-start gap-1.5">
                <Shield size={12} className="text-adyapan shrink-0" />
                <span className="text-xs font-medium text-adyapan">{roleLabel(user?.role)}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Desktop: 2-column grid for Details + Permissions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Details */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base">Personal Information</CardTitle>
            {!editing && (
              <Button variant="outline" size="sm" onClick={() => setEditing(true)}>Edit</Button>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            {editing ? (
              <>
                <div className="space-y-2">
                  <Label>Full Name *</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 9876543210" />
                </div>
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <Button variant="outline" onClick={() => setEditing(false)} disabled={saving} className="w-full sm:w-auto">Cancel</Button>
                  <Button className="bg-adyapan hover:bg-adyapan-600 w-full sm:w-auto" onClick={handleSave} disabled={saving}>
                    {saving ? <><Loader2 size={14} className="mr-2 animate-spin" />Saving…</> : 'Save Changes'}
                  </Button>
                </div>
              </>
            ) : (
              <dl className="space-y-3">
                {[
                  { icon: User,      label: 'Name',    value: user?.name     ?? '—' },
                  { icon: Mail,      label: 'Email',   value: user?.email    ?? '—' },
                  { icon: Shield,    label: 'Role',    value: roleLabel(user?.role) },
                  { icon: Building2, label: 'Company', value: user?.companyId ? 'Adyapan Edutech Pvt Ltd' : '—' },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted">
                      <Icon size={14} className="text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">{label}</p>
                      <p className="text-sm font-medium">{value}</p>
                    </div>
                  </div>
                ))}
              </dl>
            )}
          </CardContent>
        </Card>

        {/* Permissions */}
        <Card>
          <CardHeader><CardTitle className="text-base">Your Permissions</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {[
                { label: 'View Dashboard',     allowed: true  },
                { label: 'Manage Customers',   allowed: true  },
                { label: 'Manage Products',    allowed: true  },
                { label: 'Create Invoices',    allowed: true  },
                { label: 'Delete Invoices',    allowed: true  },
                { label: 'View Reports',      allowed: true  },
                { label: 'Manage Staff',      allowed: true  },
                { label: 'Manage Inventory',  allowed: true  },
                { label: 'Manage Expenses',   allowed: true  },
                { label: 'Change Settings',    allowed: true  },
              ].map((perm) => (
                <div key={perm.label} className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm ${perm.allowed ? 'bg-green-50 text-green-700 dark:bg-green-900/20' : 'bg-red-50 text-red-600 dark:bg-red-900/20'}`}>
                  <span>{perm.allowed ? '✔' : '✘'}</span>
                  <span>{perm.label}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

