import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  Plus,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  FileQuestion,
  Star,
  Clock,
  ShieldCheck,
  AlertCircle,
  User,
  Store,
  MapPin,
  Landmark,
  UploadCloud,
  CheckCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  FileText,
  Trash2,
  Bike,
  UtensilsCrossed,
  Search,
  X,
  Crosshair,
  Image as ImageIcon,
  ExternalLink,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import { dataService } from '../../services/dataService';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatDate, generateId } from '../../utils/formatters';

const STEPS = [
  { id: 1, title: 'Step 1', label: 'Owner Details', icon: User },
  { id: 2, title: 'Step 2', label: 'Restaurant Info', icon: Store },
  { id: 3, title: 'Step 3', label: 'Location Details', icon: MapPin },
  { id: 4, title: 'Step 4', label: 'Business & Bank', icon: Landmark },
  { id: 5, title: 'Step 5', label: 'Upload Documents', icon: UploadCloud },
  { id: 6, title: 'Step 6', label: 'Review & Verify', icon: CheckCheck },
];

const SERVICE_MODELS = [
  {
    id: 'Only Food',
    badge: 'Delivery / Takeaway',
    desc: 'Online delivery & packaging orders only',
    icon: Bike,
  },
  {
    id: 'Only Dineout',
    badge: 'Dine-in / Seating',
    desc: 'Table dining & walk-in guests only',
    icon: UtensilsCrossed,
  },
  {
    id: 'Food & Dineout Both',
    badge: 'All-in-One',
    desc: 'Online delivery orders + dine-in service',
    icon: Store,
  },
];

const FOOD_CLASSIFICATIONS = ['Pure Veg', 'Non-Veg Only', 'Both (Veg & Non-Veg)'];

const CUISINE_OPTIONS = [
  'Burgers',
  'Biryani',
  'Pizza',
  'North Indian',
  'South Indian',
  'Chinese',
  'Italian',
  'Fast Food',
  'Desserts',
  'Beverages',
  'Healthy Food',
];

const COMPLIANCE_DOCS = [
  {
    key: 'fssaiDoc',
    label: 'FSSAI Certificate Copy',
    sub: 'License or Registration',
    btnText: 'Upload FSSAI',
    border: 'border-orange-300',
    iconBg: 'bg-orange-50 text-[#FF6A1A]',
    btnBg: 'bg-[#FF6A1A] hover:bg-[#E85B10]',
    required: true,
  },
  {
    key: 'panDoc',
    label: 'PAN Card Document',
    sub: 'Owner or Business PAN',
    btnText: 'Upload PAN Card',
    border: 'border-blue-300',
    iconBg: 'bg-blue-50 text-[#1D5BFF]',
    btnBg: 'bg-[#1D5BFF] hover:bg-[#1447CC]',
    required: true,
  },
  {
    key: 'aadhaarDoc',
    label: 'Aadhaar Card Document',
    sub: 'Authorized Signatory ID',
    btnText: 'Upload Aadhaar',
    border: 'border-purple-300',
    iconBg: 'bg-purple-50 text-[#9333EA]',
    btnBg: 'bg-[#9333EA] hover:bg-[#7E22CE]',
    required: true,
  },
];

const PHOTO_DOCS = [
  {
    key: 'logoDoc',
    label: 'Store / Brand Logo',
    uploadTitle: 'Upload Shop Logo',
    sub: 'Square 1:1 image',
    border: 'border-orange-300',
    colSpan: 'md:col-span-4',
  },
  {
    key: 'bannerDoc',
    label: 'Store Cover Banner / Front View',
    uploadTitle: 'Upload Shop Cover Banner',
    sub: 'Wide 16:9 storefront or dining photo',
    border: 'border-slate-300',
    colSpan: 'md:col-span-8',
  },
];

const DOC_FIELDS = [
  ...COMPLIANCE_DOCS.map((d) => ({ key: d.key, label: d.label })),
  ...PHOTO_DOCS.map((d) => ({ key: d.key, label: d.label })),
];

const EMPTY_FORM = {
  // Step 1: Owner Details
  owner: '',
  ownerPhone: '',
  ownerEmail: '',
  ownerPassword: '',
  ownerConfirmPassword: '',
  // Step 2: Restaurant Information
  name: '',
  description: '',
  serviceModel: 'Only Food',
  foodClassification: 'Both (Veg & Non-Veg)',
  cuisines: ['Burgers', 'Fast Food'],
  kitchenPhone: '',
  kitchenEmail: '',
  workingHours: '11:00 AM – 11:00 PM',
  commissionRate: 18,
  // Step 3: Location & Coordinates
  mapSearch: '',
  lat: 11.6643,
  lng: 78.1460,
  address: '',
  landmark: '',
  city: '',
  state: '',
  pincode: '',
  deliveryRadiusKm: 8,
  // Step 4: Business & Bank Details
  fssai: '',
  pan: '',
  gst: '',
  accountHolder: '',
  bankName: '',
  accountNumber: '',
  confirmAccountNumber: '',
  ifsc: '',
  // Step 5: Uploaded Documents & Photos
  documents: {
    fssaiDoc: null,
    panDoc: null,
    aadhaarDoc: null,
    logoDoc: null,
    bannerDoc: null,
  },
};

const isRequestStatus = (r) =>
  r.status === 'Pending' || r.status === 'Documents Requested';

function StepperBar({ currentStep = 1, onStepClick, viewOnly = false }) {
  return (
    <div className="rounded-2xl bg-white border border-borderline px-4 py-5 shadow-sm overflow-x-auto">
      <div className="grid grid-cols-6 gap-2 min-w-[600px]">
        {STEPS.map((step) => {
          const Icon = step.icon;
          const isCompleted = viewOnly
            ? step.id !== currentStep
            : step.id < currentStep;
          const isActive = step.id === currentStep;
          const clickable = Boolean(onStepClick) && (viewOnly || step.id <= currentStep);

          return (
            <button
              key={step.id}
              type="button"
              disabled={!clickable}
              onClick={() => clickable && onStepClick?.(step.id)}
              className={`flex flex-col items-center text-center group transition ${clickable ? 'cursor-pointer' : 'cursor-default'
                }`}
            >
              <div
                className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all duration-200 ${isCompleted
                  ? 'bg-[#0FB981] text-white shadow-sm'
                  : isActive
                    ? 'bg-[#FF6A1A] text-white shadow-md shadow-orange-500/25'
                    : 'bg-slate-100 text-slate-400'
                  }`}
              >
                {isCompleted ? (
                  <Check className="w-5 h-5 stroke-[2.5]" />
                ) : (
                  <Icon className="w-5 h-5" />
                )}
              </div>
              <span
                className={`text-xs font-bold mt-2.5 leading-tight ${isCompleted
                  ? 'text-ink'
                  : isActive
                    ? 'text-[#FF6A1A]'
                    : 'text-slate-400'
                  }`}
              >
                {step.title}
              </span>
              <span
                className={`text-[11px] mt-0.5 leading-tight ${isCompleted || isActive ? 'text-ink-secondary' : 'text-slate-400'
                  }`}
              >
                {step.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

const getPartnerDetails = (r) => {
  const parsedCuisines = Array.isArray(r.cuisines) && r.cuisines.length > 0
    ? r.cuisines
    : String(r.cuisine || '')
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);

  const docs = r.documents || {
    fssaiDoc: r.fssai ? { name: `${r.id}-FSSAI.pdf`, size: 'Verified' } : null,
    panDoc: r.pan && r.pan !== 'PENDING' ? { name: `${r.id}-PAN.pdf`, size: 'Verified' } : null,
    aadhaarDoc: r.status === 'Active' ? { name: `${r.id}-Aadhaar.pdf`, size: 'Verified' } : null,
    logoDoc: r.status === 'Active' ? { name: `${r.id}-Logo.png`, size: 'Verified' } : null,
    bannerDoc: r.status === 'Active' ? { name: `${r.id}-Banner.jpg`, size: 'Verified' } : null,
  };

  return {
    owner: r.owner || '—',
    ownerPhone: r.ownerPhone || r.phone || '—',
    ownerEmail: r.ownerEmail || r.email || '—',
    hasPassword: Boolean(r.ownerPasswordSet || r.status === 'Active' || r.status === 'Pending'),
    description:
      r.description || 'Freshly prepared dishes delivered hot across the Oxro network.',
    serviceModel: r.serviceModel || 'Only Food',
    foodClassification: r.foodClassification || r.restaurantType || 'Both (Veg & Non-Veg)',
    cuisines: parsedCuisines,
    kitchenPhone: r.kitchenPhone || r.phone || '—',
    kitchenEmail: r.kitchenEmail || r.email || '—',
    mapSearch: r.mapSearch || r.address || '',
    lat: r.coordinates?.lat ?? 12.9716,
    lng: r.coordinates?.lng ?? 77.5946,
    landmark: r.landmark || '—',
    state: r.state || '—',
    pincode: r.pincode || '—',
    deliveryRadiusKm: r.deliveryRadiusKm || 8,
    bankName: r.bankDetails?.bankName || (r.status === 'Active' ? 'HDFC Bank' : 'Not provided'),
    accountHolder: r.bankDetails?.accountHolder || r.owner || '—',
    accountNumber:
      r.bankDetails?.accountNumber || (r.status === 'Active' ? 'XXXX-XXXX-4821' : '—'),
    ifsc: r.bankDetails?.ifsc || (r.status === 'Active' ? 'HDFC0001204' : '—'),
    documents: docs,
  };
};

export default function RestaurantManagement() {
  const { user } = useAuth();
  const [restaurants, setRestaurants] = useState(() =>
    dataService.getCollection('restaurants')
  );
  const [orders] = useState(() => dataService.getCollection('orders'));
  const [activeTab, setActiveTab] = useState('requests');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [reviewStep, setReviewStep] = useState(1);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  // 6-step registration wizard state
  const [addOpen, setAddOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [form, setForm] = useState(EMPTY_FORM);
  const [stepErrors, setStepErrors] = useState({});
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);

  const pendingCount = useMemo(
    () => restaurants.filter(isRequestStatus).length,
    [restaurants]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return restaurants.filter((r) => {
      const mTab =
        activeTab === 'all'
          ? true
          : activeTab === 'requests'
            ? isRequestStatus(r)
            : activeTab === 'active'
              ? r.status === 'Active'
              : r.status === 'Inactive';
      const mSearch =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.city.toLowerCase().includes(q) ||
        r.cuisine.toLowerCase().includes(q) ||
        r.owner.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q);
      return mTab && mSearch;
    });
  }, [restaurants, activeTab, search]);

  const openWizard = () => {
    setForm(EMPTY_FORM);
    setStepErrors({});
    setShowPwd(false);
    setShowConfirmPwd(false);
    setCurrentStep(1);
    setAddOpen(true);
  };

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (stepErrors[key]) {
      setStepErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const toggleCuisine = (cuisine) => {
    setForm((prev) => {
      const exists = prev.cuisines.includes(cuisine);
      const next = exists
        ? prev.cuisines.filter((c) => c !== cuisine)
        : [...prev.cuisines, cuisine];
      return { ...prev, cuisines: next };
    });
    if (stepErrors.cuisines) {
      setStepErrors((prev) => {
        const next = { ...prev };
        delete next.cuisines;
        return next;
      });
    }
  };

  const handleFileUpload = (docKey, file) => {
    if (!file) return;
    const kb = Math.max(1, Math.round(file.size / 1024));
    const sizeLabel = kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
    const isImage = file.type.startsWith('image/');

    const saveMeta = (previewUrl = '') => {
      setForm((prev) => ({
        ...prev,
        documents: {
          ...prev.documents,
          [docKey]: {
            name: file.name,
            size: sizeLabel,
            previewUrl,
            uploadedAt: new Date().toLocaleDateString('en-IN'),
          },
        },
      }));
      toast.success(`${file.name} attached.`);
    };

    if (isImage && file.size <= 3 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = () => saveMeta(String(reader.result || ''));
      reader.readAsDataURL(file);
    } else {
      saveMeta('');
    }
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        setForm((prev) => ({
          ...prev,
          lat,
          lng,
          mapSearch: prev.mapSearch || `${lat}, ${lng}`,
        }));
        toast.success('Current location pinpointed on map!');
      },
      () => {
        toast.info('Location permission denied — enter coordinates or address manually.');
      }
    );
  };

  const removeFile = (docKey) => {
    setForm((prev) => ({
      ...prev,
      documents: {
        ...prev.documents,
        [docKey]: null,
      },
    }));
  };

  const validateStep = (step) => {
    const errs = {};
    if (step === 1) {
      if (!form.owner.trim()) errs.owner = 'Owner full name is required';
      if (!form.ownerPhone.trim()) errs.ownerPhone = 'Mobile number is required';
      if (!form.ownerEmail.trim() || !form.ownerEmail.includes('@'))
        errs.ownerEmail = 'Valid email address is required';
      if (!form.ownerPassword || form.ownerPassword.length < 6)
        errs.ownerPassword = 'Password must be at least 6 characters';
      if (form.ownerPassword !== form.ownerConfirmPassword)
        errs.ownerConfirmPassword = 'Passwords do not match';
    } else if (step === 2) {
      if (!form.name.trim()) errs.name = 'Restaurant name is required';
      if (!form.description.trim())
        errs.description = 'Short description & tagline is required';
      if (!form.cuisines || form.cuisines.length === 0)
        errs.cuisines = 'Choose at least 1 primary cuisine';
    } else if (step === 3) {
      if (!form.mapSearch.trim() && !form.address.trim())
        errs.mapSearch = 'Search or enter the outlet address';
      if (!form.city.trim()) errs.city = 'City is required';
      if (!form.pincode.trim()) errs.pincode = 'Pincode is required';
    } else if (step === 4) {
      if (!form.fssai.trim()) errs.fssai = 'FSSAI License / Reg. Number is required';
      if (!form.pan.trim()) errs.pan = 'PAN Number is required';
      if (
        form.accountNumber.trim() &&
        form.accountNumber.trim() !== form.confirmAccountNumber.trim()
      ) {
        errs.confirmAccountNumber = 'Account numbers do not match';
      }
    }
    setStepErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (!validateStep(currentStep)) {
      toast.error('Please fill in the required fields to continue.');
      return;
    }
    setCurrentStep((s) => Math.min(6, s + 1));
  };

  const handleBack = () => {
    setStepErrors({});
    setCurrentStep((s) => Math.max(1, s - 1));
  };

  const handleSubmitRegistration = () => {
    const id = generateId('REST');
    const cleanPhone = form.ownerPhone.trim().startsWith('+91')
      ? form.ownerPhone.trim()
      : `+91 ${form.ownerPhone.trim()}`;

    const newRestaurant = {
      id,
      name: form.name.trim(),
      description: form.description.trim(),
      serviceModel: form.serviceModel,
      foodClassification: form.foodClassification,
      cuisines: form.cuisines,
      cuisine: form.cuisines.join(', '),
      kitchenPhone: form.kitchenPhone.trim() || cleanPhone,
      kitchenEmail: form.kitchenEmail.trim() || form.ownerEmail.trim(),
      owner: form.owner.trim(),
      ownerPhone: cleanPhone,
      ownerEmail: form.ownerEmail.trim(),
      ownerPasswordSet: true,
      city: form.city.trim(),
      state: form.state.trim(),
      pincode: form.pincode.trim(),
      landmark: form.landmark.trim(),
      address: `${(form.address || form.mapSearch).trim()}, ${form.city.trim()}${form.pincode ? ` - ${form.pincode}` : ''}`,
      mapSearch: form.mapSearch.trim(),
      coordinates: { lat: Number(form.lat) || 11.6643, lng: Number(form.lng) || 78.1460 },
      deliveryRadiusKm: Number(form.deliveryRadiusKm) || 8,
      phone: cleanPhone,
      email: form.ownerEmail.trim(),
      rating: 4.5,
      totalOrders: 0,
      revenue: 0,
      commissionRate: Number(form.commissionRate) || 18,
      workingHours: form.workingHours.trim() || '11:00 AM – 11:00 PM',
      status: 'Pending',
      kycStatus: 'Under Review',
      fssai: form.fssai.trim(),
      gst: form.gst.trim() || 'N/A (Optional < ₹20L)',
      pan: form.pan.trim().toUpperCase(),
      bankDetails: {
        bankName: form.bankName.trim() || 'Pending',
        accountHolder: form.accountHolder.trim() || form.owner.trim(),
        accountNumber: form.accountNumber.trim() || 'Pending',
        ifsc: form.ifsc.trim().toUpperCase() || 'Pending',
      },
      documents: form.documents,
      menuItems: [],
      joinedAt: new Date().toISOString().slice(0, 10),
    };

    const updated = dataService.addItem('restaurants', newRestaurant);
    setRestaurants(updated);
    dataService.appendAuditLog(
      user?.name,
      `Submitted 6-step restaurant registration ${newRestaurant.name} (${id})`,
      'Restaurant Management'
    );
    setAddOpen(false);
    setActiveTab('requests');
    toast.success(`${newRestaurant.name} submitted! Review it in Registration Requests.`);
  };

  const updateRestaurant = (id, patch, message) => {
    const updated = dataService.updateItem('restaurants', id, patch);
    setRestaurants(updated);
    if (selected?.id === id) setSelected(updated.find((x) => x.id === id));
    dataService.appendAuditLog(user?.name, `${message} (${id})`, 'Restaurant Management');
    toast.success(message);
  };

  const handleConfirmReject = () => {
    if (!rejectTarget) return;
    if (!rejectReason.trim()) {
      toast.error('Please enter a rejection reason.');
      return;
    }
    updateRestaurant(
      rejectTarget.id,
      {
        status: 'Inactive',
        kycStatus: 'Rejected',
        rejectionReason: rejectReason.trim(),
      },
      `Rejected registration request for ${rejectTarget.name}`
    );
    setRejectTarget(null);
    setRejectReason('');
  };

  const restOrders = selected
    ? orders.filter(
      (o) => o.restaurantId === selected.id || o.restaurantName === selected.name
    )
    : [];

  const columns = [
    {
      key: 'name',
      label: 'Restaurant',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-ink">{r.name}</p>
          <p className="text-xs text-ink-secondary">
            {r.id} • {r.cuisine} • {r.city}
          </p>
        </div>
      ),
    },
    {
      key: 'owner',
      label: 'Partner / Contact',
      render: (r) => (
        <div className="text-xs">
          <p className="font-medium text-ink">{r.owner}</p>
          <p className="text-ink-secondary">{r.phone}</p>
        </div>
      ),
    },
    activeTab === 'requests'
      ? {
        key: 'joinedAt',
        label: 'Requested On',
        sortable: true,
        render: (r) => (
          <span className="text-xs text-ink-secondary">{formatDate(r.joinedAt)}</span>
        ),
      }
      : {
        key: 'rating',
        label: 'Rating',
        sortable: true,
        render: (r) => (
          <span className="inline-flex items-center gap-1 text-xs font-semibold">
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> {r.rating}
          </span>
        ),
      },
    {
      key: 'commissionRate',
      label: 'Comm.',
      sortable: true,
      render: (r) => <span className="font-semibold text-navy">{r.commissionRate}%</span>,
    },
    {
      key: 'revenue',
      label: 'Revenue',
      sortable: true,
      render: (r) => (
        <span className="font-semibold text-ink">{formatCurrency(r.revenue)}</span>
      ),
    },
    {
      key: 'kycStatus',
      label: 'KYC',
      render: (r) => <StatusBadge status={r.kycStatus} />,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <Button
            size="xs"
            variant="outline"
            icon={Eye}
            onClick={() => {
              setSelected(r);
              setReviewStep(1);
            }}
          >
            {isRequestStatus(r) ? 'Review' : 'View'}
          </Button>
          {isRequestStatus(r) && (
            <Button
              size="xs"
              variant="support"
              icon={CheckCircle2}
              onClick={() =>
                updateRestaurant(
                  r.id,
                  { status: 'Active', kycStatus: 'Approved', rejectionReason: '' },
                  `Approved & activated ${r.name}`
                )
              }
            >
              Approve
            </Button>
          )}
        </div>
      ),
    },
  ];

  const tabs = [
    { id: 'requests', label: 'Registration Requests', count: pendingCount },
    { id: 'all', label: 'All Restaurants', count: restaurants.length },
    {
      id: 'active',
      label: 'Active',
      count: restaurants.filter((r) => r.status === 'Active').length,
    },
    {
      id: 'inactive',
      label: 'Inactive / Rejected',
      count: restaurants.filter((r) => r.status === 'Inactive').length,
    },
  ];

  const selectedIsPending = selected && isRequestStatus(selected);
  const selectedIsActive = selected && selected.status === 'Active';
  const details = selected ? getPartnerDetails(selected) : null;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Restaurant Management"
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Restaurants' }]}
        actions={
          <Button variant="navy" icon={Plus} onClick={openWizard}>
            Register Restaurant
          </Button>
        }
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition ${active
                ? 'bg-navy text-white border-navy shadow-sm'
                : 'bg-white text-ink-secondary border-borderline hover:bg-slate-50'
                }`}
            >
              {tab.id === 'requests' && <Clock className="w-3.5 h-3.5" />}
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${active
                  ? 'bg-white/20 text-white'
                  : tab.id === 'requests' && tab.count > 0
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-slate-100 text-ink-secondary'
                  }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="card-surface p-4">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search restaurant name, owner, ID, city, or cuisine..."
        />
      </div>

      <div className="card-surface overflow-hidden">
        <DataTable
          columns={columns}
          data={filtered}
          pageSize={6}
          emptyTitle={
            activeTab === 'requests'
              ? 'No pending registration requests'
              : 'No restaurants found'
          }
          emptyDescription={
            activeTab === 'requests'
              ? 'All partner restaurant registration requests have been reviewed.'
              : 'Try adjusting your search query.'
          }
        />
      </div>

      {/* 6-STEP PARTNER REGISTRATION WIZARD MODAL */}
      <Modal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        title="Register Your Restaurant"
        subtitle="Complete the 6 simple steps to take your food business online across the Oxro network."
        size="xl"
        footer={
          <div className="w-full flex items-center justify-between gap-3">
            <Button
              variant="outline"
              size="sm"
              icon={ChevronLeft}
              disabled={currentStep === 1}
              onClick={handleBack}
            >
              Back
            </Button>
            <div className="flex items-center gap-2">
              {currentStep < 6 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#FF6A1A] hover:bg-[#E85B10] text-white text-sm font-semibold shadow-sm transition"
                >
                  Continue to Step {currentStep + 1}
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <Button
                  variant="support"
                  size="sm"
                  icon={CheckCircle2}
                  onClick={handleSubmitRegistration}
                >
                  Submit Registration Request
                </Button>
              )}
            </div>
          </div>
        }
      >
        <div className="space-y-5">
          {/* Exact 6-Step Progress Bar */}
          <StepperBar
            currentStep={currentStep}
            onStepClick={(stepId) => {
              if (stepId < currentStep) setCurrentStep(stepId);
            }}
          />

          {/* STEP 1: Restaurant Owner Details */}
          {currentStep === 1 && (
            <div className="rounded-2xl border border-borderline bg-white p-5 space-y-5">
              <div className="border-b border-borderline pb-3">
                <h4 className="text-lg font-bold text-navy">
                  Step 1: Restaurant Owner Details
                </h4>
                <p className="text-xs text-ink-secondary mt-0.5">
                  Provide the primary account owner contact credentials for legal authorization.
                </p>
              </div>

              <Input
                label="Owner Full Name"
                required
                placeholder="e.g. Rithika SK"
                value={form.owner}
                onChange={(e) => setField('owner', e.target.value)}
                error={stepErrors.owner}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Mobile with +91 prefix */}
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-ink">
                    Mobile Number <span className="text-status-danger">*</span>
                  </label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3.5 rounded-l-xl border border-r-0 border-borderline bg-slate-50 text-sm font-semibold text-navy">
                      +91
                    </span>
                    <input
                      type="tel"
                      placeholder="9876543210"
                      value={form.ownerPhone}
                      onChange={(e) => setField('ownerPhone', e.target.value)}
                      className={`w-full rounded-r-xl border px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand/15 focus:border-brand ${stepErrors.ownerPhone ? 'border-status-danger' : 'border-borderline'
                        }`}
                    />
                  </div>
                  {stepErrors.ownerPhone && (
                    <p className="text-xs text-status-danger font-medium">
                      {stepErrors.ownerPhone}
                    </p>
                  )}
                </div>

                <Input
                  label="Email Address"
                  type="email"
                  required
                  placeholder="owner@gmail.com"
                  value={form.ownerEmail}
                  onChange={(e) => setField('ownerEmail', e.target.value)}
                  error={stepErrors.ownerEmail}
                />

                <Input
                  label="Create Password"
                  type={showPwd ? 'text' : 'password'}
                  required
                  placeholder="Create password"
                  value={form.ownerPassword}
                  onChange={(e) => setField('ownerPassword', e.target.value)}
                  error={stepErrors.ownerPassword}
                  rightElement={
                    <button
                      type="button"
                      onClick={() => setShowPwd((p) => !p)}
                      className="text-ink-muted hover:text-ink"
                    >
                      {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  }
                />

                <Input
                  label="Confirm Password"
                  type={showConfirmPwd ? 'text' : 'password'}
                  required
                  placeholder="Confirm password"
                  value={form.ownerConfirmPassword}
                  onChange={(e) => setField('ownerConfirmPassword', e.target.value)}
                  error={stepErrors.ownerConfirmPassword}
                  rightElement={
                    <button
                      type="button"
                      onClick={() => setShowConfirmPwd((p) => !p)}
                      className="text-ink-muted hover:text-ink"
                    >
                      {showConfirmPwd ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  }
                />
              </div>
            </div>
          )}

          {/* STEP 2: Restaurant Information */}
          {currentStep === 2 && (
            <div className="rounded-2xl border border-borderline bg-white p-5 space-y-5">
              <div className="border-b border-borderline pb-3">
                <h4 className="text-lg font-bold text-navy">
                  Step 2: Restaurant Information
                </h4>
                <p className="text-xs text-ink-secondary mt-0.5">
                  This information appears on customer app search and restaurant listings.
                </p>
              </div>

              <Input
                label="Restaurant Name"
                required
                placeholder="e.g. The Burger Barn & Grill"
                value={form.name}
                onChange={(e) => setField('name', e.target.value)}
                error={stepErrors.name}
              />

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-ink">
                  Short Description &amp; Tagline <span className="text-status-danger">*</span>
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Smashed brioche burgers, loaded peri-peri fries, and thick artisanal milkshakes."
                  value={form.description}
                  onChange={(e) => setField('description', e.target.value)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand/15 focus:border-brand ${stepErrors.description ? 'border-status-danger' : 'border-borderline'
                    }`}
                />
                {stepErrors.description && (
                  <p className="text-xs text-status-danger font-medium">
                    {stepErrors.description}
                  </p>
                )}
              </div>

              {/* Restaurant Service Model Cards */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-ink">
                  Restaurant Service Model <span className="text-status-danger">*</span>
                </label>
                <p className="text-xs text-ink-secondary">
                  Select how your restaurant serves customers: online delivery only, dineout only, or both.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                  {SERVICE_MODELS.map((model) => {
                    const Icon = model.icon;
                    const active = form.serviceModel === model.id;
                    return (
                      <button
                        key={model.id}
                        type="button"
                        onClick={() => setField('serviceModel', model.id)}
                        className={`text-left p-4 rounded-2xl border-2 transition ${active
                          ? 'border-[#FF6A1A] bg-[#FFF8F4]'
                          : 'border-borderline bg-white hover:border-slate-300'
                          }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center ${active
                              ? 'bg-[#FF6A1A] text-white'
                              : 'bg-slate-100 text-slate-500'
                              }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${active
                              ? 'bg-orange-100 text-[#C24A00]'
                              : 'bg-slate-100 text-ink-secondary'
                              }`}
                          >
                            {model.badge}
                          </span>
                        </div>
                        <div className="flex items-center justify-between mt-3">
                          <p className="text-sm font-bold text-ink">{model.id}</p>
                          {active && (
                            <span className="w-4 h-4 rounded-full bg-[#FF6A1A] text-white flex items-center justify-center">
                              <Check className="w-3 h-3 stroke-[3]" />
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-ink-secondary mt-1">{model.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Food Classification Toggle */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-ink">
                  Restaurant Food Classification <span className="text-status-danger">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {FOOD_CLASSIFICATIONS.map((cls) => {
                    const active = form.foodClassification === cls;
                    return (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => setField('foodClassification', cls)}
                        className={`py-3 px-4 rounded-xl text-sm font-semibold border transition ${active
                          ? 'bg-navy text-white border-navy shadow-sm'
                          : 'bg-white text-ink border-borderline hover:bg-slate-50'
                          }`}
                      >
                        {cls}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Multi-Select Primary Cuisines */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-ink">
                  Select Primary Cuisines (Choose 1 or more){' '}
                  <span className="text-status-danger">*</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {CUISINE_OPTIONS.map((cuisine) => {
                    const selectedChip = form.cuisines.includes(cuisine);
                    return (
                      <button
                        key={cuisine}
                        type="button"
                        onClick={() => toggleCuisine(cuisine)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${selectedChip
                          ? 'bg-[#FFF3EC] border-[#FF9B66] text-[#D9500B]'
                          : 'bg-white border-borderline text-navy hover:border-slate-300'
                          }`}
                      >
                        {selectedChip ? (
                          <span className="w-3.5 h-3.5 rounded-full bg-[#FF6A1A] text-white inline-flex items-center justify-center">
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </span>
                        ) : (
                          <span>+</span>
                        )}
                        {cuisine}
                      </button>
                    );
                  })}
                </div>
                {stepErrors.cuisines && (
                  <p className="text-xs text-status-danger font-medium">
                    {stepErrors.cuisines}
                  </p>
                )}
              </div>

              {/* Kitchen Contact */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <Input
                  label="Kitchen Landline / Mobile"
                  placeholder="+91 80 4123 4567"
                  value={form.kitchenPhone}
                  onChange={(e) => setField('kitchenPhone', e.target.value)}
                />
                <Input
                  label="Kitchen Order Email"
                  type="email"
                  placeholder="orders@burgerbarn.com"
                  value={form.kitchenEmail}
                  onChange={(e) => setField('kitchenEmail', e.target.value)}
                />
                <Input
                  label="Working Hours"
                  value={form.workingHours}
                  onChange={(e) => setField('workingHours', e.target.value)}
                />
                <Input
                  label="Commission Rate (%)"
                  type="number"
                  value={form.commissionRate}
                  onChange={(e) => setField('commissionRate', e.target.value)}
                />
              </div>
            </div>
          )}

          {/* STEP 3: Location & Coordinates */}
          {currentStep === 3 && (
            <div className="rounded-2xl border border-borderline bg-white p-5 space-y-5">
              <div className="border-b border-borderline pb-3">
                <h4 className="text-lg font-bold text-navy">
                  Step 3: Location &amp; Coordinates
                </h4>
                <p className="text-xs text-ink-secondary mt-0.5">
                  Search your outlet or drag the pin on OpenStreetMap to mark the exact kitchen entrance.
                </p>
              </div>

              {/* Interactive Map Pinpoint */}
              <div className="space-y-2.5">
                <label className="block text-sm font-medium text-ink">
                  Interactive Map Pinpoint <span className="text-status-danger">*</span>
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Search outlet address, street, area & pincode..."
                      value={form.mapSearch}
                      onChange={(e) => {
                        setField('mapSearch', e.target.value);
                        if (!form.address) setField('address', e.target.value);
                      }}
                      className={`w-full rounded-xl border bg-white pl-10 pr-9 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand/15 focus:border-brand ${stepErrors.mapSearch ? 'border-status-danger' : 'border-borderline'
                        }`}
                    />
                    {form.mapSearch && (
                      <button
                        type="button"
                        onClick={() => setField('mapSearch', '')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-ink-muted hover:text-ink"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleUseCurrentLocation}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#FFD1B5] bg-[#FFF8F4] hover:bg-[#FFEEE4] text-[#D9500B] text-sm font-semibold whitespace-nowrap transition"
                  >
                    <Crosshair className="w-4 h-4" />
                    Use Current Location
                  </button>
                </div>
                {stepErrors.mapSearch && (
                  <p className="text-xs text-status-danger font-medium">
                    {stepErrors.mapSearch}
                  </p>
                )}

                {/* Embedded OpenStreetMap Preview */}
                <div className="rounded-2xl overflow-hidden border border-borderline bg-slate-100 h-60 relative">
                  <iframe
                    title="Outlet OpenStreetMap Pinpoint"
                    className="w-full h-full border-0"
                    loading="lazy"
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${Number(form.lng) - 0.012}%2C${Number(form.lat) - 0.008}%2C${Number(form.lng) + 0.012}%2C${Number(form.lat) + 0.008}&layer=mapnik&marker=${form.lat}%2C${form.lng}`}
                  />
                  <div className="absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-white/95 border border-borderline text-[11px] font-mono font-semibold text-navy shadow-sm">
                    {Number(form.lat).toFixed(4)}, {Number(form.lng).toFixed(4)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-1">
                <Input
                  label="Latitude"
                  type="number"
                  step="0.0001"
                  value={form.lat}
                  onChange={(e) => setField('lat', e.target.value)}
                />
                <Input
                  label="Longitude"
                  type="number"
                  step="0.0001"
                  value={form.lng}
                  onChange={(e) => setField('lng', e.target.value)}
                />
                <Input
                  label="Delivery Radius (km)"
                  type="number"
                  value={form.deliveryRadiusKm}
                  onChange={(e) => setField('deliveryRadiusKm', e.target.value)}
                />
                <Input
                  label="Area / Landmark"
                  placeholder="e.g. Chinnathirupathi"
                  value={form.landmark}
                  onChange={(e) => setField('landmark', e.target.value)}
                />
                <Input
                  label="City"
                  required
                  placeholder="e.g. Salem"
                  value={form.city}
                  onChange={(e) => setField('city', e.target.value)}
                  error={stepErrors.city}
                />
                <Input
                  label="Pincode"
                  required
                  placeholder="e.g. 636008"
                  value={form.pincode}
                  onChange={(e) => setField('pincode', e.target.value)}
                  error={stepErrors.pincode}
                />
                <Input
                  label="State"
                  placeholder="e.g. Tamil Nadu"
                  value={form.state}
                  onChange={(e) => setField('state', e.target.value)}
                  containerClassName="sm:col-span-2 lg:col-span-3"
                />
              </div>
            </div>
          )}

          {/* STEP 4: Business & Bank Details */}
          {currentStep === 4 && (
            <div className="rounded-2xl border border-borderline bg-white p-5 space-y-5">
              <div className="border-b border-borderline pb-3">
                <h4 className="text-lg font-bold text-navy">
                  Step 4: Business &amp; Bank Details
                </h4>
                <p className="text-xs text-ink-secondary mt-0.5">
                  Regulatory certifications and verified bank account for weekly order settlements.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="FSSAI License / Reg. Number (14 Digits)"
                  required
                  placeholder="11223334000128"
                  value={form.fssai}
                  onChange={(e) => setField('fssai', e.target.value)}
                  error={stepErrors.fssai}
                />
                <Input
                  label="Business / Owner PAN Number"
                  required
                  placeholder="AABCB1234F"
                  value={form.pan}
                  onChange={(e) => setField('pan', e.target.value.toUpperCase())}
                  error={stepErrors.pan}
                />
                <Input
                  label="GSTIN Number (Optional where turnover < ₹20L)"
                  placeholder="29AABCB1234F1Z5"
                  value={form.gst}
                  onChange={(e) => setField('gst', e.target.value.toUpperCase())}
                  containerClassName="sm:col-span-2"
                />
              </div>

              {/* Weekly Settlement Bank Account Details Box */}
              <div className="rounded-2xl border border-[#DCE8FF] bg-[#F9FBFF] p-5 sm:p-6 space-y-4">
                <h5 className="text-sm font-bold text-navy flex items-center gap-2">
                  <Landmark className="w-4 h-4 text-[#1D5BFF]" />
                  Weekly Settlement Bank Account Details
                </h5>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Account Holder Name"
                    placeholder="Barn Hospitality Pvt. Ltd."
                    value={form.accountHolder}
                    onChange={(e) => setField('accountHolder', e.target.value)}
                  />
                  <Input
                    label="Bank Name"
                    placeholder="HDFC Bank"
                    value={form.bankName}
                    onChange={(e) => setField('bankName', e.target.value)}
                  />
                  <Input
                    label="Account Number"
                    placeholder="50100028491823"
                    value={form.accountNumber}
                    onChange={(e) => setField('accountNumber', e.target.value)}
                  />
                  <Input
                    label="Confirm Account Number"
                    placeholder="Re-enter Account Number"
                    value={form.confirmAccountNumber}
                    onChange={(e) => setField('confirmAccountNumber', e.target.value)}
                    error={stepErrors.confirmAccountNumber}
                  />
                  <Input
                    label="Bank IFSC Code"
                    placeholder="HDFC0001248"
                    value={form.ifsc}
                    onChange={(e) => setField('ifsc', e.target.value.toUpperCase())}
                    containerClassName="sm:col-span-2"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Upload Documents & Photos */}
          {currentStep === 5 && (
            <div className="rounded-2xl border border-borderline bg-white p-5 space-y-6">
              <div className="border-b border-borderline pb-3">
                <h4 className="text-lg font-bold text-navy">
                  Step 5: Upload Documents &amp; Photos
                </h4>
                <p className="text-xs text-ink-secondary mt-0.5">
                  Upload official compliance certificates (FSSAI, PAN, Aadhaar) and attractive storefront photography for your restaurant.
                </p>
              </div>

              {/* Section 1: Compliance Certificates & ID Documents */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-navy">
                    Compliance Certificates &amp; ID Documents
                  </p>
                  <span className="text-[11px] text-ink-secondary">
                    PDF, JPG, PNG or WebP (Max 5MB)
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {COMPLIANCE_DOCS.map((doc) => {
                    const uploaded = form.documents[doc.key];
                    return (
                      <div
                        key={doc.key}
                        className={`rounded-2xl border-2 border-dashed ${doc.border} p-5 flex flex-col items-center text-center justify-between gap-3 bg-white`}
                      >
                        <div className="flex flex-col items-center gap-2">
                          <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${doc.iconBg}`}>
                            <UploadCloud className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-ink">{doc.label}</p>
                            <p className="text-xs text-ink-secondary mt-0.5">
                              {uploaded ? `${uploaded.name} (${uploaded.size})` : doc.sub}
                            </p>
                          </div>
                        </div>

                        <div className="w-full pt-2 border-t border-borderline flex items-center justify-center gap-2">
                          <label
                            className={`cursor-pointer inline-flex items-center justify-center px-4 py-2 rounded-full text-xs font-semibold text-white transition ${doc.btnBg}`}
                          >
                            {uploaded ? 'Replace File' : doc.btnText}
                            <input
                              type="file"
                              accept=".pdf,.jpg,.jpeg,.png,.webp"
                              className="hidden"
                              onChange={(e) => handleFileUpload(doc.key, e.target.files?.[0])}
                            />
                          </label>
                          {uploaded && (
                            <button
                              type="button"
                              onClick={() => removeFile(doc.key)}
                              className="p-1.5 rounded-full text-status-danger hover:bg-red-50"
                              title="Remove file"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Section 2: Storefront & Shop Photography */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-navy">
                    Storefront &amp; Shop Photography
                  </p>
                  <span className="text-[11px] text-ink-secondary">
                    JPG, PNG, JPEG or WebP (Max 8MB)
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  {PHOTO_DOCS.map((photo) => {
                    const uploaded = form.documents[photo.key];
                    return (
                      <div key={photo.key} className={`${photo.colSpan} space-y-1.5`}>
                        <p className="text-xs font-bold text-ink">{photo.label}</p>
                        <label
                          className={`relative cursor-pointer rounded-2xl border-2 border-dashed ${photo.border} h-40 flex flex-col items-center justify-center text-center p-4 hover:bg-slate-50/70 transition overflow-hidden`}
                        >
                          {uploaded?.previewUrl ? (
                            <img
                              src={uploaded.previewUrl}
                              alt={photo.label}
                              className="w-full h-full object-cover rounded-xl"
                            />
                          ) : (
                            <>
                              <div className="w-10 h-10 rounded-xl bg-orange-50 text-[#FF6A1A] flex items-center justify-center mb-2">
                                <ImageIcon className="w-5 h-5" />
                              </div>
                              <p className="text-sm font-bold text-ink">
                                {uploaded ? uploaded.name : photo.uploadTitle}
                              </p>
                              <p className="text-xs text-ink-secondary mt-0.5">
                                {uploaded ? uploaded.size : photo.sub}
                              </p>
                            </>
                          )}
                          <input
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp"
                            className="hidden"
                            onChange={(e) => handleFileUpload(photo.key, e.target.files?.[0])}
                          />
                        </label>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: Review & Verify */}
          {currentStep === 6 && (
            <div className="rounded-2xl border border-borderline bg-white p-5 space-y-4 text-xs">
              <div className="border-b border-borderline pb-3">
                <h4 className="text-lg font-bold text-navy">Step 6: Review &amp; Verify</h4>
                <p className="text-xs text-ink-secondary mt-0.5">
                  Confirm all partner details before submitting to Registration Requests.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-borderline space-y-1">
                  <p className="font-bold text-ink uppercase tracking-wider text-[10px]">
                    Step 1 · Owner Details
                  </p>
                  <p><strong>Name:</strong> {form.owner}</p>
                  <p><strong>Mobile:</strong> +91 {form.ownerPhone}</p>
                  <p><strong>Email:</strong> {form.ownerEmail}</p>
                  <p><strong>Password:</strong> •••••••• (configured)</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-borderline space-y-1">
                  <p className="font-bold text-ink uppercase tracking-wider text-[10px]">
                    Step 2 · Restaurant Info
                  </p>
                  <p><strong>Name:</strong> {form.name}</p>
                  <p><strong>Service Model:</strong> {form.serviceModel}</p>
                  <p><strong>Classification:</strong> {form.foodClassification}</p>
                  <p><strong>Cuisines:</strong> {form.cuisines.join(', ')}</p>
                  <p><strong>Kitchen Contact:</strong> {form.kitchenPhone || '—'} • {form.kitchenEmail || '—'}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-borderline space-y-1">
                  <p className="font-bold text-ink uppercase tracking-wider text-[10px]">
                    Step 3 · Location &amp; Coordinates
                  </p>
                  <p><strong>Outlet Address:</strong> {form.mapSearch || form.address}</p>
                  <p><strong>City / State:</strong> {form.city}, {form.state || '—'} — {form.pincode}</p>
                  <p><strong>Pinpoint:</strong> {Number(form.lat).toFixed(4)}, {Number(form.lng).toFixed(4)} ({form.deliveryRadiusKm} km)</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-borderline space-y-1">
                  <p className="font-bold text-ink uppercase tracking-wider text-[10px]">
                    Step 4 · Business &amp; Bank
                  </p>
                  <p><strong>FSSAI (14-Digit):</strong> {form.fssai}</p>
                  <p><strong>PAN / GSTIN:</strong> {form.pan.toUpperCase()} / {form.gst || 'Optional'}</p>
                  <p><strong>Bank:</strong> {form.bankName || '—'} ({form.ifsc || '—'})</p>
                  <p><strong>Account:</strong> {form.accountNumber || '—'} ({form.accountHolder || '—'})</p>
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-borderline">
                <p className="font-bold text-ink uppercase tracking-wider text-[10px] mb-2">
                  Step 5 · Uploaded Documents &amp; Photos
                </p>
                <div className="flex flex-wrap gap-2">
                  {DOC_FIELDS.map((d) => {
                    const file = form.documents[d.key];
                    return (
                      <span
                        key={d.key}
                        className={`px-2.5 py-1 rounded-full font-medium border ${file
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-white text-ink-muted border-borderline'
                          }`}
                      >
                        {d.label}: {file ? file.name : 'Not uploaded'}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* MANAGE / REVIEW RESTAURANT DETAILS MODAL (ALL 6 STEPS + ALL FIELDS) */}
      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.name} (${selected.id})` : ''}
        subtitle={
          selected
            ? `${selected.owner} • ${selected.cuisine} • ${selected.workingHours}`
            : ''
        }
        size="xl"
        footer={
          selected && (
            <div className="w-full flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  icon={ChevronLeft}
                  disabled={reviewStep === 1}
                  onClick={() => setReviewStep((s) => Math.max(1, s - 1))}
                >
                  Previous
                </Button>
                {reviewStep < 6 && (
                  <button
                    type="button"
                    onClick={() => setReviewStep((s) => Math.min(6, s + 1))}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF6A1A] hover:bg-[#E85B10] text-white text-xs font-semibold shadow-sm transition"
                  >
                    Next: Step {reviewStep + 1}
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setSelected(null)}>
                  Close
                </Button>

                {selectedIsPending && (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      icon={FileQuestion}
                      onClick={() =>
                        updateRestaurant(
                          selected.id,
                          { status: 'Documents Requested', kycStatus: 'Docs Pending' },
                          `Requested additional KYC documents for ${selected.name}`
                        )
                      }
                    >
                      Request Docs
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      icon={XCircle}
                      onClick={() => {
                        setRejectTarget(selected);
                        setRejectReason('');
                      }}
                    >
                      Reject Request
                    </Button>
                    <Button
                      variant="support"
                      size="sm"
                      icon={CheckCircle2}
                      onClick={() =>
                        updateRestaurant(
                          selected.id,
                          { status: 'Active', kycStatus: 'Approved', rejectionReason: '' },
                          `Approved & activated ${selected.name}`
                        )
                      }
                    >
                      Approve &amp; Activate
                    </Button>
                  </>
                )}

                {selectedIsActive && (
                  <Button
                    variant="danger"
                    size="sm"
                    icon={XCircle}
                    onClick={() =>
                      updateRestaurant(
                        selected.id,
                        { status: 'Inactive' },
                        `Deactivated restaurant ${selected.name}`
                      )
                    }
                  >
                    Deactivate Restaurant
                  </Button>
                )}

                {!selectedIsPending && !selectedIsActive && (
                  <Button
                    variant="support"
                    size="sm"
                    icon={CheckCircle2}
                    onClick={() =>
                      updateRestaurant(
                        selected.id,
                        { status: 'Active', kycStatus: 'Approved', rejectionReason: '' },
                        `Re-approved & activated ${selected.name}`
                      )
                    }
                  >
                    Re-approve &amp; Activate
                  </Button>
                )}
              </div>
            </div>
          )
        }
      >
        {selected && details && (
          <div className="space-y-5">
            {/* Clickable 6-Step Bar — Click any step to inspect it */}
            <StepperBar
              currentStep={reviewStep}
              onStepClick={(stepId) => setReviewStep(stepId)}
              viewOnly
            />

            {/* Contextual Status Banner */}
            {selectedIsPending && (
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Partner Registration Request:</strong> Submitted on{' '}
                  <strong>{formatDate(selected.joinedAt)}</strong> by{' '}
                  <strong>{details.owner}</strong> ({details.ownerEmail}). Click each step
                  above to inspect all details before approving.
                </p>
              </div>
            )}

            {selectedIsActive && (
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <p>
                  <strong>Approved Partner:</strong> All onboarding steps verified and live
                  on the Oxro network.
                </p>
              </div>
            )}

            {selected.rejectionReason && selected.status === 'Inactive' && (
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-status-danger">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <p>
                  <strong>Rejection Reason:</strong> {selected.rejectionReason}
                </p>
              </div>
            )}

            {/* STEP 1 VIEW: Owner Details */}
            {reviewStep === 1 && (
              <div className="p-5 rounded-2xl bg-white border border-borderline text-sm space-y-4">
                <div className="border-b border-borderline pb-3">
                  <h4 className="text-lg font-bold text-navy">
                    Step 1: Restaurant Owner Details
                  </h4>
                  <p className="text-xs text-ink-secondary mt-0.5">
                    Primary account owner contact credentials submitted for legal authorization.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-borderline">
                    <span className="text-ink-muted block mb-0.5">Owner Full Name</span>
                    <span className="text-sm font-bold text-ink">{details.owner}</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-borderline">
                    <span className="text-ink-muted block mb-0.5">Mobile Number</span>
                    <span className="text-sm font-bold text-ink">{details.ownerPhone}</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-borderline">
                    <span className="text-ink-muted block mb-0.5">Email Address</span>
                    <span className="text-sm font-bold text-ink break-all">{details.ownerEmail}</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-borderline">
                    <span className="text-ink-muted block mb-0.5">Account Password</span>
                    <span className="text-sm font-bold text-emerald-700">
                      {details.hasPassword ? 'Created (encrypted)' : 'Not set'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2 VIEW: Restaurant Information */}
            {reviewStep === 2 && (
              <div className="p-5 rounded-2xl bg-white border border-borderline text-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-borderline pb-3">
                  <div>
                    <h4 className="text-lg font-bold text-navy">
                      Step 2: Restaurant Information
                    </h4>
                    <p className="text-xs text-ink-secondary mt-0.5">
                      Listing info visible to customers on the Oxro app.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <span className="px-3 py-1 rounded-full bg-[#FFF3EC] border border-[#FF9B66] text-[#C24A00] font-semibold">
                      {details.serviceModel}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-navy text-white font-semibold">
                      {details.foodClassification}
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-borderline">
                  <span className="text-ink-muted block mb-1">Restaurant Name</span>
                  <p className="text-base font-bold text-ink">{selected.name}</p>
                  <p className="text-ink-secondary mt-1.5 leading-relaxed">
                    <strong className="text-ink">Short Description &amp; Tagline:</strong>{' '}
                    {details.description}
                  </p>
                </div>

                <div>
                  <span className="text-ink-muted block mb-2 font-semibold uppercase tracking-wider text-[10px]">
                    Selected Primary Cuisines
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {details.cuisines.map((c) => (
                      <span
                        key={c}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF3EC] border border-[#FF9B66] text-[#D9500B] font-semibold"
                      >
                        <Check className="w-3 h-3" />
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
                  <div className="p-3 rounded-xl bg-slate-50 border border-borderline">
                    <span className="text-ink-muted block">Kitchen Landline</span>
                    <span className="font-bold text-ink">{details.kitchenPhone}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-borderline">
                    <span className="text-ink-muted block">Kitchen Order Email</span>
                    <span className="font-bold text-ink break-all">{details.kitchenEmail}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-borderline">
                    <span className="text-ink-muted block">Working Hours</span>
                    <span className="font-bold text-ink">{selected.workingHours}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-borderline">
                    <span className="text-ink-muted block">Commission Rate</span>
                    <span className="font-bold text-navy">{selected.commissionRate}%</span>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3 VIEW: Location & Coordinates */}
            {reviewStep === 3 && (
              <div className="p-5 rounded-2xl bg-white border border-borderline text-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-borderline pb-3">
                  <div>
                    <h4 className="text-lg font-bold text-navy">
                      Step 3: Location &amp; Coordinates
                    </h4>
                    <p className="text-xs text-ink-secondary mt-0.5">
                      Verified kitchen entrance pinpoint on OpenStreetMap.
                    </p>
                  </div>
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${details.lat}&mlon=${details.lng}#map=16/${details.lat}/${details.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-borderline bg-slate-50 font-semibold text-brand hover:bg-slate-100"
                  >
                    Open in OpenStreetMap <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="rounded-2xl overflow-hidden border border-borderline bg-slate-100 h-56 relative">
                  <iframe
                    title="Verified Outlet Map"
                    className="w-full h-full border-0"
                    loading="lazy"
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${Number(details.lng) - 0.012}%2C${Number(details.lat) - 0.008}%2C${Number(details.lng) + 0.012}%2C${Number(details.lat) + 0.008}&layer=mapnik&marker=${details.lat}%2C${details.lng}`}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl bg-slate-50 border border-borderline sm:col-span-2">
                    <span className="text-ink-muted block">Full Address</span>
                    <span className="font-bold text-ink">{selected.address}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-borderline">
                    <span className="text-ink-muted block">Landmark</span>
                    <span className="font-bold text-ink">{details.landmark}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-borderline">
                    <span className="text-ink-muted block">City / State / Pincode</span>
                    <span className="font-bold text-ink">
                      {selected.city} • {details.state} ({details.pincode})
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-borderline">
                    <span className="text-ink-muted block">Coordinates</span>
                    <span className="font-mono font-bold text-navy">
                      {Number(details.lat).toFixed(4)}, {Number(details.lng).toFixed(4)}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-borderline">
                    <span className="text-ink-muted block">Delivery Radius</span>
                    <span className="font-bold text-ink">{details.deliveryRadiusKm} km</span>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4 VIEW: Business & Bank Details */}
            {reviewStep === 4 && (
              <div className="p-5 rounded-2xl bg-white border border-borderline text-xs space-y-4">
                <div className="border-b border-borderline pb-3">
                  <h4 className="text-lg font-bold text-navy">
                    Step 4: Business &amp; Bank Details
                  </h4>
                  <p className="text-xs text-ink-secondary mt-0.5">
                    Regulatory certifications and weekly settlement bank account.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-borderline">
                    <span className="text-ink-muted block">FSSAI License (14-Digit)</span>
                    <span className="font-mono font-bold text-ink text-sm">{selected.fssai}</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-borderline">
                    <span className="text-ink-muted block">Business / Owner PAN</span>
                    <span className="font-mono font-bold text-ink text-sm">{selected.pan}</span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-borderline">
                    <span className="text-ink-muted block">GSTIN Number</span>
                    <span className="font-mono font-bold text-ink text-sm">{selected.gst}</span>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#DCE8FF] bg-[#F9FBFF] p-5 sm:p-6 space-y-4">
                  <h5 className="text-sm font-bold text-navy flex items-center gap-2">
                    <Landmark className="w-4 h-4 text-[#1D5BFF]" />
                    Weekly Settlement Bank Account Details
                  </h5>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div className="space-y-1.5">
                      <span className="block text-xs font-semibold text-ink">
                        Account Holder Name
                      </span>
                      <div className="rounded-xl border border-borderline bg-white px-3.5 py-2.5 text-ink font-medium">
                        {details.accountHolder}
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <span className="block text-xs font-semibold text-ink">
                        Bank Name
                      </span>
                      <div className="rounded-xl border border-borderline bg-white px-3.5 py-2.5 text-ink font-medium">
                        {details.bankName}
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <span className="block text-xs font-semibold text-ink">
                        Account Number
                      </span>
                      <div className="rounded-xl border border-borderline bg-white px-3.5 py-2.5 font-mono text-ink font-medium">
                        {details.accountNumber}
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <span className="block text-xs font-semibold text-ink">
                        Confirm Account Number
                      </span>
                      <div className="rounded-xl border border-borderline bg-white px-3.5 py-2.5 font-mono text-ink font-medium">
                        {details.accountNumber}
                      </div>
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                      <span className="block text-xs font-semibold text-ink">
                        Bank IFSC Code
                      </span>
                      <div className="rounded-xl border border-borderline bg-white px-3.5 py-2.5 font-mono text-navy font-semibold">
                        {details.ifsc}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 5 VIEW: Uploaded Documents & Storefront Photos */}
            {reviewStep === 5 && (
              <div className="p-5 rounded-2xl bg-white border border-borderline text-xs space-y-5">
                <div className="border-b border-borderline pb-3">
                  <h4 className="text-lg font-bold text-navy">
                    Step 5: Uploaded Documents &amp; Photos
                  </h4>
                  <p className="text-xs text-ink-secondary mt-0.5">
                    Submitted compliance certificates and storefront photography.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {COMPLIANCE_DOCS.map((d) => {
                    const doc = details.documents[d.key];
                    return (
                      <div
                        key={d.key}
                        className={`p-4 rounded-2xl border-2 border-dashed ${doc ? 'border-emerald-300 bg-emerald-50/40' : d.border
                          } flex flex-col items-center text-center gap-2`}
                      >
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${d.iconBg}`}>
                          <FileText className="w-5 h-5" />
                        </div>
                        <p className="font-bold text-ink">{d.label}</p>
                        <p className="text-ink-secondary">
                          {doc ? `${doc.name} • ${doc.size}` : 'Pending upload'}
                        </p>
                        <StatusBadge status={doc ? 'Approved' : 'Pending'} />
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                  {PHOTO_DOCS.map((p) => {
                    const doc = details.documents[p.key];
                    return (
                      <div key={p.key} className={`${p.colSpan} space-y-1.5`}>
                        <p className="font-bold text-ink">{p.label}</p>
                        <div className="rounded-2xl border border-borderline bg-slate-50 h-40 flex items-center justify-center overflow-hidden">
                          {doc?.previewUrl ? (
                            <img
                              src={doc.previewUrl}
                              alt={p.label}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="text-center p-4 text-ink-secondary">
                              <ImageIcon className="w-7 h-7 mx-auto mb-1 text-ink-muted" />
                              <p className="font-medium">
                                {doc ? `${doc.name} (${doc.size})` : 'No image uploaded'}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 6 VIEW: Review & Verify Summary + Menu & Orders */}
            {reviewStep === 6 && (
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-borderline space-y-1">
                    <p className="font-bold text-ink uppercase tracking-wider text-[10px]">
                      Step 1 · Owner Details
                    </p>
                    <p><strong>Name:</strong> {details.owner}</p>
                    <p><strong>Mobile:</strong> {details.ownerPhone}</p>
                    <p><strong>Email:</strong> {details.ownerEmail}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-borderline space-y-1">
                    <p className="font-bold text-ink uppercase tracking-wider text-[10px]">
                      Step 2 · Restaurant Info
                    </p>
                    <p><strong>Service:</strong> {details.serviceModel} • {details.foodClassification}</p>
                    <p><strong>Cuisines:</strong> {details.cuisines.join(', ')}</p>
                    <p><strong>Hours / Comm:</strong> {selected.workingHours} • {selected.commissionRate}%</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-borderline space-y-1">
                    <p className="font-bold text-ink uppercase tracking-wider text-[10px]">
                      Step 3 · Location
                    </p>
                    <p><strong>Address:</strong> {selected.address}</p>
                    <p><strong>Coordinates:</strong> {Number(details.lat).toFixed(4)}, {Number(details.lng).toFixed(4)}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-borderline space-y-1">
                    <p className="font-bold text-ink uppercase tracking-wider text-[10px]">
                      Step 4 · Business &amp; Bank
                    </p>
                    <p><strong>FSSAI / PAN:</strong> {selected.fssai} / {selected.pan}</p>
                    <p><strong>Bank:</strong> {details.bankName} ({details.ifsc})</p>
                  </div>
                </div>

                {/* Menu Snapshot & Recent Orders */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-ink-secondary mb-2">
                      Menu Snapshot ({selected.menuItems?.length || 0} items)
                    </h4>
                    {(selected.menuItems || []).length === 0 ? (
                      <p className="text-xs text-ink-muted italic">
                        Menu items will be published after partner approval.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {selected.menuItems.map((m) => (
                          <div
                            key={m.name}
                            className="flex items-center justify-between p-2.5 rounded-xl border border-borderline text-xs"
                          >
                            <div>
                              <p className="font-semibold text-ink">{m.name}</p>
                              <p className="text-ink-secondary">{m.category}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-ink">{formatCurrency(m.price)}</p>
                              <span
                                className={
                                  m.available ? 'text-status-success' : 'text-status-danger'
                                }
                              >
                                {m.available ? 'Available' : 'Out of Stock'}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-ink-secondary mb-2">
                      Recent Restaurant Orders ({restOrders.length})
                    </h4>
                    {restOrders.length === 0 ? (
                      <p className="text-xs text-ink-muted italic">
                        No recent orders in current view.
                      </p>
                    ) : (
                      <div className="border border-borderline rounded-xl overflow-hidden">
                        <table className="w-full text-xs text-left">
                          <thead className="bg-slate-50 text-ink-secondary">
                            <tr>
                              <th className="px-3 py-2">Order</th>
                              <th className="px-3 py-2">Customer</th>
                              <th className="px-3 py-2">Amount</th>
                              <th className="px-3 py-2">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-borderline">
                            {restOrders.map((o) => (
                              <tr key={o.id}>
                                <td className="px-3 py-2 font-semibold">{o.id}</td>
                                <td className="px-3 py-2">{o.customerName}</td>
                                <td className="px-3 py-2 font-semibold">
                                  {formatCurrency(o.total)}
                                </td>
                                <td className="px-3 py-2">
                                  <StatusBadge status={o.status} />
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Reject Reason Modal */}
      <Modal
        isOpen={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title={`Reject Registration — ${rejectTarget?.name || ''}`}
        subtitle="Provide a clear reason so the partner can correct and reapply."
        size="sm"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setRejectTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={handleConfirmReject}>
              Confirm Rejection
            </Button>
          </>
        }
      >
        <textarea
          rows={4}
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          placeholder="e.g. FSSAI certificate is expired or GST details do not match..."
          className="w-full rounded-xl border border-borderline p-3 text-sm focus:border-status-danger focus:outline-none focus:ring-2 focus:ring-red-100"
        />
      </Modal>
    </div>
  );
}
