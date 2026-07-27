import { useState, useEffect, useCallback } from 'react';
import { Plus, UserCog, Loader2, MoreVertical, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { userApi } from '@/lib/api';
import StaffFormModal from './components/StaffFormModal';

interface StaffMember {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

export default function StaffManagementPage() {
  const [showModal, setShowModal] = useState(false);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchStaff = useCallback(async () => {
    try {
      setLoading(true);
      const res = await userApi.getAll();
      const data = res.data?.data ?? res.data ?? [];
      setStaff(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch staff', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  const handleSaved = () => {
    fetchStaff();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Staff Management</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Add and manage staff members and their access</p>
        </div>
        <Button
          onClick={() => setShowModal(true)}
          className="h-9 text-sm font-semibold text-white bg-adyapan hover:bg-adyapan-600"
        >
          <Plus size={14} className="mr-1.5" /> Add Staff
        </Button>
      </div>

      <Card className="border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
        <CardHeader className="border-b border-gray-100 dark:border-gray-700 px-5 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-900/40 text-orange-600 dark:text-orange-400">
              <UserCog size={15} />
            </div>
            <CardTitle className="text-sm font-semibold text-gray-800 dark:text-gray-100">
              Staff Members {!loading && <span className="text-gray-400 dark:text-gray-500 font-normal">({staff.length})</span>}
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-gray-400 dark:text-gray-500 gap-2">
              <Loader2 size={16} className="animate-spin" />
              Loading staff...
            </div>
          ) : staff.length === 0 ? (
            <div className="p-8 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100 dark:bg-orange-900/40 text-orange-400 dark:text-orange-300 mb-4">
                <UserCog size={28} />
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">No staff members added yet.</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Click "Add Staff" to invite team members.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {staff.map((member) => (
                <div key={member.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-100 dark:bg-orange-900/40 text-orange-600 dark:text-orange-400 text-sm font-bold">
                      {member.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800 dark:text-gray-100">{member.name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-gray-400 dark:text-gray-500">{member.email}</span>
                        {member.phone && (
                          <>
                            <span className="text-gray-300 dark:text-gray-600">·</span>
                            <span className="text-xs text-gray-400 dark:text-gray-500">{member.phone}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      member.role === 'ADMIN'
                        ? 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300'
                        : member.role === 'EMPLOYEE'
                        ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300'
                        : 'bg-cyan-100 dark:bg-cyan-900/40 text-cyan-700 dark:text-cyan-300'
                    }`}>
                      {member.role}
                    </span>
                    {member.isActive ? (
                      <span className="flex items-center gap-1 text-[11px] text-green-600 dark:text-green-400 font-medium">
                        <CheckCircle2 size={12} /> Active
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[11px] text-red-500 dark:text-red-400 font-medium">
                        <XCircle size={12} /> Inactive
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {showModal && (
        <StaffFormModal
          onClose={() => setShowModal(false)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
