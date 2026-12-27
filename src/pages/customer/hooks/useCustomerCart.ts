import { useState, useEffect, useCallback, useMemo } from 'react';
import toast from 'react-hot-toast';
import type { SchoolKit, Item, CategoryDto } from '../../../types';
import type { CartDisplayItem, StockAdjustableItem } from '../CustomerHome';

interface UseCustomerCartArgs {
  selectedKit: SchoolKit | null;
  catalogItems: Item[];
  categories: CategoryDto[];
  isIntraState: boolean;
}

export function useCustomerCart({
  selectedKit,
  catalogItems,
  categories,
  isIntraState,
}: UseCustomerCartArgs) {
  const [addOnQuantities, setAddOnQuantities] = useState<Record<string, number>>({});
  // Cache catalog item metadata across pagination so page-1 add-ons never disappear when browsing page 2+
  const [catalogSnapshot, setCatalogSnapshot] = useState<Record<string, Item>>({});

  useEffect(() => {
    if (catalogItems.length === 0) return;
    setCatalogSnapshot((prev) => {
      const next = { ...prev };
      for (const item of catalogItems) {
        next[item.id] = item;
      }
      return next;
    });
  }, [catalogItems]);

  const clearAddOns = useCallback(() => {
    setAddOnQuantities({});
    setCatalogSnapshot({});
  }, []);

  const updateAddOnQty = useCallback(
    (itemId: string, delta: number, item: StockAdjustableItem) => {
      const currentQty = addOnQuantities[itemId] || 0;
      const newQty = currentQty + delta;
      if (newQty < 0) return;

      if (item.storageStatus === 'InStock' && newQty > item.stockQty) {
        toast.error(`Only ${item.stockQty} ${item.unit} available in stock.`);
        return;
      }

      setAddOnQuantities((prev) => {
        const updated = { ...prev };
        if (newQty === 0) {
          delete updated[itemId];
        } else {
          updated[itemId] = newQty;
        }
        return updated;
      });
    },
    [addOnQuantities]
  );

  const kitItems: CartDisplayItem[] = useMemo(
    () =>
      selectedKit
        ? selectedKit.items.map((ki) => ({
            itemId: ki.itemId,
            itemName: ki.itemName,
            price: ki.price,
            mrp: ki.mrp,
            quantity: ki.quantity,
            categoryName: ki.categoryName,
            unit: ki.unit,
            imageUrl: ki.imageUrl,
            storageStatus: ki.storageStatus as 'InStock' | 'PreOrder',
            isKitItem: true,
          }))
        : [],
    [selectedKit]
  );

  const addOnItemsList: CartDisplayItem[] = useMemo(
    () =>
      Object.entries(addOnQuantities)
        .map(([itemId, qty]): CartDisplayItem | null => {
          const item = catalogItems.find((i) => i.id === itemId) ?? catalogSnapshot[itemId];
          if (!item) return null;
          return {
            itemId: item.id,
            itemName: item.name,
            price: item.price,
            mrp: item.mrp,
            quantity: qty,
            categoryName: item.categoryName,
            unit: item.unit,
            imageUrl: item.imageUrl,
            storageStatus: item.storageStatus as 'InStock' | 'PreOrder',
            isKitItem: false,
          };
        })
        .filter((item): item is CartDisplayItem => item !== null),
    [addOnQuantities, catalogItems, catalogSnapshot]
  );

  const cartItems = useMemo(() => [...kitItems, ...addOnItemsList], [kitItems, addOnItemsList]);

  const getGstPercentByName = useCallback(
    (categoryName: string) => {
      const cat = categories.find((c) => c.name.toLowerCase() === categoryName.toLowerCase());
      return cat && cat.isTaxable ? cat.gstPercent : 0;
    },
    [categories]
  );

  const getInclusivePrice = useCallback(
    (price: number, categoryName: string) => {
      const gstPercent = getGstPercentByName(categoryName);
      return price * (1 + gstPercent / 100);
    },
    [getGstPercentByName]
  );

  const itemsTotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + getInclusivePrice(item.price, item.categoryName) * item.quantity, 0),
    [cartItems, getInclusivePrice]
  );

  const grandTotal = itemsTotal;

  const subTotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems]
  );

  const totalGst = useMemo(
    () =>
      cartItems.reduce((sum, item) => {
        const gstPercent = getGstPercentByName(item.categoryName);
        return sum + item.price * item.quantity * (gstPercent / 100);
      }, 0),
    [cartItems, getGstPercentByName]
  );

  const cgstAmount = isIntraState ? totalGst / 2 : 0;
  const sgstAmount = isIntraState ? totalGst / 2 : 0;
  const igstAmount = isIntraState ? 0 : totalGst;

  const displayCatalogItems = useMemo(
    () => catalogItems.filter((item) => !kitItems.some((ki) => ki.itemId === item.id)),
    [catalogItems, kitItems]
  );

  const knownCatalogItems = useMemo(() => {
    const merged: Record<string, Item> = { ...catalogSnapshot };
    for (const item of catalogItems) {
      merged[item.id] = item;
    }
    return Object.values(merged);
  }, [catalogItems, catalogSnapshot]);

  return {
    addOnQuantities,
    clearAddOns,
    updateAddOnQty,
    kitItems,
    cartItems,
    knownCatalogItems,
    getGstPercentByName,
    getInclusivePrice,
    itemsTotal,
    grandTotal,
    subTotal,
    cgstAmount,
    sgstAmount,
    igstAmount,
    displayCatalogItems,
  };
}
