import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { orderService, type OrderSummary } from '../../../services/orderService';

async function extractBlobErrorMessage(err: unknown, fallback: string): Promise<string> {
  if (!axios.isAxiosError(err)) return fallback;

  const data = err.response?.data;
  if (data instanceof Blob) {
    try {
      const text = await data.text();
      const parsed = JSON.parse(text) as { message?: string };
      return parsed.message || fallback;
    } catch {
      return fallback;
    }
  }

  if (data && typeof data === 'object' && 'message' in data && typeof data.message === 'string') {
    return data.message;
  }

  return fallback;
}

export function useOrderLookup(storefrontSlug: string | null) {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const autoLookupKeyRef = useRef<string | null>(null);

  const [showLookupPanel, setShowLookupPanel] = useState(false);
  const [lookupMobile, setLookupMobile] = useState('');
  const [lookupPincode, setLookupPincode] = useState('');
  const [lookupResults, setLookupResults] = useState<OrderSummary[]>([]);
  const [isSearchingLookup, setIsSearchingLookup] = useState(false);

  useEffect(() => {
    const isLookupPath = location.pathname.endsWith('/lookup');
    const isLookupQuery = searchParams.get('lookup') === 'true';
    if (!isLookupPath && !isLookupQuery) return;

    setShowLookupPanel(true);

    const mobileParam = searchParams.get('mobile')?.trim() || '';
    const pincodeParam = searchParams.get('pincode')?.trim() || '';
    if (mobileParam) setLookupMobile(mobileParam);
    if (pincodeParam) setLookupPincode(pincodeParam);

    const lookupKey = `${storefrontSlug}:${mobileParam}:${pincodeParam}`;
    if (mobileParam && pincodeParam && storefrontSlug && autoLookupKeyRef.current !== lookupKey) {
      autoLookupKeyRef.current = lookupKey;
      setIsSearchingLookup(true);
      orderService
        .lookupOrders(mobileParam, pincodeParam)
        .then((res) => {
          if (res.statusCode === 200 && res.data) {
            setLookupResults(res.data);
          }
        })
        .catch(() => {
          // Handled by global toast or manual retry
        })
        .finally(() => setIsSearchingLookup(false));
    }
  }, [location.pathname, searchParams, storefrontSlug]);

  const handleLookupSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupMobile.trim() || !lookupPincode.trim()) {
      toast.error('Please enter both mobile and pincode.');
      return;
    }
    setIsSearchingLookup(true);
    try {
      const res = await orderService.lookupOrders(lookupMobile.trim(), lookupPincode.trim());
      if (res.statusCode === 200 && res.data) {
        setLookupResults(res.data);
      } else {
        toast.error(res.message || 'No orders found.');
        setLookupResults([]);
      }
    } catch (err: unknown) {
      const message = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
      toast.error(message || 'No orders found with provided details.');
      setLookupResults([]);
    } finally {
      setIsSearchingLookup(false);
    }
  };

  const handleDownloadLookupInvoice = async (orderId: string, invoiceNumber: string) => {
    toast.loading('Downloading invoice...', { id: 'lookup-download' });
    try {
      await orderService.downloadInvoice(orderId, invoiceNumber, lookupMobile, lookupPincode);
      toast.success('Invoice PDF downloaded successfully!', { id: 'lookup-download' });
    } catch (err: unknown) {
      let errorMsg = await extractBlobErrorMessage(err, 'Failed to download invoice.');
      if ((axios.isAxiosError(err) && err.response?.status === 503) || errorMsg.toLowerCase().includes('gstin')) {
        errorMsg = 'Invoice not available — GSTIN configuration pending';
      }
      toast.error(errorMsg, { id: 'lookup-download' });
    }
  };

  const handleDownloadLookupChallan = async (orderId: string, invoiceNumber: string) => {
    toast.loading('Downloading delivery challan...', { id: 'lookup-challan' });
    try {
      await orderService.downloadDeliveryChallan(orderId, invoiceNumber, lookupMobile, lookupPincode);
      toast.success('Delivery Challan downloaded successfully!', { id: 'lookup-challan' });
    } catch (err: unknown) {
      const errorMsg = await extractBlobErrorMessage(err, 'Failed to download delivery challan.');
      toast.error(errorMsg, { id: 'lookup-challan' });
    }
  };

  const openLookupPanel = () => setShowLookupPanel(true);
  const closeLookupPanel = () => {
    setShowLookupPanel(false);
    setLookupResults([]);
  };

  return {
    showLookupPanel,
    openLookupPanel,
    closeLookupPanel,
    lookupMobile,
    setLookupMobile,
    lookupPincode,
    setLookupPincode,
    lookupResults,
    isSearchingLookup,
    handleLookupSearch,
    handleDownloadLookupInvoice,
    handleDownloadLookupChallan,
  };
}
