import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { GraduationCap, ShoppingBag, ArrowLeft, Search } from 'lucide-react';
import { kitService } from '../../services/kitService';
import { masterDataService } from '../../services/masterDataService';
import { catalogService } from '../../services/catalogService';
import { useTenantStore } from '../../store/tenantStore';
import type { SchoolKit, Item } from '../../types';
import WelcomeScreen from './components/WelcomeScreen';
import MandatoryKitSection from './components/MandatoryKitSection';
import CatalogSection from './components/CatalogSection';
import CheckoutSidebar from './components/CheckoutSidebar';
import ItemDetailModal from './components/ItemDetailModal';
import CheckoutConfirmationModal from './components/CheckoutConfirmationModal';
import OrderLookupDrawer from './components/OrderLookupDrawer';
import StickyCartBar from './components/StickyCartBar';
import { useOrderLookup } from './hooks/useOrderLookup';
import { useCustomerCart } from './hooks/useCustomerCart';
import { useCustomerCheckout } from './hooks/useCustomerCheckout';

export interface CartDisplayItem {
  itemId: string;
  itemName: string;
  price: number;
  mrp: number;
  quantity: number;
  categoryName: string;
  unit: string;
  imageUrl?: string;
  storageStatus: 'InStock' | 'PreOrder';
  isKitItem: boolean;
}

// The minimal shape updateAddOnQty actually needs to enforce its stock cap — deliberately
// narrower than the full Item type so it also accepts the kit-item detail object
// (which isn't a real catalog Item) without needing an `any` escape hatch.
export interface StockAdjustableItem {
  storageStatus: 'InStock' | 'PreOrder';
  stockQty: number;
  unit: string;
}

export default function CustomerHome() {
  const storefrontTenant = useTenantStore((s) => s.storefrontTenant);
  const storefrontSlug = storefrontTenant?.slug ?? null;
  const brandTitle = storefrontTenant?.branding.storefrontTitle || 'School Kit Store';
  const brandSubtitle = storefrontTenant?.branding.footerText || 'Official School Kit Portal';
  const brandLogo = storefrontTenant?.branding.logoUrl;
  const brandInitial = brandTitle.charAt(0).toUpperCase() || 'S';

  // selectedGradeId: undefined = Welcome screen, null = General Shop, string = Grade Kit
  const [selectedGradeId, setSelectedGradeId] = useState<string | null | undefined>(undefined);
  const [selectedKit, setSelectedKit] = useState<SchoolKit | null>(null);
  const [selectedDetailItem, setSelectedDetailItem] = useState<any | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);

  useEffect(() => {
    setActiveImageIndex(0);
  }, [selectedDetailItem]);

  // Search, category, and pagination states
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('All');
  const [pageNumber, setPageNumber] = useState(1);
  const [catalogItems, setCatalogItems] = useState<Item[]>([]);

  useEffect(() => {
    setPageNumber(1);
  }, [selectedCategoryId]);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
      setPageNumber(1);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Queries (scoped by storefrontSlug to prevent cross-tenant cache bleed)
  const { data: statesResponse } = useQuery({
    queryKey: ['states'],
    queryFn: () => masterDataService.getStates(),
  });
  const states = statesResponse?.data || [];

  const { data: kitsRes } = useQuery({
    queryKey: ['public-kits', storefrontSlug],
    queryFn: () => kitService.getKits({ pageNumber: 1, pageSize: 100 }),
    enabled: !!storefrontSlug,
  });

  const { data: gradesRes, isLoading: gradesLoading } = useQuery({
    queryKey: ['public-grades', storefrontSlug],
    queryFn: () => masterDataService.getGrades({ pageNumber: 1, pageSize: 100 }),
    enabled: !!storefrontSlug,
  });

  const { data: categoriesRes } = useQuery({
    queryKey: ['public-categories', storefrontSlug],
    queryFn: () => masterDataService.getCategories({ pageNumber: 1, pageSize: 100 }),
    enabled: !!storefrontSlug,
  });

  const { data: catalogRes, isFetching: catalogLoading } = useQuery({
    queryKey: ['public-catalog', storefrontSlug, selectedGradeId, selectedCategoryId, debouncedSearchQuery, pageNumber],
    queryFn: ({ signal }) =>
      catalogService.getCatalog(
        {
          gradeId: null,
          categoryId: selectedCategoryId === 'All' ? null : selectedCategoryId,
          searchTerm: debouncedSearchQuery,
          pageNumber,
          pageSize: 6,
        },
        signal
      ),
    enabled: !!storefrontSlug && selectedGradeId !== undefined,
  });

  useEffect(() => {
    if (catalogRes?.data) {
      setCatalogItems(catalogRes.data);
    }
  }, [catalogRes]);

  const kits = kitsRes?.data || [];
  const grades = gradesRes?.data || [];
  const categories = categoriesRes?.data || [];

  const activeKits = kits.filter((k) => k.isActive);
  const activeGrades = grades.filter((g) => g.isActive).sort((a, b) => a.displayOrder - b.displayOrder);
  const activeCategories = categories.filter((c) => c.isActive);

  // Order lookup hook
  const lookup = useOrderLookup(storefrontSlug);

  // Cart state (shared with checkout) — track selected state name for intra/inter-state GST
  const [customerStateIdHint, setCustomerStateIdHint] = useState('');
  const selectedState = states.find((s) => s.id === customerStateIdHint);
  const selectedStateName = selectedState ? selectedState.stateName : '';
  const isIntraState = !selectedStateName || selectedStateName.toLowerCase().includes('maharashtra');

  const cart = useCustomerCart({
    selectedKit,
    catalogItems,
    categories,
    isIntraState,
  });

  const checkout = useCustomerCheckout({
    states,
    selectedGradeId,
    selectedKit,
    cartItems: cart.cartItems,
    addOnQuantities: cart.addOnQuantities,
  });

  // Sync checkout's customerStateId into GST hint
  useEffect(() => {
    setCustomerStateIdHint(checkout.customerStateId);
  }, [checkout.customerStateId]);

  const handleGradeSelect = (gradeId: string | null) => {
    setSelectedGradeId(gradeId);
    const kit = gradeId ? activeKits.find((k) => k.gradeId === gradeId) || null : null;
    setSelectedKit(kit);
    cart.clearAddOns();
    setSearchQuery('');
    setSelectedCategoryId('All');
    setPageNumber(1);
    setCatalogItems([]);
  };

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
    setPageNumber(1);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setPageNumber(1);
  };

  const handleSuggestionSelect = (value: string) => {
    setSearchQuery(value);
    setDebouncedSearchQuery(value);
    setPageNumber(1);
  };

  return (
    <div className="min-h-screen bg-slate-50/50">
      <header className="sticky top-0 bg-white border-b border-gray-100 z-10">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {brandLogo ? (
              <img
                src={brandLogo}
                alt={brandTitle}
                className="h-10 w-10 rounded-xl object-contain border border-gray-100 bg-white"
              />
            ) : (
              <div
                className="h-10 w-10 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-md"
                style={{ backgroundColor: storefrontTenant?.branding.primaryColor || undefined }}
              >
                {brandInitial}
              </div>
            )}
            <div>
              <span className="font-black text-gray-900 tracking-tight text-lg block leading-none">
                {brandTitle}
              </span>
              <span className="text-[10px] font-bold text-gray-400 tracking-widest uppercase">
                {brandSubtitle}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={lookup.openLookupPanel}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-2xl transition-all flex items-center gap-1.5 shadow-sm active:scale-95 border border-slate-200"
            >
              <Search className="h-3.5 w-3.5 text-slate-500" />
              <span>Track My Order</span>
            </button>
            <span className="text-xs font-bold text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full uppercase tracking-wider">
              Parent Portal
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        {selectedGradeId === undefined ? (
          <WelcomeScreen
            gradesLoading={gradesLoading}
            activeGrades={activeGrades}
            onSelectGrade={handleGradeSelect}
          />
        ) : (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-soft">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedGradeId(undefined)}
                  className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-500 hover:text-gray-900"
                  title="Go back"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-gray-400 block">
                    Current Portal Mode
                  </span>
                  <h3 className="font-extrabold text-gray-900 text-sm flex items-center gap-1.5">
                    {selectedGradeId ? (
                      <>
                        <GraduationCap className="h-4 w-4 text-himgiri-primary" />
                        <span>
                          Grade Kit: <strong>{activeGrades.find((g) => g.id === selectedGradeId)?.name}</strong>
                        </span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="h-4 w-4 text-emerald-600" />
                        <span>General Shop (All Items)</span>
                      </>
                    )}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedGradeId(undefined)}
                className="text-xs font-black text-himgiri-primary hover:text-blue-700 bg-himgiri-primary/5 px-4 py-2 rounded-xl transition-all"
              >
                Change Mode / Grade
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-8 space-y-6">
                {selectedGradeId && (
                  <MandatoryKitSection
                    selectedKit={selectedKit}
                    kitItems={cart.kitItems}
                    catalogItems={catalogItems}
                    getInclusivePrice={cart.getInclusivePrice}
                    onItemClick={setSelectedDetailItem}
                  />
                )}

                <CatalogSection
                  selectedKit={selectedKit}
                  activeCategories={activeCategories}
                  selectedCategoryId={selectedCategoryId}
                  onCategoryChange={handleCategoryChange}
                  searchQuery={searchQuery}
                  onSearchChange={handleSearchChange}
                  onSuggestionSelect={handleSuggestionSelect}
                  catalogLoading={catalogLoading}
                  displayCatalogItems={cart.displayCatalogItems}
                  addOnQuantities={cart.addOnQuantities}
                  updateAddOnQty={cart.updateAddOnQty}
                  onItemClick={setSelectedDetailItem}
                  getInclusivePrice={cart.getInclusivePrice}
                  meta={catalogRes?.meta}
                  pageNumber={pageNumber}
                  onPageChange={setPageNumber}
                />
              </div>

              <CheckoutSidebar
                cartItems={cart.cartItems}
                catalogItems={cart.knownCatalogItems}
                updateAddOnQty={cart.updateAddOnQty}
                getInclusivePrice={cart.getInclusivePrice}
                isHomeDelivery={checkout.isHomeDelivery}
                onSetHomeDelivery={checkout.setIsHomeDelivery}
                firstName={checkout.firstName}
                onFirstNameChange={checkout.setFirstName}
                lastName={checkout.lastName}
                onLastNameChange={checkout.setLastName}
                mobile={checkout.mobile}
                onMobileChange={checkout.setMobile}
                email={checkout.email}
                onEmailChange={checkout.setEmail}
                addressLine1={checkout.addressLine1}
                onAddressLine1Change={checkout.setAddressLine1}
                addressLine2={checkout.addressLine2}
                onAddressLine2Change={checkout.setAddressLine2}
                city={checkout.city}
                onCityChange={checkout.setCity}
                customerStateId={checkout.customerStateId}
                onCustomerStateIdChange={checkout.setCustomerStateId}
                states={states}
                pincode={checkout.pincode}
                onPincodeChange={checkout.setPincode}
                mapLocation={checkout.mapLocation}
                onLocationChange={checkout.setMapLocation}
                onAddressAutofill={checkout.handleAddressAutofill}
                itemsTotal={cart.itemsTotal}
                grandTotal={cart.grandTotal}
                isPlacingOrder={checkout.isPlacingOrder}
                onSubmit={checkout.handlePlaceOrder}
              />
            </div>

            <StickyCartBar
              itemCount={cart.cartItems.length}
              grandTotal={cart.grandTotal}
              onViewCart={() =>
                document.getElementById('checkout-sidebar')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
            />
          </div>
        )}
      </main>

      <ItemDetailModal
        item={selectedDetailItem}
        onClose={() => setSelectedDetailItem(null)}
        activeImageIndex={activeImageIndex}
        onImageIndexChange={setActiveImageIndex}
        selectedKit={selectedKit}
        addOnQuantities={cart.addOnQuantities}
        updateAddOnQty={cart.updateAddOnQty}
        getGstPercentByName={cart.getGstPercentByName}
        getInclusivePrice={cart.getInclusivePrice}
      />

      <CheckoutConfirmationModal
        isOpen={checkout.showCheckoutModal}
        onClose={() => checkout.setShowCheckoutModal(false)}
        firstName={checkout.firstName}
        lastName={checkout.lastName}
        email={checkout.email}
        mobile={checkout.mobile}
        isHomeDelivery={checkout.isHomeDelivery}
        addressLine1={checkout.addressLine1}
        addressLine2={checkout.addressLine2}
        city={checkout.city}
        pincode={checkout.pincode}
        selectedStateName={selectedStateName}
        cartItems={cart.cartItems}
        getGstPercentByName={cart.getGstPercentByName}
        subTotal={cart.subTotal}
        isIntraState={isIntraState}
        cgstAmount={cart.cgstAmount}
        sgstAmount={cart.sgstAmount}
        igstAmount={cart.igstAmount}
        grandTotal={cart.grandTotal}
        onConfirm={checkout.executeOrderPlacement}
        isPlacingOrder={checkout.isPlacingOrder}
      />

      <OrderLookupDrawer
        isOpen={lookup.showLookupPanel}
        onClose={lookup.closeLookupPanel}
        lookupMobile={lookup.lookupMobile}
        onLookupMobileChange={lookup.setLookupMobile}
        lookupPincode={lookup.lookupPincode}
        onLookupPincodeChange={lookup.setLookupPincode}
        onSubmit={lookup.handleLookupSearch}
        isSearchingLookup={lookup.isSearchingLookup}
        lookupResults={lookup.lookupResults}
        onDownloadInvoice={lookup.handleDownloadLookupInvoice}
        onDownloadDeliveryChallan={lookup.handleDownloadLookupChallan}
      />
    </div>
  );
}
