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
    <Card className="anime-card h-full border-white/20 bg-gradient-to-br from-white/15 to-white/5 shadow-2xl backdrop-blur-xl dark:bg-gray-800/90 dark:border-gray-700">
      <CardHeader className="border-b border-white/10 px-5 py-4 dark:border-gray-700">
        <CardTitle className="text-sm font-semibold text-gray-800 dark:text-gray-100">Top Customers</CardTitle>
      </CardHeader>
      <CardContent className="p-5">
        <div className="space-y-4">
          {customers.map((customer, index) => (
            <div key={customer.name} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 dark:hover:bg-gray-700/30 transition-colors duration-200">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-orange-700 text-white text-sm font-bold flex-shrink-0">
                {index + 1}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-semibold text-gray-800 dark:text-gray-200 truncate">{customer.name}</p>
                <p className="text-[11px] text-gray-400 dark:text-gray-400">{customer.orders} orders</p>
              </div>
              <p className="text-[13px] font-bold text-gray-900 dark:text-gray-100">{formatCurrency(customer.amount)}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
