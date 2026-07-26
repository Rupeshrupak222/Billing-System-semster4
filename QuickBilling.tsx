mport { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, Plus, ShoppingCart } from 'lucide-react';
import { productApi, invoiceApi, customerApi } from '@/lib/api'; // Assuming these exist in your api lib
import { toast } from 'sonner';
import { formatCurrency } from '@/lib/utils';

// Define types for the data we'll be working with
interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
}

interface Customer {
  id: string;
  name: string;
}

interface BillItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
}

export const QuickBilling = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [billItems, setBillItems] = useState<BillItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<string | undefined>();
  const [isLoading, setIsLoading] = useState(false);

  // Fetch initial data (products and customers)
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productRes, customerRes] = await Promise.all([
          productApi.getAll({ limit: '1000' }), // Fetch all products
          customerApi.getAll({ limit: '1000' }), // Fetch all customers
        ]);
        setProducts(productRes.data.data || []);
        setCustomers(customerRes.data.data || []);
      } catch (error) {
        toast.error('Failed to load products or customers.');
        console.error(error);
      }
    };
    fetchData();
  }, []);

  const addBillItem = () => {
    // Add a new empty item to the bill
    setBillItems([...billItems, { productId: '', name: '', quantity: 1, price: 0 }]);
  };

  const removeBillItem = (index: number) => {
    setBillItems(billItems.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, newProductId: string) => {
    const product = products.find(p => p.id === newProductId);
    if (product) {
      const newItems = [...billItems];
      newItems[index] = {
        ...newItems[index],
        productId: product.id,
        name: product.name,
        price: product.price,
      };
      setBillItems(newItems);
    }
  };

  const handleQuantityChange = (index: number, quantity: number) => {
    const newItems = [...billItems];
    if (quantity > 0) {
      newItems[index].quantity = quantity;
      setBillItems(newItems);
    }
  };

  const totalAmount = billItems.reduce((total, item) => total + item.price * item.quantity, 0);

  const handleCreateBill = async () => {
    if (billItems.length === 0 || billItems.some(item => !item.productId)) {
      toast.warning('Please add at least one product to the bill.');
      return;
    }
    setIsLoading(true);
    try {
      const invoiceData = {
        customerId: selectedCustomer,
        items: billItems.map(item => ({ productId: item.productId, quantity: item.quantity })),
        status: 'PAID', // Assuming quick bills are paid immediately
        // Add other necessary fields like paymentMethod if required
      };
      await invoiceApi.create(invoiceData);
      toast.success('Bill created successfully!');
      // Reset the form
      setBillItems([]);
      setSelectedCustomer(undefined);
    } catch (error) {
      toast.error('Failed to create bill. Please try again.');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShoppingCart size={20} className="text-violet-600" />
          Quick Billing
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Customer Selection */}
        <Select onValueChange={setSelectedCustomer} value={selectedCustomer}>
          <SelectTrigger>
            <SelectValue placeholder="Select a customer (Optional)" />
          </SelectTrigger>
          <SelectContent>
            {customers.map(customer => (
              <SelectItem key={customer.id} value={customer.id}>{customer.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Bill Items */}
        <div className="space-y-2">
          {billItems.map((item, index) => (
            <div key={index} className="flex items-center gap-2">
              <Select onValueChange={(value) => handleItemChange(index, value)} value={item.productId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Product" />
                </SelectTrigger>
                <SelectContent>
                  {products.map(p => (
                    <SelectItem key={p.id} value={p.id} disabled={billItems.some(bi => bi.productId === p.id)}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                type="number"
                value={item.quantity}
                onChange={(e) => handleQuantityChange(index, parseInt(e.target.value, 10))}
                className="w-20"
                min="1"
              />
              <span className="w-24 text-sm text-gray-600 dark:text-gray-400">{formatCurrency(item.price * item.quantity)}</span>
              <Button variant="ghost" size="icon" onClick={() => removeBillItem(index)} className="text-red-500">
                <X size={16} />
              </Button>
            </div>
          ))}
        </div>

        <Button variant="outline" onClick={addBillItem} className="w-full">
          <Plus size={16} className="mr-2" /> Add Product
        </Button>
      </CardContent>
      <CardFooter className="flex justify-between items-center">
        <div>
          <p className="text-lg font-bold">Total:</p>
          <p className="text-2xl font-extrabold text-violet-700 dark:text-violet-400">{formatCurrency(totalAmount)}</p>
        </div>
        <Button onClick={handleCreateBill} disabled={isLoading || billItems.length === 0}>
          {isLoading ? 'Creating...' : 'Generate Bill'}
        </Button>
      </CardFooter>
    </Card>
  );
};

```

### 2. इसे अपने डैशबोर्ड में जोड़ें

अब, आप इस `QuickBilling` कॉम्पोनेंट को अपने डैशबोर्ड पेज (जैसे `Dashboard.tsx`) में इम्पोर्ट करके इस्तेमाल कर सकते हैं।

**उदाहरण:**
```typescriptreact
// In your Dashboard page component file

import { QuickBilling } from '@/components/dashboard/QuickBilling';

const DashboardPage = () => {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
      {/* ... other dashboard cards ... */}
      <div className="lg:col-span-3">
        <QuickBilling />
      </div>
      {/* ... other dashboard components ... */}
    </div>
  );
};

export default DashboardPage;
```

यह कोड आपके 'Quick Billing' सेक्शन को पूरी तरह से फंक्शनल बना देगा। अब आप प्रोडक्ट जोड़ पाएँगे, उनकी मात्रा बदल पाएँगे, और बिल जेनरेट कर पाएँगे जो सीधे आपके डेटाबेस में सेव होगा।

<!--
[PROMPT_SUGGESTION]इस 'Quick Billing' फॉर्म में कीबोर्ड शॉर्टकट कैसे जोड़ें?[/PROMPT_SUGGESTION]
[PROMPT_SUGGESTION]अब साइडबार को भी इसी कलर थीम से मैच करने के लिए अपडेट करो।[/PROMPT_SUGGESTION]
-->
