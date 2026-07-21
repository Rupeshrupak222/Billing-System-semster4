import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';

const customers = [
  { name: 'Rajesh Enterprises', amount: 450000, orders: 45 },
  { name: 'Sharma Trading Co.', amount: 380000, orders: 38 },
  { name: 'Patel Industries', amount: 320000, orders: 32 },
  { name: 'Gupta Electronics', amount: 280000, orders: 28 },
  { name: 'Kumar & Sons', amount: 250000, orders: 25 },
];

export default function TopCustomers() {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Top Customers</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {customers.map((customer, index) => (
            <div key={customer.name} className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-violet-600 text-sm font-bold flex-shrink-0">
                {index + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{customer.name}</p>
                <p className="text-xs text-muted-foreground">{customer.orders} orders</p>
              </div>
              <p className="text-sm font-semibold">{formatCurrency(customer.amount)}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
