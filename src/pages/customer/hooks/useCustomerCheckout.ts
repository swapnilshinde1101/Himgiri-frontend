import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { orderService } from '../../../services/orderService';
import {
  validateIndianMobile,
  validatePincode,
  validateEmail,
  validateRequired,
} from '../../../utils/validation';
import type { SchoolKit, StateDto } from '../../../types';
import type { CartDisplayItem } from '../CustomerHome';

interface UseCustomerCheckoutArgs {
  states: StateDto[];
  selectedGradeId: string | null | undefined;
  selectedKit: SchoolKit | null;
  cartItems: CartDisplayItem[];
  addOnQuantities: Record<string, number>;
}

export function useCustomerCheckout({
  states,
  selectedGradeId,
  selectedKit,
  cartItems,
  addOnQuantities,
}: UseCustomerCheckoutArgs) {
  const [isHomeDelivery, setIsHomeDelivery] = useState<boolean>(true);
  const [mapLocation, setMapLocation] = useState<{ lat: number; lng: number } | null>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [city, setCity] = useState('Pune');
  const [pincode, setPincode] = useState('411057');
  const [customerStateId, setCustomerStateId] = useState('');

  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null);

  // Set default state to Maharashtra (27 / MH)
  useEffect(() => {
    if (states.length > 0 && !customerStateId) {
      const mh = states.find((s) => s.stateCode === 'MH' || s.gstStateCode === '27');
      setCustomerStateId(mh ? mh.id : states[0].id);
    }
  }, [states, customerStateId]);

  // Reset pending order if cart contents or checkout details change, so a payment
  // retry never silently reuses stale data from before the customer's edit.
  useEffect(() => {
    setPendingOrderId(null);
  }, [
    selectedKit,
    addOnQuantities,
    firstName,
    lastName,
    email,
    mobile,
    addressLine1,
    addressLine2,
    city,
    pincode,
    customerStateId,
    isHomeDelivery,
    mapLocation,
  ]);

  const handleAddressAutofill = (fields: { city?: string; pincode?: string; addressLine1?: string }) => {
    if (fields.city !== undefined) setCity(fields.city);
    if (fields.pincode !== undefined) setPincode(fields.pincode);
    if (fields.addressLine1 !== undefined) setAddressLine1(fields.addressLine1);
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      toast.error('Your cart is empty. Please add items to buy.');
      return;
    }
    if (!validateRequired(firstName)) {
      toast.error('First Name is required.');
      return;
    }
    if (!validateRequired(lastName)) {
      toast.error('Last Name is required.');
      return;
    }
    if (!validateIndianMobile(mobile)) {
      toast.error('Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.');
      return;
    }
    if (!email.trim()) {
      toast.error('Email address is required.');
      return;
    }
    if (!validateEmail(email)) {
      toast.error('Please enter a valid email address.');
      return;
    }
    if (!validateRequired(addressLine1)) {
      toast.error('Address Line 1 is required.');
      return;
    }
    if (!validatePincode(pincode)) {
      toast.error('Pincode must be exactly 6 digits.');
      return;
    }
    if (!customerStateId) {
      toast.error('Please select your state.');
      return;
    }

    setShowCheckoutModal(true);
  };

  const executeOrderPlacement = async () => {
    setIsPlacingOrder(true);
    try {
      let targetOrderId = pendingOrderId;

      if (!targetOrderId) {
        const finalAddressLine2 = mapLocation
          ? `${addressLine2} (Map: https://maps.google.com/?q=${mapLocation.lat},${mapLocation.lng})`.trim()
          : addressLine2;

        const orderReq = {
          customerName: `${firstName} ${lastName}`.trim(),
          email,
          mobile,
          addressLine1,
          addressLine2: finalAddressLine2,
          city,
          pincode,
          customerStateId,
          customerGstin: null,
          gradeId: selectedGradeId || null,
          items: cartItems.map((item) => ({
            itemId: item.itemId,
            quantity: item.quantity,
            isKitItem: item.isKitItem,
          })),
          isHomeDelivery,
        };

        const res = await orderService.createOrder(orderReq);
        if (res.statusCode === 200 && res.data) {
          targetOrderId = res.data.id;
          setPendingOrderId(targetOrderId);
        } else {
          toast.error(res.message || 'Failed to place order.');
          return;
        }
      }

      setShowCheckoutModal(false);
      toast.success('Redirecting to payment...');

      try {
        const payRes = await orderService.initiatePayment(targetOrderId);
        window.location.href = payRes.redirectUrl;
      } catch (payErr: unknown) {
        const message = axios.isAxiosError(payErr) ? payErr.response?.data?.message : undefined;
        toast.error(message || 'Payment initiation failed. Please click Checkout to retry payment.');
        setShowCheckoutModal(true);
      }
    } catch {
      // Handled by global response interceptor
    } finally {
      setIsPlacingOrder(false);
    }
  };

  return {
    isHomeDelivery,
    setIsHomeDelivery,
    mapLocation,
    setMapLocation,
    firstName,
    setFirstName,
    lastName,
    setLastName,
    email,
    setEmail,
    mobile,
    setMobile,
    addressLine1,
    setAddressLine1,
    addressLine2,
    setAddressLine2,
    city,
    setCity,
    pincode,
    setPincode,
    customerStateId,
    setCustomerStateId,
    isPlacingOrder,
    showCheckoutModal,
    setShowCheckoutModal,
    handleAddressAutofill,
    handlePlaceOrder,
    executeOrderPlacement,
  };
}
