import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { UserCog } from 'lucide-react';

export default function StaffManagementPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <UserCog size={24} className="text-adyapan" />
        <h1 className="text-2xl font-bold text-foreground">Staff Management</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Manage Staff Members</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Add, edit, and manage staff members and their access levels.
          </p>
          {/* Staff CRUD will go here */}
        </CardContent>
      </Card>
    </div>
  );
}
