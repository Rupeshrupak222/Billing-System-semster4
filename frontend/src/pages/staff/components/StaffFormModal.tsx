import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { userApi } from '@/lib/api';

const staffSchema = z.object({
  name:     z.string().min(2, 'Name is required'),
  email:    z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone:    z.string().optional(),
  role:     z.string().default('EMPLOYEE'),
});
type StaffForm = z.infer<typeof staffSchema>;

interface StaffFormModalProps {
  onClose: () => void;
  onSaved: () => void;
}

const labelCls = 'text-xs font-medium text-gray-600 dark:text-gray-400';
const inputCls = 'border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800/50 focus-visible:ring-orange-400 focus-visible:border-orange-400';

export default function StaffFormModal({ onClose, onSaved }: StaffFormModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm<StaffForm>({
    resolver: zodResolver(staffSchema),
    defaultValues: {
      role: 'EMPLOYEE',
    },
  });

  const onSubmit = async (data: StaffForm) => {
    setError('');
    try {
      setSubmitting(true);
      await userApi.create({
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone || undefined,
        role: data.role,
      });
      onSaved();
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Failed to add staff. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-lg rounded-lg bg-white dark:bg-gray-800 p-6 shadow-xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Add New Staff</h2>
          <button onClick={onClose} className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label className={labelCls}>Full Name *</Label>
            <Input className={inputCls} {...register('name')} placeholder="John Doe" />
            {errors.name && <p className="text-[11px] text-red-500">{errors.name.message}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className={labelCls}>Email *</Label>
              <Input className={inputCls} type="email" {...register('email')} placeholder="staff@example.com" />
              {errors.email && <p className="text-[11px] text-red-500">{errors.email.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label className={labelCls}>Password *</Label>
              <Input className={inputCls} type="password" {...register('password')} placeholder="Min 6 characters" />
              {errors.password && <p className="text-[11px] text-red-500">{errors.password.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className={labelCls}>Phone</Label>
              <Input className={inputCls} {...register('phone')} placeholder="9876543210" />
            </div>
            <div className="space-y-1.5">
              <Label className={labelCls}>Role</Label>
              <select
                {...register('role')}
                className="flex h-10 w-full rounded-md border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-800/50 dark:text-gray-200 px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2"
              >
                <option value="EMPLOYEE">Employee</option>
                <option value="STAFF">Staff</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
          </div>

          {error && (
            <p className="text-sm text-destructive bg-destructive/10 rounded-md px-3 py-2">{error}</p>
          )}

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1" disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1 bg-adyapan hover:bg-adyapan-600" disabled={submitting}>
              {submitting
                ? <><Loader2 size={14} className="mr-2 animate-spin" />Saving...</>
                : 'Add Staff'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

