import { useState } from 'react';
import toast from 'react-hot-toast';
import Button from '@/components/common/Button';
import { orderService } from '@/services/orderService';

export default function PayNowButton({ orderId }) {
  const [loading, setLoading] = useState(false);
  const pay = async () => {
    setLoading(true);
    try {
      window.location.assign(await orderService.initPayment(orderId));
    } catch (err) {
      toast.error(err.userMessage);
      setLoading(false);
    }
  };
  return <Button variant="accent" size="lg" loading={loading} onClick={pay}>Pay now</Button>;
}