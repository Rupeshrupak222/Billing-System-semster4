import { Plus, UserCog } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function StaffManagementPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Staff Management</h1>
          <p className="text-sm text-gray-500">Add and manage staff members and their access</p>
        </div>
        <Button className="h-9 text-sm font-semibold text-white bg-violet-600 hover:bg-violet-700">
          <Plus size={14} className="mr-1.5" /> Add Staff
        </Button>
      </div>

      <Card className="border-gray-100 bg-white shadow-sm">
        <CardHeader className="border-b border-gray-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
              <UserCog size={15} />
            </div>
            <CardTitle className="text-sm font-semibold text-gray-800">Staff Members</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-violet-400 mb-4">
            <UserCog size={28} />
          </div>
          <p className="text-sm text-gray-500">No staff members added yet.</p>
          <p className="text-xs text-gray-400 mt-1">Click "Add Staff" to invite team members.</p>
        </CardContent>
      </Card>
    </div>
  );
}
