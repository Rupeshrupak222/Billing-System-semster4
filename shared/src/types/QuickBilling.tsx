import { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X, Plus, ShoppingCart, ChevronsUpDown, Check } from 'lucide-react';
import { productApi, invoiceApi, customerApi } from '@/lib/api'; // Assuming these exist in your api lib
import { toast } from 'sonner';
import { formatCurrency } from '@/lib/utils';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { cn } from '@/lib/utils';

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
  gstPercent: number;
}

export const QuickBilling = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [billItems, setBillItems] = useState<BillItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<string | undefined>();
  const [isLoading, setIsLoading] = useState(false);
  const quantityInputRefs = useRef<(HTMLInputElement | null)[]>([]);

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

  // Using functional update to avoid 'billItems' in dependency array for better memoization
  const addBillItem = useCallback(() => {
    setBillItems(prevItems => [...prevItems, { productId: '', name: '', quantity: 1, price: 0, gstPercent: 18 }]);
  }, []); // No dependency on billItems now

  // Removed billItems from dependency array as it's not needed with functional update

  const removeBillItem = useCallback((index: number) => {
    setBillItems(prevItems => prevItems.filter((_, i) => i !== index));
  }, []);

  const handleItemChange = useCallback((index: number, newProductId: string) => {
    const product = products.find(p => p.id === newProductId);
    if (product) {
      setBillItems(prevItems => {
        const newItems = [...prevItems];
        newItems[index] = {
          ...newItems[index],
          productId: product.id,
          name: product.name,
          price: product.price,
        };
        return newItems;
      });
      // Focus the quantity input for the new item
      setTimeout(() => quantityInputRefs.current[index]?.focus(), 0);
    }
  }, [products]);

  const handleQuantityChange = useCallback((index: number, quantity: number) => {
    const product = products.find(p => p.id === billItems[index].productId);
    if (!product) return;

    if (quantity > product.stock) {
      toast.warning(`Only ${product.stock} units of ${product.name} available.`);
      quantity = product.stock;
    }

    setBillItems(prevItems => {
      const newItems = [...prevItems];
      if (quantity > 0) {
        newItems[index].quantity = quantity;
      } else {
        newItems[index].quantity = 1; // Prevent quantity from being 0 or less
      }
      return newItems;
    });
  }, [products, billItems]);

  const totalAmount = billItems.reduce((total, item) => total + item.price * item.quantity, 0);

  const handleCreateBill = useCallback(async () => {
    if (billItems.length === 0 || billItems.some(item => !item.productId)) {
      toast.warning('Please add at least one product to the bill.');
      return;
    }
    if (billItems.some(item => item.quantity === 0)) {
      toast.warning('Product quantity cannot be zero.');
      return;
    }
    setIsLoading(true);
    try {
      const invoiceData = {
        customerId: selectedCustomer,
        type: 'RETAIL_INVOICE',
        items: billItems.map(item => ({
          productId: item.productId,
          description: item.name,
          quantity: item.quantity,
          price: item.price,
          gstPercent: item.gstPercent,
        })),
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
  }, [billItems, selectedCustomer]);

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
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" role="combobox" className="w-full justify-between">
              {selectedCustomer ? customers.find(c => c.id === selectedCustomer)?.name : "Select Customer (Optional)"}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
            <Command>
              <CommandInput placeholder="Search customer..." />
              <CommandList>
                <CommandEmpty>No customer found.</CommandEmpty>
                <CommandGroup>
                  {customers.map(customer => (
                    <CommandItem key={customer.id} value={customer.name} onSelect={() => setSelectedCustomer(customer.id)}>
                      <Check className={cn("mr-2 h-4 w-4", selectedCustomer === customer.id ? "opacity-100" : "opacity-0")} />
                      {customer.name}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>

        {/* Bill Items */}
        <div className="space-y-2">
          {billItems.map((item, index) => (
            <div key={index} className="flex items-center gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" role="combobox" className="w-full justify-between">
                    {item.productId ? products.find(p => p.id === item.productId)?.name : "Select Product"}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                  <Command>
                    <CommandInput placeholder="Search product..." />
                    <CommandList>
                      <CommandEmpty>No product found.</CommandEmpty>
                      <CommandGroup>
                        {products.map(p => (
                          <CommandItem key={p.id} value={p.name} onSelect={() => handleItemChange(index, p.id)} disabled={billItems.some(bi => bi.productId === p.id && bi.productId !== item.productId)}>
                            <Check className={cn("mr-2 h-4 w-4", item.productId === p.id ? "opacity-100" : "opacity-0")} />
                            {p.name}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              <Input
                type="number"
                ref={el => (quantityInputRefs.current[index] = el)}
                value={item.quantity}
                onChange={(e) => handleQuantityChange(index, parseInt(e.target.value, 10))}
                className="w-20"
                min="1"
              />
              <span className="w-24 min-w-fit text-sm text-gray-600 dark:text-gray-400">{formatCurrency(item.price * item.quantity)}</span>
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