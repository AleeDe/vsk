import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, ChevronRight, Download, Package, Hotel, Loader2 } from 'lucide-react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';
import { formatCurrency } from '../../lib/utils';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { toast } from 'sonner';

export default () => {
  const { id: orderId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const receiptRef = useRef<HTMLDivElement>(null);
  
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!orderId || !user) {
      navigate('/dashboard');
      return;
    }

    const fetchOrder = async () => {
      try {
        const { data, error } = await supabase
          .from('orders')
          .select(`
            *,
            order_items (*)
          `)
          .eq('id', orderId)
          .eq('customer_id', user.id)
          .single();

        if (error) throw error;
        setOrder(data);
      } catch (err) {
        console.error(err);
        toast.error('Failed to load order details');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId, user, navigate]);

  const handleDownloadPdf = async () => {
    if (!receiptRef.current || !order) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(receiptRef.current, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`VSK_Order_${order.id.slice(0,8).toUpperCase()}.pdf`);
      toast.success('Receipt downloaded successfully!');
    } catch (error) {
      console.error(error);
      toast.error('Failed to generate PDF receipt');
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadPng = async () => {
     if (!receiptRef.current || !order) return;
     setDownloading(true);
      try {
        const canvas = await html2canvas(receiptRef.current, { scale: 2 });
        const link = document.createElement('a');
        link.download = `VSK_Order_${order.id.slice(0,8).toUpperCase()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
        toast.success('Image receipt downloaded successfully!');
      } catch (error) {
        console.error(error);
        toast.error('Failed to generate PNG receipt');
      } finally {
        setDownloading(false);
      }
  }

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-gray-50 pt-20">
        <Loader2 className="animate-spin text-primary-600" size={32} />
      </div>
    );
  }

  if (!order) return null;

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Success Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6 shadow-sm">
            <CheckCircle2 size={40} className="text-green-600" />
          </div>
          <h1 className="text-3xl font-display font-bold text-slate-900 mb-3">
            Payment Successful!
          </h1>
          <p className="text-lg text-slate-600">
            Thank you for your order. Your adventure is confirmed.
          </p>
        </motion.div>

        {/* Receipt Card */}
        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 0.1 }}
           className="flex justify-end gap-2 mb-4"
        >
          <Button variant="outline" size="sm" disabled={downloading} onClick={handleDownloadPng} className="bg-white">
            {downloading ? <Loader2 size={16} className="animate-spin mr-2" /> : <Download size={16} className="mr-2" />} Save PNG
          </Button>
          <Button variant="primary" size="sm" disabled={downloading} onClick={handleDownloadPdf}>
            {downloading ? <Loader2 size={16} className="animate-spin mr-2" /> : <Download size={16} className="mr-2" />} Save PDF
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          ref={receiptRef}
          className="bg-white p-8 rounded-3xl shadow-lg border border-slate-100 mb-8 max-w-2xl mx-auto"
        >
          <div className="flex justify-between items-start border-b border-slate-100 pb-6 mb-6">
            <div>
              <p className="text-sm font-semibold text-primary-600 uppercase tracking-wider mb-1">Receipt</p>
              <h2 className="text-2xl font-bold text-slate-900">Order #{order.id.slice(0, 8).toUpperCase()}</h2>
              <p className="text-slate-500 mt-1">{new Date(order.created_at).toLocaleString()}</p>
            </div>
            <div className="text-right">
              <Badge variant={order.status === 'COMPLETED' ? 'green' : 'amber'} className="mb-2">
                {order.status}
              </Badge>
              <p className="text-sm text-slate-600">{(user as any)?.user_metadata?.full_name || user?.email}</p>
            </div>
          </div>

          <div className="space-y-4 mb-8">
            {order.order_items?.map((item: any) => (
              <div key={item.id} className="flex justify-between items-start py-3 border-b border-slate-50 last:border-0 last:pb-0">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-primary-50 flex items-center justify-center flex-shrink-0 mt-1 text-primary-600">
                    {item.listing_type === 'SERVICE' ? <Hotel size={20} /> : <Package size={20} />}
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-800">{item.listing_name}</h4>
                    {item.listing_type === 'SERVICE' ? (
                       <p className="text-sm text-slate-500 mt-0.5">Service Booking &middot; Qty {item.quantity}</p>
                    ) : (
                       <p className="text-sm text-slate-500 mt-0.5">Product &middot; Qty {item.quantity}</p>
                    )}
                  </div>
                </div>
                <p className="font-medium text-slate-900">{formatCurrency(item.price_at_booking * item.quantity)}</p>
              </div>
            ))}
          </div>

          <div className="bg-slate-50 rounded-2xl p-6">
             <div className="flex justify-between text-slate-600 mb-2">
               <span>Subtotal</span>
               <span>{formatCurrency(order.total_amount)}</span>
             </div>
             <div className="flex justify-between text-slate-600 mb-4">
               <span>Taxes & Fees</span>
               <span>PKR 0</span>
             </div>
             <div className="border-t border-slate-200 pt-4 flex justify-between items-center text-slate-900">
               <span className="font-bold text-lg">Total Paid</span>
               <span className="font-bold text-2xl text-primary-700">{formatCurrency(order.total_amount)}</span>
             </div>
          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           transition={{ delay: 0.3 }}
           className="flex flex-col sm:flex-row gap-4 justify-center"
        >
           <Link to="/dashboard">
             <Button variant="outline" className="w-full sm:w-auto" size="lg">Go to Dashboard</Button>
           </Link>
           <Link to="/destinations">
             <Button variant="primary" className="w-full sm:w-auto" size="lg" rightIcon={<ChevronRight size={18} />}>
                Explore More Destinations
             </Button>
           </Link>
        </motion.div>
      </div>
    </div>
  );
};
