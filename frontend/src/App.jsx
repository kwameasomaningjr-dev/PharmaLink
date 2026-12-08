import React, { useState, useEffect, useMemo, useCallback, useRef, Component } from 'react';
import ReactDOM from 'react-dom/client';
import { motion } from 'framer-motion';
import { TextRevealByWord } from './components/ui/text-reveal';
import { BrandPulseCurtain } from './components/common/BrandPulseCurtain';
import { MedicineDetailModal } from './components/MedicineDetailModal';
import { PharmacyRadarMap } from './components/PharmacyRadarMap';
import { MoMoCheckoutModal } from './components/MoMoCheckoutModal';
import { OrderTimelineTracker } from './components/OrderTimelineTracker';
import { KanbanOrderBoard } from './components/KanbanOrderBoard';
import { PrescriptionWorkspaceModal } from './components/PrescriptionWorkspaceModal';
import { BatchExpiryTracker } from './components/BatchExpiryTracker';
import { PlatformAnalyticsHeatmap } from './components/PlatformAnalyticsHeatmap';
import { CustomerOrdersModal } from './components/CustomerOrdersModal';
import { Icon } from './components/common/Icon';
import { MedicineCatalogPage } from './pages/MedicineCatalogPage';
import { PharmaciesPage } from './pages/PharmaciesPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { PrescriptionsPage } from './pages/PrescriptionsPage';
import { PlatformOperationsDashboard } from './pages/PlatformOperationsPage';
import { PharmacySettingsPage } from './pages/PharmacySettingsPage';
import { PickSlipModal } from './components/PickSlipModal';
import { LegalPage } from './pages/LegalPage';
import { SearchAssistantWidget } from './components/SearchAssistantWidget';
import { parseCsvPreview, autoDetectCsvMapping, remapCsvToCanonical } from './utils/csvMapper';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('PharmaLink UI Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '60px 20px', textAlign: 'center', fontFamily: 'Outfit, sans-serif', maxWidth: '600px', margin: '40px auto' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
            <Icon name="alertTriangle" size={54} style={{ color: '#f59e0b' }} />
          </div>
          <h2 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '12px' }}>Something went wrong loading PharmaLink</h2>
          <p style={{ color: 'var(--text-muted, #64748b)', marginBottom: '24px', lineHeight: 1.6 }}>
            {this.state.error?.message || 'An unexpected error occurred while rendering the portal.'}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="btn btn-primary"
            style={{ padding: '12px 28px' }}
          >
            Reload Application
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const GHANA_CITIES = [
  { name: 'Accra, Greater Accra', region: 'Greater Accra', lat: 5.6037, lng: -0.1870 },
  { name: 'East Legon, Accra', region: 'Greater Accra', lat: 5.6350, lng: -0.1580 },
  { name: 'Osu, Accra', region: 'Greater Accra', lat: 5.5560, lng: -0.1820 },
  { name: 'Airport Residential, Accra', region: 'Greater Accra', lat: 5.5980, lng: -0.1810 },
  { name: 'Spintex, Accra', region: 'Greater Accra', lat: 5.6450, lng: -0.0950 },
  { name: 'Tema, Greater Accra', region: 'Greater Accra', lat: 5.6698, lng: -0.0166 },
  { name: 'Kumasi, Ashanti', region: 'Ashanti', lat: 6.6885, lng: -1.6244 },
  { name: 'Takoradi, Western', region: 'Western', lat: 4.9016, lng: -1.7831 },
  { name: 'Tamale, Northern', region: 'Northern', lat: 9.4008, lng: -0.8393 },
  { name: 'Cape Coast, Central', region: 'Central', lat: 5.1054, lng: -1.2466 },
  { name: 'Koforidua, Eastern', region: 'Eastern', lat: 6.0941, lng: -0.2591 },
  { name: 'Sunyani, Bono', region: 'Bono', lat: 7.3349, lng: -2.3123 },
  { name: 'Ho, Volta', region: 'Volta', lat: 6.6000, lng: 0.4700 },
  { name: 'Wa, Upper West', region: 'Upper West', lat: 10.0600, lng: -2.5000 },
  { name: 'Bolgatanga, Upper East', region: 'Upper East', lat: 10.7856, lng: -0.8514 },
  { name: 'Techiman, Bono East', region: 'Bono East', lat: 7.5833, lng: -1.9333 },
  { name: 'Goaso, Ahafo', region: 'Ahafo', lat: 6.8000, lng: -2.5167 },
  { name: 'Nalerigu, North East', region: 'North East', lat: 10.5333, lng: -0.3667 },
  { name: 'Damongo, Savannah', region: 'Savannah', lat: 9.0833, lng: -1.8167 },
  { name: 'Sefwi Wiawso, Western North', region: 'Western North', lat: 6.2000, lng: -2.4833 },
];

function getNearestCityName(lat, lng) {
  const nearestCity = GHANA_CITIES.reduce((nearest, city) => {
    const currentDistance = ((city.lat - lat) ** 2) + ((city.lng - lng) ** 2);
    const nearestDistance = ((nearest.lat - lat) ** 2) + ((nearest.lng - lng) ** 2);
    return currentDistance < nearestDistance ? city : nearest;
  });
  return nearestCity.name;
}

const pagePaths = {
  home: '/',
  medicines: '/medicines',
  pharmacies: '/pharmacies',
  prescriptions: '/prescriptions',
  howItWorks: '/how-it-works',
  terms: '/terms',
  privacy: '/privacy',
};

function pageFromPath(pathname) {
  const match = Object.entries(pagePaths).find(([, path]) => path === pathname);
  return match?.[0] || 'home';
}

function adminPageFromPath(pathname, portal) {
  const prefix = portal === 'platform' ? '/platform/' : '/pharmacy/';
  if (!pathname.startsWith(prefix)) return portal === 'platform' ? 'network' : 'orders';
  const page = pathname.slice(prefix.length);
  if (portal === 'platform' && ['network', 'verification', 'analytics', 'audit'].includes(page)) return page;
  if (portal === 'pharmacy' && ['orders', 'inventory', 'prescriptions', 'settings'].includes(page)) return page;
  return portal === 'platform' ? 'network' : 'orders';
}

// Page and Hero components extracted to ./pages/ and ./components/common/


/* ==========================================================================
   Main App Component
   ========================================================================== */
function App() {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    try {
      const savedTheme = window.localStorage.getItem('pharmalink-theme');
      if (savedTheme === 'dark' || savedTheme === 'light') return savedTheme === 'dark';
    } catch (err) {
      console.warn('Could not read saved theme preference:', err);
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
    try {
      window.localStorage.setItem('pharmalink-theme', isDarkMode ? 'dark' : 'light');
    } catch (err) {
      console.warn('Could not save theme preference:', err);
    }
  }, [isDarkMode]);

  // Navigation & Portal State
  const [activePortal, setActivePortal] = useState(() => {
    const pathname = window.location.pathname;
    if (pathname.startsWith('/platform/')) return 'platform';
    if (pathname.startsWith('/pharmacy/')) return 'pharmacy';
    try {
      const savedUser = window.localStorage.getItem('pharmalink-user');
      if (savedUser) {
        const u = JSON.parse(savedUser);
        if (u.role === 'PLATFORM_OPS') return 'platform';
        if (['PHARMACY_ADMIN', 'PHARMACY_STAFF'].includes(u.role)) return 'pharmacy';
      }
    } catch {}
    return 'customer';
  });
  const [activePage, setActivePage] = useState(() => pageFromPath(window.location.pathname));
  const [activePharmTab, setActivePharmTab] = useState('orders'); // 'orders' | 'inventory' | 'prescriptions'
  const [activeAdminPage, setActiveAdminPage] = useState(() => {
    const pathname = window.location.pathname;
    return pathname.startsWith('/platform/')
      ? adminPageFromPath(pathname, 'platform')
      : adminPageFromPath(pathname, 'pharmacy');
  });
  const [platformFilter, setPlatformFilter] = useState('ALL');

  // Normalize legacy or root pharmacy URLs directly to /pharmacy/orders
  useEffect(() => {
    const pathname = window.location.pathname;
    if (pathname === '/pharmacy' || pathname === '/pharmacy/' || pathname === '/pharmacy/overview') {
      window.history.replaceState({}, '', '/pharmacy/orders');
    }
  }, []);
  
  // Auth state with localStorage persistence
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = window.localStorage.getItem('pharmalink-user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [currentToken, setCurrentToken] = useState(() => {
    try {
      return window.localStorage.getItem('pharmalink-auth-token');
    } catch {
      return null;
    }
  });
  const [authRestoring, setAuthRestoring] = useState(true);
  const [browserNotificationsEnabled, setBrowserNotificationsEnabled] = useState(false);
  const [pharmacyData, setPharmacyData] = useState(() => {
    try {
      const saved = window.localStorage.getItem('pharmalink-pharmacy');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      if (currentToken) {
        window.localStorage.setItem('pharmalink-auth-token', currentToken);
      } else {
        window.localStorage.removeItem('pharmalink-auth-token');
      }
    } catch {}
  }, [currentToken]);

  useEffect(() => {
    try {
      if (currentUser) {
        window.localStorage.setItem('pharmalink-user', JSON.stringify(currentUser));
      } else {
        window.localStorage.removeItem('pharmalink-user');
      }
    } catch {}
  }, [currentUser]);

  useEffect(() => {
    try {
      if (pharmacyData) {
        window.localStorage.setItem('pharmalink-pharmacy', JSON.stringify(pharmacyData));
      } else {
        window.localStorage.removeItem('pharmalink-pharmacy');
      }
    } catch {}
  }, [pharmacyData]);

  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(() => {
    try {
      return window.__deferredInstallPrompt || null;
    } catch {
      return null;
    }
  });
  const [isInstallDismissed, setIsInstallDismissed] = useState(false);
  const [isInstallGuideOpen, setIsInstallGuideOpen] = useState(false);
  const [isStandaloneMode, setIsStandaloneMode] = useState(() => {
    try {
      return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      window.__deferredInstallPrompt = event;
      setDeferredInstallPrompt(event);
    };
    const handleCustomInstallReady = () => {
      if (window.__deferredInstallPrompt) {
        setDeferredInstallPrompt(window.__deferredInstallPrompt);
      }
    };
    const handleAppInstalled = () => {
      window.__deferredInstallPrompt = null;
      setDeferredInstallPrompt(null);
      setIsStandaloneMode(true);
      showToast('PharmaLink installed to home screen!', 'success');
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('pharmalink:install-available', handleCustomInstallReady);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('pharmalink:app-installed', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('pharmalink:install-available', handleCustomInstallReady);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('pharmalink:app-installed', handleAppInstalled);
    };
  }, []);

  const handleInstallPwa = async () => {
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      try {
        const choice = await deferredInstallPrompt.userChoice;
        if (choice?.outcome === 'accepted') {
          setDeferredInstallPrompt(null);
        }
      } catch {}
    } else {
      setIsInstallGuideOpen(true);
    }
  };

  const isPharmacyUser = useMemo(() => {
    return (
      currentUser?.role === 'PLATFORM_OPS' ||
      currentUser?.role === 'PHARMACY_ADMIN' ||
      currentUser?.role === 'PHARMACY_STAFF'
    );
  }, [currentUser]);

  useEffect(() => {
    if (isPharmacyUser) {
      setActivePortal(currentUser?.role === 'PLATFORM_OPS' ? 'platform' : 'pharmacy');
    }
  }, [isPharmacyUser, currentUser]);

  // Search & Geolocation State
  const [searchQuery, setSearchQuery] = useState(() => pageFromPath(window.location.pathname) === 'medicines' ? '' : 'Paracetamol');
  const [selectedPharmacyFilter, setSelectedPharmacyFilter] = useState(null);
  const [location, setLocation] = useState({ lat: 5.6037, lng: -0.1870, name: 'Accra, Greater Accra' });
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // Cart
  const [cart, setCart] = useState({
    pharmacyId: null,
    pharmacyName: null,
    fulfillmentType: 'PICKUP',
    items: [],
    customerNote: '',
    deliveryAddress: 'Accra, Greater Accra',
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Modals
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [googleClientId, setGoogleClientId] = useState(null);
  const [loginView, setLoginView] = useState('login'); // 'login' | 'forgot' | 'reset'
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [isSendingReset, setIsSendingReset] = useState(false);
  const googleBtnRef = useRef(null);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [registerRole, setRegisterRole] = useState('CUSTOMER'); // 'CUSTOMER' | 'PHARMACY_ADMIN'
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isMyOrdersOpen, setIsMyOrdersOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isPhysicalStockModalOpen, setIsPhysicalStockModalOpen] = useState(false);
  const [isCsvImportModalOpen, setIsCsvImportModalOpen] = useState(false);
  const [isPosModalOpen, setIsPosModalOpen] = useState(false);
  const [isRxModalOpen, setIsRxModalOpen] = useState(false);
  const [pharmacyConflictItem, setPharmacyConflictItem] = useState(null);
  const [selectedMedicineDetail, setSelectedMedicineDetail] = useState(null);
  const [isMoMoModalOpen, setIsMoMoModalOpen] = useState(false);
  const [selectedPrescriptionForReview, setSelectedPrescriptionForReview] = useState(null);
  const [pharmacyOrderViewMode, setPharmacyOrderViewMode] = useState('kanban'); // 'kanban' | 'table'
  const [activePickSlipOrder, setActivePickSlipOrder] = useState(null);

  // Custom location search input inside location modal
  const [customCitySearch, setCustomCitySearch] = useState('');

  // Data history
  const [myOrders, setMyOrders] = useState([]);
  const [myNotifications, setMyNotifications] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState('');
  const [pharmacyOrders, setPharmacyOrders] = useState([]);
  const [pharmacyOrderSearch, setPharmacyOrderSearch] = useState('');
  const [pharmacyInventory, setPharmacyInventory] = useState([]);
  const [pendingPrescriptions, setPendingPrescriptions] = useState([]);
  const [platformPharmacies, setPlatformPharmacies] = useState([]);
  const [platformOrganizations, setPlatformOrganizations] = useState([]);
  const [platformAuditEvents, setPlatformAuditEvents] = useState([]);
  const [platformLoading, setPlatformLoading] = useState(false);
  const [verifiedPharmacies, setVerifiedPharmacies] = useState([]);
  const [verifiedPharmaciesLoading, setVerifiedPharmaciesLoading] = useState(false);
  
  // PMS/POS Integrations state
  const [pharmacyConnections, setPharmacyConnections] = useState([]);
  const [pharmacySyncHistory, setPharmacySyncHistory] = useState([]);
  const [selectedProvider, setSelectedProvider] = useState('primecare');
  const [webhookSecretInput, setWebhookSecretInput] = useState('');
  const [isSyncingPos, setIsSyncingPos] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  
  // Forms state
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Patient Registration Form
  const [regFirstName, setRegFirstName] = useState('');
  const [regLastName, setRegLastName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');

  // Pharmacy Registration Form
  const [regPharmName, setRegPharmName] = useState('');
  const [regPharmLicense, setRegPharmLicense] = useState('');
  const [regPharmAddress, setRegPharmAddress] = useState('');

  // Physical Stock Form
  const [selectedStockMedId, setSelectedStockMedId] = useState('');
  const [physicalQty, setPhysicalQty] = useState(50);
  const [physicalUnitPrice, setPhysicalUnitPrice] = useState(12.50);

  // CSV Import & File Upload Form
  const [csvContent, setCsvContent] = useState('');
  const [csvMapping, setCsvMapping] = useState({
    medicine_name: '',
    quantity: '',
    unit_price: '',
    external_product_id: '',
  });
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [prescriptionFile, setPrescriptionFile] = useState(null);

  // Pharmacy Reject Order Modal
  const [rejectModalOrder, setRejectModalOrder] = useState(null);
  const [rejectReason, setRejectReason] = useState('Out of physical stock');
  const [rejectCustomNote, setRejectCustomNote] = useState('');
  const [isSubmittingReject, setIsSubmittingReject] = useState(false);

  // POS Sync Form
  const [posTerminalId, setPosTerminalId] = useState('POS-TERMINAL-01');

  // Global Escape key listener to close active modal (WCAG 2.1.2)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (rejectModalOrder && !isSubmittingReject) {
          setRejectModalOrder(null);
        } else if (selectedPrescriptionForReview) {
          setSelectedPrescriptionForReview(null);
        } else if (isMoMoModalOpen) {
          setIsMoMoModalOpen(false);
        } else if (selectedMedicineDetail) {
          setSelectedMedicineDetail(null);
        } else if (isMyOrdersOpen) {
          setIsMyOrdersOpen(false);
        } else if (isLocationModalOpen) {
          setIsLocationModalOpen(false);
        } else if (isCartOpen) {
          setIsCartOpen(false);
        } else if (pharmacyConflictItem) {
          setPharmacyConflictItem(null);
        } else if (isRxModalOpen) {
          setIsRxModalOpen(false);
        } else if (isLoginOpen) {
          setIsLoginOpen(false);
        } else if (isRegisterOpen) {
          setIsRegisterOpen(false);
        } else if (isPhysicalStockModalOpen) {
          setIsPhysicalStockModalOpen(false);
        } else if (isCsvImportModalOpen) {
          setIsCsvImportModalOpen(false);
        } else if (isPosModalOpen) {
          setIsPosModalOpen(false);
        } else if (isNotificationsOpen) {
          setIsNotificationsOpen(false);
        } else if (isProfileOpen) {
          setIsProfileOpen(false);
        } else if (isInstallGuideOpen) {
          setIsInstallGuideOpen(false);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    rejectModalOrder, isSubmittingReject, selectedPrescriptionForReview,
    isMoMoModalOpen, selectedMedicineDetail, isMyOrdersOpen, isLocationModalOpen,
    isCartOpen, pharmacyConflictItem, isRxModalOpen, isLoginOpen, isRegisterOpen,
    isPhysicalStockModalOpen, isCsvImportModalOpen, isPosModalOpen,
    isNotificationsOpen, isProfileOpen, isInstallGuideOpen
  ]);

  // Toast Banners
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  // Load Pharmacy Operations Data
  const loadPharmacyData = useCallback(async (token = currentToken) => {
    if (!token) return;
    try {
      const ordersRes = await fetch('/v1/pharmacy/orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const ordersData = await ordersRes.json();
      if (ordersRes.ok && ordersData.data) setPharmacyOrders(ordersData.data);

      const invRes = await fetch('/v1/inventory', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const invData = await invRes.json();
      if (invRes.ok && invData.data) setPharmacyInventory(invData.data);

      const rxRes = await fetch('/v1/prescriptions/pending', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const rxData = await rxRes.json();
      if (rxRes.ok && rxData.data) setPendingPrescriptions(rxData.data);

      const meRes = await fetch('/v1/pharmacies/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const meData = await meRes.json();
      if (meRes.ok && meData.data) setPharmacyData(meData.data);

      const intRes = await fetch('/v1/integrations', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const intData = await intRes.json();
      if (intRes.ok && intData.data) {
        setPharmacyConnections(intData.data.connections || []);
        setPharmacySyncHistory(intData.data.sync_history || []);
      }
    } catch (err) {
      console.error('Failed to load pharmacy portal data:', err);
    }
  }, [currentToken]);

  const loadIntegrationsData = useCallback(async (token = currentToken) => {
    if (!token) return;
    try {
      const res = await fetch('/v1/integrations', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.data) {
        setPharmacyConnections(data.data.connections || []);
        setPharmacySyncHistory(data.data.sync_history || []);
      }
    } catch (err) {
      console.error('Failed to load integration connections:', err);
    }
  }, [currentToken]);

  const loadPlatformData = useCallback(async (token = currentToken) => {
    const activeTok = token || currentToken;
    if (!activeTok) return;
    setPlatformLoading(true);
    try {
      const res = await fetch('/v1/platform/pharmacies', {
        headers: { 'Authorization': `Bearer ${activeTok}` }
      });
      const data = await res.json();
      if (!res.ok || !data.data) throw new Error(data.error?.message || 'Could not load pharmacy network.');
      setPlatformPharmacies(data.data);
      const orgRes = await fetch('/v1/platform/organizations', {
        headers: { 'Authorization': `Bearer ${activeTok}` }
      });
      if (orgRes.ok) {
        const orgData = await orgRes.json();
        if (orgData.data) setPlatformOrganizations(orgData.data);
      }
      const auditRes = await fetch('/v1/platform/audit?limit=30', {
        headers: { 'Authorization': `Bearer ${activeTok}` }
      });
      const auditData = await auditRes.json();
      if (!auditRes.ok || !auditData.data) throw new Error(auditData.error?.message || 'Could not load platform audit activity.');
      setPlatformAuditEvents(auditData.data);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setPlatformLoading(false);
    }
  }, [currentToken, showToast]);

  const loadVerifiedPharmacies = useCallback(async () => {
    setVerifiedPharmaciesLoading(true);
    try {
      const url = `/v1/pharmacies?latitude=${location.lat}&longitude=${location.lng}`;
      const res = await fetch(url);
      const data = await res.json();
      if (res.ok && data.data) {
        setVerifiedPharmacies(data.data || []);
      }
    } catch (err) {
      console.error('Failed to load verified pharmacies:', err);
    } finally {
      setVerifiedPharmaciesLoading(false);
    }
  }, [location.lat, location.lng]);

  useEffect(() => {
    loadVerifiedPharmacies();
  }, [loadVerifiedPharmacies]);

  useEffect(() => {
    if (!currentToken) {
      setAuthRestoring(false);
      return;
    }

    let cancelled = false;
    const restoreSession = async () => {
      try {
        const res = await fetch('/v1/auth/me', {
          headers: { 'Authorization': `Bearer ${currentToken}` },
        });
        if (res.status === 401 || res.status === 403) {
          throw new Error('SESSION_INVALID');
        }
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.data) {
          if (!cancelled) {
            showToast('PharmaLink API is temporarily unavailable. Using cached session.', 'info');
          }
          return;
        }
        if (!cancelled) {
          setCurrentUser(data.data.user);
          setPharmacyData(data.data.pharmacy || null);
          const currentPath = window.location.pathname;
          if (data.data.user.role === 'PLATFORM_OPS') {
            setActivePortal('platform');
            if (currentPath.startsWith('/platform/')) {
              setActiveAdminPage(adminPageFromPath(currentPath, 'platform'));
            } else {
              setActiveAdminPage('network');
            }
            loadPlatformData(currentToken);
          } else if (['PHARMACY_ADMIN', 'PHARMACY_STAFF'].includes(data.data.user.role)) {
            setActivePortal('pharmacy');
            if (currentPath.startsWith('/pharmacy/')) {
              setActiveAdminPage(adminPageFromPath(currentPath, 'pharmacy'));
            } else {
              setActiveAdminPage('orders');
            }
            loadPharmacyData(currentToken);
          } else {
            setActivePortal('customer');
            setActivePage(pageFromPath(currentPath));
          }
        }
      } catch (err) {
        if (!cancelled) {
          if (err && err.message === 'SESSION_INVALID') {
            try {
              window.localStorage.removeItem('pharmalink-auth-token');
              window.localStorage.removeItem('pharmalink-user');
              window.localStorage.removeItem('pharmalink-pharmacy');
            } catch {}
            setCurrentToken(null);
            setCurrentUser(null);
            setPharmacyData(null);
          } else {
            showToast('Offline or API unreachable. Reconnect to sync live data.', 'info');
          }
        }
      } finally {
        if (!cancelled) setAuthRestoring(false);
      }
    };
    restoreSession();
    return () => { cancelled = true; };
  }, [currentToken, loadPharmacyData]);

  const saveBrowserNotificationPreference = useCallback(async (enabled) => {
    if (!currentToken) return;
    if (enabled) {
      if (!('Notification' in window)) {
        showToast('Browser notifications are not supported here. In-app notifications remain enabled.', 'info');
        return;
      }
      const permission = window.Notification.permission === 'granted'
        ? 'granted'
        : await window.Notification.requestPermission();
      if (permission !== 'granted') {
        showToast('Browser notification permission was not granted. In-app notifications remain enabled.', 'info');
        return;
      }
    }
    try {
      const res = await fetch('/v1/notifications/preferences', {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${currentToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ browser_push_enabled: enabled }),
      });
      const data = await res.json();
      if (!res.ok || !data.data) throw new Error(data.error?.message || 'Could not save notification preference.');
      setBrowserNotificationsEnabled(data.data.browser_push_enabled);
      showToast(enabled
        ? 'Browser notification preference saved. Push delivery will be available when enabled by PharmaLink.'
        : 'Browser notification preference disabled. In-app notifications remain enabled.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, [currentToken, showToast]);

  useEffect(() => {
    if (!currentToken || currentUser?.role !== 'CUSTOMER') {
      setBrowserNotificationsEnabled(false);
      return;
    }
    let cancelled = false;
    fetch('/v1/notifications/preferences', {
      headers: { 'Authorization': `Bearer ${currentToken}` },
    }).then((res) => res.json().then((data) => ({ res, data })))
      .then(({ res, data }) => {
        if (!res.ok || !data.data) throw new Error(data.error?.message || 'Could not load notification preference.');
        if (!cancelled) setBrowserNotificationsEnabled(data.data.browser_push_enabled);
      })
      .catch((err) => console.error('Failed to load notification preference:', err));
    return () => { cancelled = true; };
  }, [currentToken, currentUser?.id, currentUser?.role]);

  const fetchNotifications = useCallback(async () => {
    if (!currentToken) return;
    try {
      const res = await fetch('/v1/notifications', {
        headers: { 'Authorization': `Bearer ${currentToken}` },
      });
      const data = await res.json();
      if (res.ok && data.data) setMyNotifications(data.data);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    }
  }, [currentToken]);

  const markNotificationAsRead = useCallback(async (notificationId) => {
    if (!currentToken) return;
    try {
      const res = await fetch(`/v1/notifications/${notificationId}/read`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${currentToken}` },
      });
      const data = await res.json();
      if (!res.ok || !data.data) throw new Error(data.error?.message || 'Could not mark notification as read.');
      setMyNotifications((previous) => previous.map((notification) =>
        notification.id === notificationId ? data.data : notification
      ));
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, [currentToken, showToast]);

  useEffect(() => {
    if (currentUser && activePortal === 'customer') {
      fetchNotifications();
    }
  }, [activePortal, currentUser, fetchNotifications]);

  const navigateTo = useCallback((page) => {
    const path = pagePaths[page] || pagePaths.home;
    window.history.pushState({}, '', path);
    setActivePage(page);
    setActivePortal('customer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateAdminPage = useCallback((portal, page) => {
    const path = `/${portal}/${page}`;
    window.history.pushState({}, '', path);
    setActivePortal(portal);
    setActiveAdminPage(page);
    if (portal === 'pharmacy' && ['orders', 'inventory', 'prescriptions'].includes(page)) {
      setActivePharmTab(page);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const handleBrowserNavigation = () => {
      const pathname = window.location.pathname;
      if (pathname.startsWith('/platform/')) {
        setActivePortal('platform');
        setActiveAdminPage(adminPageFromPath(pathname, 'platform'));
      } else if (pathname.startsWith('/pharmacy/')) {
        const page = adminPageFromPath(pathname, 'pharmacy');
        setActivePortal('pharmacy');
        setActiveAdminPage(page);
        if (['orders', 'inventory', 'prescriptions'].includes(page)) setActivePharmTab(page);
        if (pathname === '/pharmacy' || pathname === '/pharmacy/' || pathname === '/pharmacy/overview') {
          window.history.replaceState({}, '', '/pharmacy/orders');
        }
      } else if (currentUser?.role === 'PLATFORM_OPS') {
        setActivePortal('platform');
        setActiveAdminPage('network');
      } else if (currentUser?.role === 'PHARMACY_ADMIN' || currentUser?.role === 'PHARMACY_STAFF') {
        setActivePortal('pharmacy');
        setActiveAdminPage('orders');
        setActivePharmTab('orders');
      } else {
        setActivePage(pageFromPath(pathname));
        setActivePortal('customer');
      }
    };
    window.addEventListener('popstate', handleBrowserNavigation);
    return () => window.removeEventListener('popstate', handleBrowserNavigation);
  }, []);

  // Geolocation Access Handler (Browser Location API)
  const requestGeoLocation = useCallback(() => {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by your browser', 'error');
      return;
    }
    showToast('Detecting GPS location for nearest pharmacy proximity matching in Ghana...', 'info');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lng = Number(pos.coords.longitude.toFixed(4));
        setLocation({
          lat,
          lng,
          name: getNearestCityName(lat, lng)
        });
        showToast(`Proximity updated near ${getNearestCityName(lat, lng)}.`, 'success');
        setIsLocationModalOpen(false);
      },
      (err) => {
        console.warn('Geolocation error:', err);
        showToast(`Could not access GPS (${err.message}). Select your region or city in Ghana.`, 'info');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, [showToast]);

  // Auto-detect location on initial load
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = Number(pos.coords.latitude.toFixed(4));
          const lng = Number(pos.coords.longitude.toFixed(4));
          setLocation({
            lat,
            lng,
            name: getNearestCityName(lat, lng)
          });
        },
        () => {},
        { timeout: 5000 }
      );
    }
  }, []);

  // Perform Search
  const performSearch = useCallback(async (query = searchQuery, pharmacyFilter = selectedPharmacyFilter) => {
    setIsSearching(true);
    try {
      const resultLimit = activePage === 'medicines' ? 100 : 20;
      let url = `/v1/medicines/search?q=${encodeURIComponent(query)}&latitude=${location.lat}&longitude=${location.lng}&limit=${resultLimit}`;
      if (pharmacyFilter?.id) {
        url += `&pharmacy_id=${encodeURIComponent(pharmacyFilter.id)}`;
      }
      const res = await fetch(url);
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.data) {
        setSearchResults(data.data || []);
      } else {
        showToast(
          res.status === 503
            ? 'PharmaLink is starting up. Please retry in a moment.'
            : (data.error?.message || 'Could not load medicine results.'),
          'error'
        );
      }
    } catch (err) {
      showToast('Search request failed', 'error');
    } finally {
      setIsSearching(false);
    }
  }, [searchQuery, selectedPharmacyFilter, location.lat, location.lng, activePage, showToast]);

  const handleBrowsePharmacyStock = useCallback((pharmacy) => {
    setSelectedPharmacyFilter(pharmacy);
    setSearchQuery('');
    navigateTo('medicines');
    performSearch('', pharmacy);
  }, [navigateTo, performSearch]);

  const handleClearPharmacyFilter = useCallback(() => {
    setSelectedPharmacyFilter(null);
    setSearchQuery('');
    performSearch('', null);
  }, [performSearch]);

  useEffect(() => {
    performSearch(searchQuery, selectedPharmacyFilter);
  }, [searchQuery, selectedPharmacyFilter, location.lat, location.lng, activePage]);

  // Handle Sign In (Login)
  useEffect(() => {
    fetch('/v1/auth/config')
      .then((r) => r.json())
      .then((d) => {
        if (d?.data?.google_client_id) setGoogleClientId(d.data.google_client_id);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!isLoginOpen || loginView !== 'login' || !googleClientId || !googleBtnRef.current) return;
    if (!window.google?.accounts?.id) return;
    window.google.accounts.id.initialize({
      client_id: googleClientId,
      callback: async (response) => {
        try {
          setAuthError('');
          const res = await fetch('/v1/auth/google', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ credential: response.credential }),
          });
          const data = await res.json();
          if (!res.ok || !data.data) throw new Error(data.error?.message || 'Google sign-in failed.');
          setCurrentUser(data.data.user);
          setCurrentToken(data.data.token);
          setIsLoginOpen(false);
          showToast(`Welcome, ${data.data.user.first_name}!`, 'success');
        } catch (err) {
          setAuthError(err.message);
        }
      },
    });
    googleBtnRef.current.innerHTML = '';
    window.google.accounts.id.renderButton(googleBtnRef.current, {
      theme: isDarkMode ? 'filled_black' : 'outline',
      size: 'large',
      width: 320,
      text: 'continue_with',
    });
  }, [isLoginOpen, loginView, googleClientId, isDarkMode, showToast]);

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    setAuthError('');
    try {
      const res = await fetch('/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: loginIdentifier, password: loginPassword })
      });
      const data = await res.json();
      
      if (!res.ok || !data.data) {
        throw new Error(data.error?.message || 'Invalid email/phone or password');
      }

      setCurrentUser(data.data.user);
      setCurrentToken(data.data.token);
      setPharmacyData(data.data.pharmacy || null);
      setIsLoginOpen(false);

      if (data.data.user.role === 'PLATFORM_OPS') {
        setActivePortal('platform');
        setActiveAdminPage('network');
        window.history.replaceState({}, '', '/platform/network');
        showToast(`Welcome to Platform Operations, ${data.data.user.first_name}!`, 'success');
        loadPlatformData(data.data.token);
      } else if (data.data.user.role === 'PHARMACY_ADMIN' || data.data.user.role === 'PHARMACY_STAFF') {
        setActivePortal('pharmacy');
        setActiveAdminPage('orders');
        setActivePharmTab('orders');
        window.history.replaceState({}, '', '/pharmacy/orders');
        showToast(`Welcome to Pharmacy Dispensary, ${data.data.user.first_name}!`, 'success');
        loadPharmacyData(data.data.token);
      } else {
        setActivePortal('customer');
        showToast(`Welcome back, ${data.data.user.first_name}!`, 'success');
      }
    } catch (err) {
      setAuthError(err.message);
      showToast(err.message, 'error');
    }
  };

  // Handle Create Account (Registration)
  const handleRegister = async (e) => {
    if (e) e.preventDefault();
    setAuthError('');

    if (!regFirstName || !regEmail || !regPassword) {
      showToast('Please fill in all required registration fields.', 'error');
      return;
    }

    try {
      const userRes = await fetch('/v1/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          first_name: regFirstName,
          last_name: regLastName,
          email: regEmail,
          phone: regPhone,
          password: regPassword,
          role: 'CUSTOMER'
        })
      });
      const userData = await userRes.json();
      if (!userRes.ok || !userData.data) {
        throw new Error(userData.error?.message || 'Registration failed');
      }

      const token = userData.data.token;
      let createdPharmacy = null;

      if (registerRole === 'PHARMACY_ADMIN') {
        const pharmRes = await fetch('/v1/pharmacies', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            legal_name: `${regPharmName || regFirstName + ' Pharmacy'} Ltd`,
            display_name: regPharmName || `${regFirstName} Pharmacy`,
            license_number: regPharmLicense || `FDA-PH-2024-${Math.floor(1000 + Math.random() * 9000)}`,
            address_line: regPharmAddress || location.name,
            city: location.name.split(',')[0] || 'Accra',
            region: 'Ghana',
            latitude: location.lat,
            longitude: location.lng,
            phone: regPhone || '+233302111222',
            email: regEmail,
          })
        });
        const pharmData = await pharmRes.json();
        if (pharmRes.ok && pharmData.data) {
          createdPharmacy = pharmData.data;
        }
      }

      const loginRes = await fetch('/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: regEmail, password: regPassword })
      });
      const loginData = await loginRes.json();
      if (loginRes.ok && loginData.data) {
        setCurrentUser(loginData.data.user);
        setCurrentToken(loginData.data.token);
        setPharmacyData(loginData.data.pharmacy || createdPharmacy || null);
      } else {
        setCurrentUser(userData.data.user);
        setCurrentToken(userData.data.token);
      }

      setIsRegisterOpen(false);
      
      if (registerRole === 'PHARMACY_ADMIN') {
        setActivePortal('customer');
        showToast('Pharmacy application submitted and is pending platform verification. You can use the customer account while it is reviewed.', 'info');
      } else {
        setActivePortal('customer');
        showToast(`Account created! Welcome to PharmaLink, ${regFirstName}!`, 'success');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const updatePlatformPharmacyStatus = useCallback(async (pharmacy, status) => {
    if (!currentToken) return;
    try {
      const res = await fetch(`/v1/platform/pharmacies/${pharmacy.id}/verification`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentToken}`,
        },
        body: JSON.stringify({ verification_status: status }),
      });
      const data = await res.json();
      if (!res.ok || !data.data) throw new Error(data.error?.message || 'Could not update pharmacy verification status.');
      showToast(`${pharmacy.display_name} is now ${status.toLowerCase()}.`, 'success');
      await loadPlatformData(currentToken);
      await loadVerifiedPharmacies();
      performSearch();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, [currentToken, loadPlatformData, loadVerifiedPharmacies, performSearch, showToast]);

  const reviewPrescription = useCallback(async (prescriptionId, status) => {
    if (!currentToken) return;
    try {
      const res = await fetch(`/v1/prescriptions/${prescriptionId}/review`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentToken}`,
        },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok || !data.data) throw new Error(data.error?.message || 'Prescription review failed.');
      setPendingPrescriptions((previous) => previous.filter((item) => item.id !== prescriptionId));
      showToast(
        status === 'CLARIFICATION_REQUIRED'
          ? 'Clarification requested. The customer will see an in-app notification.'
          : `Prescription ${status.toLowerCase().replace('_', ' ')}.`,
        'success'
      );
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, [currentToken, showToast]);

  const viewPrescriptionFile = useCallback(async (prescriptionId) => {
    if (!currentToken) return;
    try {
      const res = await fetch(`/v1/prescriptions/${prescriptionId}/file`, {
        headers: { 'Authorization': `Bearer ${currentToken}` },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error?.message || 'Prescription file could not be opened.');
      }
      const fileUrl = URL.createObjectURL(await res.blob());
      window.open(fileUrl, '_blank', 'noopener,noreferrer');
      window.setTimeout(() => URL.revokeObjectURL(fileUrl), 60_000);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, [currentToken, showToast]);

  useEffect(() => {
    if (activePortal === 'pharmacy' && currentToken && currentUser?.role !== 'PLATFORM_OPS') {
      loadPharmacyData(currentToken);
    }
    if (activePortal === 'platform' && currentToken) {
      loadPlatformData(currentToken);
    }
  }, [activePortal, currentToken, currentUser?.role, loadPharmacyData, loadPlatformData]);

  // Cart Management
  const addToCart = (resultItem) => {
    const pharmId = resultItem.pharmacy.id;
    const pharmName = resultItem.pharmacy.display_name;

    if (cart.pharmacyId && cart.pharmacyId !== pharmId && cart.items.length > 0) {
      setPharmacyConflictItem(resultItem);
      return;
    }

    setCart((prev) => {
      const existing = prev.items.find((i) => i.medicine.id === resultItem.medicine.id);
      let updatedItems;
      if (existing) {
        updatedItems = prev.items.map((i) =>
          i.medicine.id === resultItem.medicine.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      } else {
        updatedItems = [...prev.items, {
          medicine: resultItem.medicine,
          pharmacy_id: pharmId,
          quantity: 1,
          price: resultItem.price,
          fulfillment_options: resultItem.pharmacy.fulfillment_options || {},
        }];
      }
      return {
        ...prev,
        pharmacyId: pharmId,
        pharmacyName: pharmName,
        items: updatedItems,
      };
    });
    showToast(`Added ${resultItem.medicine.generic_name} to cart`, 'success');
  };

  const handleConfirmCartPharmacySwitch = () => {
    if (!pharmacyConflictItem) return;
    const pharmId = pharmacyConflictItem.pharmacy.id;
    const pharmName = pharmacyConflictItem.pharmacy.display_name;

    setCart({
      pharmacyId: pharmId,
      pharmacyName: pharmName,
      fulfillmentType: 'PICKUP',
      items: [{
        medicine: pharmacyConflictItem.medicine,
        pharmacy_id: pharmId,
        quantity: 1,
        price: pharmacyConflictItem.price,
        fulfillment_options: pharmacyConflictItem.pharmacy.fulfillment_options || {},
      }],
      customerNote: '',
      deliveryAddress: location.name,
    });
    setPrescriptionFile(null);
    setPharmacyConflictItem(null);
    showToast(`Cart updated with items from ${pharmName}`, 'info');
  };

  const updateCartQty = (medId, delta) => {
    setCart((prev) => {
      const updated = prev.items
        .map((i) => (i.medicine.id === medId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0);
      return { ...prev, items: updated };
    });
  };

  const handlePrescriptionFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('Prescription files must be 5 MB or smaller.', 'error');
      event.target.value = '';
      return;
    }
    if (!['application/pdf', 'image/jpeg', 'image/png'].includes(file.type)) {
      showToast('Upload a PDF, JPG, or PNG prescription.', 'error');
      event.target.value = '';
      return;
    }
    setPrescriptionFile(file);
    showToast(`Prescription file "${file.name}" attached.`, 'success');
  };

  const handleReplacementPrescriptionUpload = async (orderId, event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !currentToken) return;

    const formData = new FormData();
    formData.append('order_id', orderId);
    formData.append('file', file);

    try {
      const res = await fetch('/v1/prescriptions', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${currentToken}` },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.data) {
        throw new Error(data.error?.message || 'Could not upload the replacement prescription.');
      }
      showToast('Replacement prescription uploaded for pharmacist review.', 'success');
      await fetchMyOrders();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Paystack Online Payment Trigger (MTN MoMo, Telecel Cash, AT Money, Debit Card)
  // Paystack Online Payment Trigger (MTN MoMo, Telecel Cash, AT Money, Debit Card)
  const handlePayWithPaystack = async (order) => {
    if (!currentToken) {
      setIsLoginOpen(true);
      return;
    }
    const orderId = order.id;
    const amountMinor = Number(order.total_minor || order.total_amount_minor || 0);
    const orderNum = order.order_number || `#${orderId.substring(0, 8)}`;

    setIsProcessingPayment(true);
    try {
      showToast(`Connecting to Paystack checkout for ${orderNum}...`, 'info');
      const idempotencyKey = `pay_${orderId}_${Date.now()}`;
      const res = await fetch(`/v1/payments/orders/${orderId}/payments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentToken}`,
          'Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify({ idempotency_key: idempotencyKey }),
      });
      const data = await res.json();
      if (!res.ok || !data.data) {
        throw new Error(data.error?.message || 'Could not initiate payment session.');
      }

      const payment = data.data;
      const paystackPubKey = payment.public_key;

      const verifyPaymentRef = function(ref) {
        showToast('Verifying payment with network...', 'info');
        fetch('/v1/payments/verify', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${currentToken}`,
          },
          body: JSON.stringify({ reference: ref || payment.provider_reference }),
        })
          .then(function(r) { return r.json(); })
          .then(function(vData) {
            if (vData.data?.status === 'SUCCESS') {
              showToast(`Payment of GHS ${(amountMinor / 100).toFixed(2)} verified successfully!`, 'success');
            }
            fetchMyOrders();
          })
          .catch(function(err) {
            console.warn('Payment verify warning:', err);
            fetchMyOrders();
          });
      };

      // If server returned a Paystack public key and PaystackPop is available, open inline popup
      let popupOpened = false;
      if (paystackPubKey && typeof window !== 'undefined' && window.PaystackPop && typeof window.PaystackPop.setup === 'function') {
        try {
          const handler = window.PaystackPop.setup({
            key: paystackPubKey,
            email: currentUser?.email || 'customer@pharmalink.gh',
            amount: amountMinor,
            currency: 'GHS',
            channels: ['mobile_money', 'card'],
            ref: payment.provider_reference || `PL_PAY_${Date.now()}`,
            callback: function(response) {
              showToast('Payment received! Verifying...', 'success');
              verifyPaymentRef(response && response.reference ? response.reference : payment.provider_reference);
            },
            onSuccess: function(response) {
              showToast('Payment received! Verifying...', 'success');
              verifyPaymentRef(response && response.reference ? response.reference : payment.provider_reference);
            },
            onClose: function() {
              showToast('Payment window closed.', 'info');
              fetchMyOrders();
            },
            onCancel: function() {
              showToast('Payment window closed.', 'info');
              fetchMyOrders();
            },
          });
          if (handler && typeof handler.openIframe === 'function') {
            handler.openIframe();
            popupOpened = true;
          }
        } catch (popupErr) {
          console.warn('PaystackPop inline error, redirecting to authorization_url:', popupErr);
        }
      }

      if (!popupOpened && payment.authorization_url) {
        window.location.href = payment.authorization_url;
      } else if (!popupOpened) {
        showToast('Payment session created. Reference: ' + (payment.provider_reference || payment.id), 'success');
        fetchMyOrders();
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  // Submit Order & Optionally trigger instant Paystack payment
  const handleCheckout = async (payOnline = false) => {
    if (!currentToken) {
      setIsCartOpen(false);
      setIsLoginOpen(true);
      showToast('Please sign in to place your order', 'info');
      return;
    }

    if (cart.items.length === 0) return;
    const prescriptionItems = cart.items.filter((item) => item.medicine.prescription_required);
    const hasPrescription = prescriptionItems.length > 0;
    if (hasPrescription && !prescriptionFile) {
      const prescriptionNames = prescriptionItems.map((item) => item.medicine.generic_name).join(', ');
      showToast(`Attach a prescription for: ${prescriptionNames}.`, 'error');
      return;
    }

    try {
      const res = await fetch('/v1/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentToken}`
        },
        body: JSON.stringify({
          pharmacy_id: cart.pharmacyId,
          fulfillment_type: cart.fulfillmentType,
          customer_note: cart.customerNote,
          delivery_address: cart.fulfillmentType === 'DELIVERY' ? cart.deliveryAddress : undefined,
          payment_method: payOnline ? 'ONLINE' : 'PAY_ON_DELIVERY',
          items: cart.items.map((i) => ({ medicine_id: i.medicine.id, quantity: i.quantity }))
        })
      });
      const data = await res.json();
      if (!res.ok || !data.data) throw new Error(data.error?.message || 'Failed to submit order');

      const createdOrder = data.data;

      if (hasPrescription) {
        const formData = new FormData();
        formData.append('order_id', createdOrder.id);
        formData.append('file', prescriptionFile);
        const uploadRes = await fetch('/v1/prescriptions', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${currentToken}` },
          body: formData,
        });
        const uploadData = await uploadRes.json();
        if (!uploadRes.ok || !uploadData.data) {
          throw new Error(uploadData.error?.message || 'Order created, but prescription upload failed. Contact support.');
        }
      }

      showToast(`Order #${createdOrder.id.substring(0, 8)} placed successfully!`, 'success');
      setCart({ pharmacyId: null, pharmacyName: null, fulfillmentType: 'PICKUP', items: [], customerNote: '', deliveryAddress: location.name });
      setPrescriptionFile(null);
      setIsCartOpen(false);
      await fetchMyOrders();
      setIsMyOrdersOpen(true);

      if (payOnline) {
        // Trigger Paystack inline payment directly for the newly created order
        setTimeout(() => {
          handlePayWithPaystack(createdOrder);
        }, 400);
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Fetch Customer Orders
  const fetchMyOrders = async () => {
    if (!currentToken) return;
    setOrdersLoading(true);
    setOrdersError('');
    try {
      const res = await fetch('/v1/orders', {
        headers: { 'Authorization': `Bearer ${currentToken}` }
      });
      const data = await res.json();
      if (!res.ok || !data.data) throw new Error(data.error?.message || 'Could not load your orders.');
      setMyOrders(data.data);

      const notificationsRes = await fetch('/v1/notifications', {
        headers: { 'Authorization': `Bearer ${currentToken}` },
      });
      const notificationsData = await notificationsRes.json();
      if (notificationsRes.ok && notificationsData.data) {
        setMyNotifications(notificationsData.data);
      }
    } catch (err) {
      setOrdersError(err.message);
    } finally {
      setOrdersLoading(false);
    }
  };

  // Pharmacy Actions: Accept Order
  const handleAcceptOrder = async (orderId) => {
    try {
      const res = await fetch(`/v1/pharmacy/orders/${orderId}/accept`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${currentToken}` }
      });
      const data = await res.json();
      if (!res.ok || !data.data) throw new Error(data.error?.message || 'Accept order failed');

      showToast(`Order accepted & stock reserved atomically!`, 'success');
      loadPharmacyData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Option B: Reconcile Cash Payment at Dispensary Counter
  const handleReconcileCounterPayment = async (orderId) => {
    try {
      const res = await fetch(`/v1/payments/orders/${orderId}/reconcile-counter`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${currentToken}`,
          'Content-Type': 'application/json',
        },
      });
      const data = await res.json();
      if (!res.ok || !data.data) {
        throw new Error(data.error?.message || 'Failed to reconcile counter payment');
      }
      showToast('Counter cash payment reconciled and marked paid!', 'success');
      loadPharmacyData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Pharmacy Actions: Reject Order via In-App Modal
  const openRejectModal = (order) => {
    setRejectModalOrder(order);
    setRejectReason('Out of physical stock');
    setRejectCustomNote('');
  };

  const handleRejectOrder = (orderId) => {
    const targetOrder = pharmacyData?.orders?.find((o) => o.id === orderId) || { id: orderId };
    openRejectModal(targetOrder);
  };

  const handleProposeTransfer = async (orderId) => {
    try {
      const res = await fetch(`/v1/pharmacy/sister-branches?order_id=${orderId}`, {
        headers: {
          'Authorization': `Bearer ${currentToken}`,
          ...(pharmacyData?.id ? { 'X-Pharmacy-Id': pharmacyData.id } : {}),
        },
      });
      const data = await res.json();
      if (!res.ok || !Array.isArray(data.data)) {
        throw new Error(data.error?.message || 'Could not load sister branches.');
      }
      const eligible = data.data.filter((b) => b.has_all_items);
      if (eligible.length === 0) {
        showToast('No sister branch in your organization currently has stock for all items in this order.', 'info');
        return;
      }
      const target = eligible[0];
      const propRes = await fetch(`/v1/pharmacy/orders/${orderId}/propose-transfer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentToken}`,
          ...(pharmacyData?.id ? { 'X-Pharmacy-Id': pharmacyData.id } : {}),
        },
        body: JSON.stringify({ target_pharmacy_id: target.id }),
      });
      const propData = await propRes.json();
      if (!propRes.ok || !propData.data) {
        throw new Error(propData.error?.message || 'Could not propose transfer.');
      }
      showToast(`Transfer proposed to ${target.display_name}. Waiting for customer consent.`, 'success');
      loadPharmacyData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const submitRejectOrder = async () => {
    if (!rejectModalOrder) return;
    const finalReason = rejectReason === 'Other'
      ? (rejectCustomNote.trim() || 'Pharmacy unable to fulfill order')
      : (rejectCustomNote.trim() ? `${rejectReason} (${rejectCustomNote.trim()})` : rejectReason);

    setIsSubmittingReject(true);
    try {
      const res = await fetch(`/v1/pharmacy/orders/${rejectModalOrder.id}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${currentToken}` },
        body: JSON.stringify({ rejection_reason: finalReason })
      });
      const data = await res.json();
      if (!res.ok || !data.data) throw new Error(data.error?.message || 'Reject order failed');

      showToast(`Order #${rejectModalOrder.order_number || rejectModalOrder.id.substring(0, 8)} rejected & stock reservation released.`, 'info');
      setRejectModalOrder(null);
      loadPharmacyData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setIsSubmittingReject(false);
    }
  };

  // Pharmacy Actions: Update Fulfillment Status (Counter Pickup Dispensing / Delivery)
  const handleUpdateOrderStatus = async (orderId, targetStatus) => {
    try {
      const res = await fetch(`/v1/pharmacy/orders/${orderId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${currentToken}` },
        body: JSON.stringify({ status: targetStatus })
      });
      const data = await res.json();
      if (!res.ok || !data.data) throw new Error(data.error?.message || 'Failed to update order status');

      if (targetStatus === 'COMPLETED') {
        showToast(`Order #${orderId.substring(0, 8)} confirmed dispensed & physical stock deducted!`, 'success');
      } else if (targetStatus === 'READY') {
        showToast(`Order #${orderId.substring(0, 8)} marked ready for counter pickup!`, 'success');
      } else if (targetStatus === 'OUT_FOR_DELIVERY') {
        showToast(`Order #${orderId.substring(0, 8)} dispatched for delivery!`, 'info');
      } else {
        showToast(`Order status updated to ${targetStatus}`, 'info');
      }
      loadPharmacyData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Physical Stock Confirmation Submission
  const handleConfirmPhysicalStock = async (e) => {
    e.preventDefault();
    if (!selectedStockMedId) {
      showToast('Please select a medicine', 'error');
      return;
    }
    try {
      const res = await fetch('/v1/inventory/confirm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentToken}`,
          ...(pharmacyData?.id ? { 'X-Pharmacy-Id': pharmacyData.id } : {})
        },
        body: JSON.stringify({
          pharmacy_id: pharmacyData?.id,
          medicine_id: selectedStockMedId,
          physical_quantity: Number(physicalQty),
          unit_price_minor: Math.round(Number(physicalUnitPrice) * 100),
          note: 'Physical count verified on shelf'
        })
      });
      const data = await res.json();
      if (!res.ok || !data.data) throw new Error(data.error?.message || 'Update stock failed');

      showToast(`Stock updated to ${physicalQty} units (State: VERIFIED)`, 'success');
      setIsPhysicalStockModalOpen(false);
      loadPharmacyData();
      performSearch(searchQuery);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // File Upload Handler for CSV
  const handleCsvFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);
    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result;
      if (typeof text === 'string') {
        setCsvContent(text);
        showToast(`Loaded ${file.name} (${Math.round(file.size / 1024)} KB)`, 'success');
      }
    };
    reader.readAsText(file);
  };

  const csvPreview = useMemo(() => parseCsvPreview(csvContent), [csvContent]);

  useEffect(() => {
    if (csvPreview.headers.length > 0) {
      setCsvMapping(autoDetectCsvMapping(csvPreview.headers));
    } else {
      setCsvMapping({ medicine_name: '', quantity: '', unit_price: '', external_product_id: '' });
    }
  }, [csvPreview.headers.join('|')]);

  // CSV Import Submission
  const handleCsvImport = async (e) => {
    e.preventDefault();
    if (!csvContent || csvContent.trim() === '') {
      showToast('Please upload or paste CSV content first', 'error');
      return;
    }
    if (!csvMapping.medicine_name || !csvMapping.quantity || !csvMapping.unit_price) {
      showToast('Please map Medicine Name, Quantity, and Unit Price columns first', 'error');
      return;
    }
    const normalizedCsv = remapCsvToCanonical(csvContent, csvMapping);
    try {
      const res = await fetch('/v1/inventory/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentToken}`,
          ...(pharmacyData?.id ? { 'X-Pharmacy-Id': pharmacyData.id } : {})
        },
        body: JSON.stringify({
          csv_content: normalizedCsv,
          pharmacy_id: pharmacyData?.id
        })
      });
      const data = await res.json();
      if (!res.ok || !data.data) throw new Error(data.error?.message || 'CSV Import failed');

      showToast(`CSV Import Completed: ${data.data.records_accepted} accepted, ${data.data.records_rejected} rejected`, 'success');
      setIsCsvImportModalOpen(false);
      setCsvContent('');
      setUploadedFileName('');
      loadPharmacyData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // POS & PMS Integration Handlers
  const handleCreateConnection = async (e) => {
    if (e) e.preventDefault();
    if (!currentToken) return;
    try {
      const res = await fetch('/v1/integrations/connections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${currentToken}` },
        body: JSON.stringify({
          provider_name: selectedProvider,
          provider_type: 'POS_API',
          webhook_secret: webhookSecretInput.trim() || undefined,
        })
      });
      const data = await res.json();
      if (!res.ok || !data.data) throw new Error(data.error?.message || 'Failed to save connection');
      showToast(`Connected ${selectedProvider.toUpperCase()} webhook!`, 'success');
      setWebhookSecretInput('');
      await loadIntegrationsData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleTriggerConnectionSync = async (connectionId) => {
    if (!currentToken) return;
    setIsSyncingPos(true);
    try {
      const res = await fetch(`/v1/integrations/connections/${connectionId}/sync`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${currentToken}` },
      });
      const data = await res.json();
      if (!res.ok || !data.data) throw new Error(data.error?.message || 'Sync failed');
      showToast(`Synced ${data.data.records_accepted} inventory records!`, 'success');
      await Promise.all([loadPharmacyData(), loadIntegrationsData()]);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setIsSyncingPos(false);
    }
  };

  const handleDeleteConnection = async (connectionId) => {
    if (!currentToken) return;
    try {
      const res = await fetch(`/v1/integrations/connections/${connectionId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${currentToken}` },
      });
      const data = await res.json();
      if (!res.ok || !data.data) throw new Error(data.error?.message || 'Failed to disconnect');
      showToast('Integration disconnected.', 'info');
      await loadIntegrationsData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Cart total calculations
  const cartSubtotal = useMemo(() => {
    return cart.items.reduce((sum, item) => sum + (item.price.unit_price_minor / 100) * item.quantity, 0);
  }, [cart.items]);

  const prescriptionItems = cart.items.filter((item) => item.medicine.prescription_required);
  const cartFulfillmentOptions = cart.items[0]?.fulfillment_options || {};
  const deliveryFee = cart.fulfillmentType === 'DELIVERY'
    ? Number(cartFulfillmentOptions.delivery_base_fee_minor || 0) / 100
    : 0;
  const cartTotal = cartSubtotal + deliveryFee;

  // Filtered city list in modal
  const filteredGhanaCities = useMemo(() => {
    if (!customCitySearch.trim()) return GHANA_CITIES;
    return GHANA_CITIES.filter((c) => c.name.toLowerCase().includes(customCitySearch.toLowerCase().trim()));
  }, [customCitySearch]);

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      
      <BrandPulseCurtain />
      {/* HEADER & NAVBAR */}
      {activePortal === 'customer' ? (
      <header className="navbar">
        <div className="navbar-container">
          <button
            type="button"
            className="brand-wrapper clickable"
            onClick={() => navigateTo('home')}
            aria-label="GH PharmaLink Home"
          >
            <div className="brand-logo-badge">
              <img src="/logo.png" alt="GH PharmaLink Logo" className="brand-logo-img" />
            </div>
            <span><span className="brand-prefix">GH </span>PharmaLink</span>
          </button>

          <nav className="nav-links">
            <button className={activePage === 'home' && activePortal === 'customer' ? 'active' : ''} onClick={() => navigateTo('home')}>Home</button>
            <button className={activePage === 'medicines' && activePortal === 'customer' ? 'active' : ''} onClick={() => { handleClearPharmacyFilter(); navigateTo('medicines'); }}>Medicines</button>
            <button className={activePage === 'prescriptions' && activePortal === 'customer' ? 'active' : ''} onClick={() => navigateTo('prescriptions')}>Prescriptions</button>
            <button className={activePage === 'pharmacies' && activePortal === 'customer' ? 'active' : ''} onClick={() => navigateTo('pharmacies')}>Pharmacies</button>
            <button className={activePage === 'howItWorks' && activePortal === 'customer' ? 'active' : ''} onClick={() => navigateTo('howItWorks')}>How it works</button>
          </nav>

          <div className="nav-actions">
            {/* Pharmacy / Platform Portal Switcher Pill */}
            {isPharmacyUser && (
              <button
                className="btn btn-sm btn-primary portal-switcher-btn"
                onClick={() => {
                  const targetPortal = currentUser?.role === 'PLATFORM_OPS' ? 'platform' : 'pharmacy';
                  const targetPage = targetPortal === 'platform' ? 'network' : 'overview';
                  setActivePortal(targetPortal);
                  setActiveAdminPage(targetPage);
                  window.history.pushState({}, '', `/${targetPortal}/${targetPage}`);
                  if (targetPortal === 'pharmacy' && currentToken) loadPharmacyData(currentToken);
                  if (targetPortal === 'platform' && currentToken) loadPlatformData(currentToken);
                }}
                title={currentUser?.role === 'PLATFORM_OPS' ? 'Go to Platform Operations Portal' : 'Go to Pharmacy Operations Dashboard'}
              >
                <span className="portal-icon" aria-hidden="true">
                  <Icon name={currentUser?.role === 'PLATFORM_OPS' ? 'shield' : 'hospital'} size={15} />
                </span>
                <span className="portal-label-full">{currentUser?.role === 'PLATFORM_OPS' ? 'Platform Operations' : 'Pharmacy Operations'}</span>
                <span className="portal-label-short" aria-hidden="true">Ops</span>
              </button>
            )}

            {/* Theme Switcher */}
            <button
              className="theme-toggle"
              type="button"
              onClick={() => setIsDarkMode((enabled) => !enabled)}
              aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              <Icon name={isDarkMode ? 'sun' : 'moon'} size={16} />
            </button>

            {/* Location Selector Pill */}
            <button
              type="button"
              className="location-pill clickable"
              onClick={() => setIsLocationModalOpen(true)}
              aria-label={`Current location: ${location.name.split(',')[0]}. Click to change location`}
              title="Click to change location or detect GPS anywhere in Ghana"
            >
              <Icon name="pin" size={13} />
              <span className="location-name">{location.name.split(',')[0]}</span>
              <span className="location-edit-icon" aria-hidden="true" style={{ opacity: 0.8, display: 'inline-flex' }}>
                <Icon name="pencil" size={11} />
              </span>
            </button>

            {/* Auth Actions */}
            {currentUser ? (
              <>
                <button
                  className="btn btn-secondary btn-sm nav-orders-btn"
                  onClick={() => { setIsMyOrdersOpen(true); fetchMyOrders(); }}
                  title="View your orders & counter pickup status"
                  aria-label="View your orders & counter pickup status"
                >
                  <Icon name="orders" size={14} />
                  <span className="nav-btn-label">Orders</span>
                </button>
                <button
                  className="btn btn-secondary btn-sm notification-trigger"
                  onClick={() => { setIsNotificationsOpen(true); fetchNotifications(); }}
                  aria-label={`Open notifications${myNotifications.some((notification) => !notification.read_at) ? `, ${myNotifications.filter((notification) => !notification.read_at).length} unread` : ''}`}
                >
                  <Icon name="bell" size={16} />
                  {myNotifications.some((notification) => !notification.read_at) && (
                    <span className="notification-badge">
                      {myNotifications.filter((notification) => !notification.read_at).length > 99
                        ? '99+'
                        : myNotifications.filter((notification) => !notification.read_at).length}
                    </span>
                  )}
                </button>
                <button
                  className="btn btn-secondary btn-sm nav-profile-btn"
                  onClick={() => setIsProfileOpen(true)}
                  title={`Signed in as ${currentUser.first_name} ${currentUser.last_name || ''}`}
                  aria-label={`User profile: ${currentUser.first_name}`}
                >
                  <Icon name="user" size={14} />
                  <span className="nav-btn-label">{currentUser.first_name}</span>
                </button>
              </>
            ) : (
              <div className="nav-auth-group" style={{ display: 'flex', gap: '0.35rem' }}>
                <button className="btn btn-secondary btn-sm nav-signin-btn" onClick={() => { setLoginIdentifier(''); setLoginPassword(''); setIsLoginOpen(true); }}>
                  Sign in
                </button>
                <button className="btn btn-accent btn-sm nav-register-btn" onClick={() => { setRegisterRole('CUSTOMER'); setIsRegisterOpen(true); }}>
                  <span className="nav-register-full">Create account</span>
                  <span className="nav-register-short">Join</span>
                </button>
              </div>
            )}

            {/* Cart Button */}
            <button
              type="button"
              className="btn btn-secondary btn-sm nav-cart-btn"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Shopping cart, ${cart.items.reduce((sum, i) => sum + i.quantity, 0)} items`}
              title="View your shopping cart"
            >
              <Icon name="shoppingBag" size={15} /> <span className="badge badge-verified nav-cart-badge">{cart.items.reduce((sum, i) => sum + i.quantity, 0)}</span>
            </button>
          </div>
        </div>
      </header>
      ) : (
      <header className="admin-topbar">
        <div className="admin-topbar-brand">
          <div className="brand-logo-badge">
            <img src="/logo.png" alt="GH PharmaLink Logo" className="brand-logo-img" />
          </div>
          <div>
            <strong>GH PharmaLink</strong>
            <span>{activePortal === 'platform' ? 'Platform Operations' : 'Pharmacy Operations'}</span>
          </div>
        </div>
        <div className="admin-topbar-actions">
          <span className="admin-user-label" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <Icon name="user" size={14} /> {currentUser?.first_name} {currentUser?.last_name || ''}
          </span>
          <button
            className="theme-toggle"
            type="button"
            onClick={() => setIsDarkMode((enabled) => !enabled)}
            aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            <Icon name={isDarkMode ? 'sun' : 'moon'} size={16} />
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => setIsProfileOpen(true)}>
            Account
          </button>
        </div>
      </header>
      )}

      {/* MAIN CONTENT CONTAINER */}
      <main id="main-content" tabIndex={-1} style={{ flex: 1, outline: 'none' }}>
        {activePortal === 'customer' ? (
          activePage === 'home' ? (
            <div>
              {/* HERO BENTO GRID */}
              <section className="container-page" style={{ paddingTop: '1.5rem' }}>
                <div className="hero-bento">
                  
                  {/* Main Hero Card with Animated Text Reveal */}
                  <div className="hero-main-card hero-twist-card">
                    <div>
                      <span className="hero-pill">
                        <span className="hero-dot"></span> Licensed Pharmacies Across Ghana
                      </span>
                      
                      <h1 className="hero-heading">Find medicine at a pharmacy near you.</h1>
                      
                      <p className="hero-description">
                        Search medicine availability at participating pharmacies and review pickup or delivery options near you.
                      </p>

                      {/* Search Bar */}
                      <form className="hero-search-form" onSubmit={(e) => { e.preventDefault(); navigateTo('medicines'); performSearch(searchQuery); }}>
                        <div className="hero-search-field">
                          <Icon name="search" size={20} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                          <input
                            className="hero-search-input"
                            placeholder="Search Paracetamol, Amoxicillin, Vitamin C, Coartem..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                          />
                        </div>
                        <button type="submit" className="btn btn-accent hero-search-btn">
                          {isSearching ? 'Searching...' : 'Search'}
                        </button>
                      </form>

                      {/* Quick Query Filter Chips */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.25rem', flexWrap: 'wrap', gap: '0.65rem' }}>
                        <div className="hero-query-chips">
                          {['Paracetamol', 'Amoxicillin', 'Coartem', 'Vitamin C', 'ORS', 'Cetirizine'].map((term) => (
                            <button
                              key={term}
                              className="query-chip"
                              onClick={() => {
                                setSearchQuery(term);
                                navigateTo('medicines');
                                performSearch(term);
                              }}
                            >
                              {term}
                            </button>
                          ))}
                        </div>

                        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={requestGeoLocation}
                            style={{ fontSize: '0.78rem' }}
                          >
                            Detect nearby pharmacies
                          </button>
                          <button
                            className="btn btn-outline btn-sm"
                            onClick={() => setIsLocationModalOpen(true)}
                            style={{ fontSize: '0.78rem' }}
                          >
                            <Icon name="pin" size={15} /> Change city
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Side Card 1: Verified Unsplash Photo Card with Twist */}
                  <div
                    className="hero-side-image hero-twist-image-card"
                    style={{ backgroundImage: `url('https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=800&q=80')` }}
                  >
                    <div className="hero-twist-image-overlay">
                      <div className="tag">Ghana-first Healthcare</div>
                      <div className="title">Check availability before you travel</div>
                      <div className="subtitle">Confirm stock and fulfillment details with the pharmacy before placing your order.</div>
                    </div>
                  </div>

                  {/* Side Card 2: Upload Prescription */}
                  <div className="hero-rx-card">
                    <div className="rx-icon-badge"><Icon name="shield" size={25} /></div>
                    <div>
                      <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginTop: '0.75rem' }}>Upload doctor's prescription</h3>
                      <p style={{ fontSize: '0.85rem', opacity: 0.9, marginTop: '0.25rem', lineHeight: 1.5 }}>Snap a photo, get verified by a pharmacist, receive express delivery.</p>
                    </div>
                    <button className="btn btn-accent btn-sm" style={{ marginTop: '1rem', width: 'fit-content' }} onClick={() => setIsRxModalOpen(true)}>
                      Upload Rx now →
                    </button>
                  </div>

                </div>

              </section>

              {/* SHOP BY CATEGORY SECTION */}
              <section className="container-page" style={{ marginTop: '3rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <div>
                    <h2 className="section-title">Shop by Category</h2>
                    <p className="section-sub">Browse essential treatments and wellness categories in Ghana.</p>
                  </div>
                  <button className="btn btn-outline btn-sm" onClick={() => { setSearchQuery(''); navigateTo('medicines'); performSearch(''); }}>Browse all medicines →</button>
                </div>

                <div className="categories-grid">
                  {[
                    { icon: 'bandage', name: 'Pain relief', q: 'Paracetamol' },
                    { icon: 'pill', name: 'Antibiotics', q: 'Amoxicillin' },
                    { icon: 'cross', name: 'Antimalarials', q: 'Coartem' },
                    { icon: 'sun', name: 'Vitamins', q: 'Vitamin C' },
                    { icon: 'baby', name: 'Baby care', q: 'Calpol' },
                    { icon: 'heart', name: "Women's health", q: 'Iron' },
                    { icon: 'medical', name: 'Allergy care', q: 'Cetirizine' },
                    { icon: 'cross', name: 'First aid', q: 'Bandage' },
                  ].map((cat, idx) => (
                    <div
                      key={idx}
                      className="category-card clickable"
                      onClick={() => {
                        setSearchQuery(cat.q);
                        navigateTo('medicines');
                        performSearch(cat.q);
                      }}
                    >
                      <Icon name={cat.icon} className="category-icon" size={24} />
                      <span className="category-name">{cat.name}</span>
                    </div>
                  ))}
                </div>
              </section>



              {/* AVAILABLE MEDICINES MATCHED NEAR YOU */}
              <section className="container-page" style={{ marginTop: '3.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <div>
                    <h2 className="section-title">Verified Medicines Near You</h2>
                    <p className="section-sub">Live stock signals matched to partner pharmacies closest to {location.name}.</p>
                  </div>
                  <button className="btn btn-outline btn-sm" onClick={() => performSearch(searchQuery)}>
                    <Icon name="refresh" size={13} style={{ marginRight: '4px' }} /> Refresh Stock
                  </button>
                </div>

                <div className="products-grid">
                  {searchResults.map((item, idx) => {
                    const isVerified = item.availability_state === 'VERIFIED';
                    const isLikely = item.availability_state === 'LIKELY';
                    const badgeClass = isVerified ? 'badge-verified' : isLikely ? 'badge-likely' : 'badge-uncertain';
                    const requiresRx = item.medicine.prescription_required;
                    const inCartQty = cart.items.find((i) =>
                      i.medicine.id === item.medicine.id
                      && i.pharmacy_id === item.pharmacy.id
                    )?.quantity || 0;

                    return (
                      <div key={idx} className="product-card">
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.65rem' }}>
                            <span className={`badge ${badgeClass}`}>
                              {isVerified ? (
                                <><Icon name="check" size={12} style={{ marginRight: '3px' }} /> Verified</>
                              ) : (
                                <><Icon name="zap" size={12} style={{ marginRight: '3px' }} /> Likely</>
                              )}
                            </span>
                            <span className={`badge ${requiresRx ? 'badge-rx' : 'badge-otc'}`}>
                              {requiresRx ? 'Rx Required' : 'OTC'}
                            </span>
                          </div>

                          <h3 className="product-card-title">{item.medicine.brand_name || item.medicine.generic_name}</h3>
                          <p className="product-card-generic">{item.medicine.generic_name} • {item.medicine.formulation}</p>

                          <div className="pharmacy-match-pill">
                            <div className="name" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <Icon name="hospital" size={14} />
                              <span>{item.pharmacy.display_name}</span>
                            </div>
                            <div className="meta" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <Icon name="pin" size={12} />
                              <span>{item.pharmacy.address_line} ({item.distance_km} km away)</span>
                            </div>
                            <div className="meta" style={{ color: 'var(--primary)', fontWeight: 700, marginTop: '3px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <Icon name="clock" size={12} />
                              <span>{item.freshness} • {item.customer_status || (isVerified ? 'Confirmed in stock' : 'Likely in stock')}</span>
                            </div>
                          </div>
                        </div>

                        <div className="product-card-footer">
                          <div className="price-tag">{item.price.formatted}</div>
                          <div className="product-card-actions" style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => setSelectedMedicineDetail({
                                medicine: item.medicine,
                                pharmacies: [item],
                                lowestPrice: Number(item.price.unit_price_minor || 0)
                              })}
                              title="Calculate dosage & view substitutes"
                            >
                              <Icon name="calculator" size={13} style={{ marginRight: '4px' }} /> Dosage
                            </button>
                            <button
                              type="button"
                              className={`btn ${inCartQty > 0 ? 'btn-secondary' : 'btn-primary'} btn-sm`}
                              onClick={() => addToCart(item)}
                            >
                              {inCartQty > 0 ? `In Cart (${inCartQty}) +` : <><Icon name="plus" size={13} style={{ marginRight: '3px' }} /> Add</>}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* HOW IT WORKS */}
              <section className="container-page" style={{ marginTop: '4rem' }}>
                <h2 className="section-title">How PharmaLink Works</h2>
                <p className="section-sub">From online search to pharmacy pickup or home delivery in three simple steps.</p>

                <div className="steps-grid">
                  <div className="step-card">
                    <div className="step-icon-wrapper">
                      <div className="step-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Icon name="search" size={24} />
                      </div>
                      <div className="step-badge">Step 1</div>
                    </div>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginTop: '1.25rem' }}>Search or upload Rx</h3>
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '0.5rem', lineHeight: 1.6 }}>
                      Find medicines by brand, generic name, or symptom. You can also upload a prescription during checkout.
                    </p>
                  </div>

                  <div className="step-card">
                    <div className="step-icon-wrapper">
                      <div className="step-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Icon name="pin" size={24} />
                      </div>
                      <div className="step-badge">Step 2</div>
                    </div>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginTop: '1.25rem' }}>GPS proximity match</h3>
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '0.5rem', lineHeight: 1.6 }}>
                      We match your order to the closest licensed partner with verified stock, guaranteeing authentic medicine.
                    </p>
                  </div>

                  <div className="step-card">
                    <div className="step-icon-wrapper">
                      <div className="step-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Icon name="truck" size={24} />
                      </div>
                      <div className="step-badge">Step 3</div>
                    </div>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginTop: '1.25rem' }}>Pickup or delivery</h3>
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: '0.5rem', lineHeight: 1.6 }}>
                      Pick up at the counter with no wait time or receive temperature-controlled same-day doorstep delivery.
                    </p>
                  </div>
                </div>
              </section>

              {/* TRUST & ACCREDITATION BANNER */}
              <section className="container-page" style={{ marginTop: '3.5rem' }}>
                <div className="trust-banner">
                  <div className="trust-item">
                    <div className="trust-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name="shieldCheck" size={26} />
                    </div>
                    <div>
                      <h4 style={{ fontWeight: 800, fontSize: '1rem' }}>Pharmacy Council Licensed</h4>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>Every partner pharmacy is regulated and inspected.</p>
                    </div>
                  </div>

                  <div className="trust-item">
                    <div className="trust-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name="truck" size={26} />
                    </div>
                    <div>
                      <h4 style={{ fontWeight: 800, fontSize: '1rem' }}>Cold-chain Ready</h4>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>Temperature-sensitive insulins and vaccines handled safely.</p>
                    </div>
                  </div>

                  <div className="trust-item">
                    <div className="trust-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name="clock" size={26} />
                    </div>
                    <div>
                      <h4 style={{ fontWeight: 800, fontSize: '1rem' }}>Same-Day Delivery</h4>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>Across Accra, Kumasi, Takoradi, Tema, and beyond.</p>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          ) : activePage === 'medicines' ? (
            <MedicineCatalogPage
              searchResults={searchResults}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              onSearch={(q) => performSearch(q, selectedPharmacyFilter)}
              onAddToCart={addToCart}
              onViewDetails={(entry) => setSelectedMedicineDetail(entry)}
              location={location}
              isSearching={isSearching}
              cartItems={cart.items}
              selectedPharmacyFilter={selectedPharmacyFilter}
              onClearPharmacyFilter={handleClearPharmacyFilter}
              onUploadRx={(pharmacy) => {
                navigateTo('prescriptions');
              }}
            />
          ) : activePage === 'pharmacies' ? (
            <PharmaciesPage
              pharmacies={verifiedPharmacies}
              isLoading={verifiedPharmaciesLoading}
              location={location}
              onBrowseMedicines={() => {
                handleClearPharmacyFilter();
                navigateTo('medicines');
              }}
              onBrowsePharmacyStock={handleBrowsePharmacyStock}
              onRefresh={loadVerifiedPharmacies}
            />
          ) : activePage === 'terms' || activePage === 'privacy' ? (
            <LegalPage type={activePage} onBack={() => navigateTo('home')} />
          ) : activePage === 'howItWorks' ? (
            <HowItWorksPage onBrowseMedicines={() => navigateTo('medicines')} />
          ) : (
            <PrescriptionsPage
              currentUser={currentUser}
              currentToken={currentToken}
              searchResults={searchResults}
              verifiedPharmacies={verifiedPharmacies}
              location={location}
              onBrowseMedicines={() => navigateTo('medicines')}
              onSignIn={() => setIsLoginOpen(true)}
              showToast={showToast}
              onOrderCreated={() => {
                fetchMyOrders();
                setIsMyOrdersOpen(true);
              }}
            />
          )
        ) : (
          <div className="admin-shell">
            <aside className="admin-sidebar">
              <div className="admin-sidebar-heading">
                <span>{activePortal === 'platform' ? 'Platform workspace' : pharmacyData?.display_name || 'Pharmacy workspace'}</span>
              </div>
              {activePortal === 'platform' ? (
                <>
                  <button className={activeAdminPage === 'network' ? 'active' : ''} onClick={() => navigateAdminPage('platform', 'network')}>
                    <Icon name="store" size={15} style={{ marginRight: '6px' }} /> Pharmacy network
                  </button>
                  <button className={activeAdminPage === 'verification' ? 'active' : ''} onClick={() => navigateAdminPage('platform', 'verification')}>
                    <Icon name="shieldCheck" size={15} style={{ marginRight: '6px' }} /> Verification queue
                  </button>
                  <button className={activeAdminPage === 'analytics' ? 'active' : ''} onClick={() => navigateAdminPage('platform', 'analytics')}>
                    <Icon name="barChart" size={15} style={{ marginRight: '6px' }} /> Analytics
                  </button>
                  <button className={activeAdminPage === 'audit' ? 'active' : ''} onClick={() => navigateAdminPage('platform', 'audit')}>
                    <Icon name="clipboard" size={15} style={{ marginRight: '6px' }} /> Audit activity
                  </button>
                </>
              ) : (
                <>
                  <button className={activeAdminPage === 'orders' ? 'active' : ''} onClick={() => navigateAdminPage('pharmacy', 'orders')}>
                    <Icon name="orders" size={15} style={{ marginRight: '6px' }} /> Incoming orders
                  </button>
                  <button className={activeAdminPage === 'inventory' ? 'active' : ''} onClick={() => navigateAdminPage('pharmacy', 'inventory')}>
                    <Icon name="package" size={15} style={{ marginRight: '6px' }} /> Inventory
                  </button>
                  <button className={activeAdminPage === 'prescriptions' ? 'active' : ''} onClick={() => navigateAdminPage('pharmacy', 'prescriptions')}>
                    <Icon name="prescription" size={15} style={{ marginRight: '6px' }} /> Prescriptions
                  </button>
                  <button className={activeAdminPage === 'settings' ? 'active' : ''} onClick={() => navigateAdminPage('pharmacy', 'settings')}>
                    <Icon name="settings" size={15} style={{ marginRight: '6px' }} /> Settings
                  </button>
                  <button onClick={() => setIsPhysicalStockModalOpen(true)}>
                    <Icon name="clipboardCheck" size={15} style={{ marginRight: '6px' }} /> Stock check
                  </button>
                  <button onClick={() => setIsCsvImportModalOpen(true)}>
                    <Icon name="upload" size={15} style={{ marginRight: '6px' }} /> CSV import
                  </button>
                </>
              )}
            </aside>
            <div className="admin-content">
            {activePortal === 'platform' ? (
              <PlatformOperationsDashboard
                pharmacies={platformPharmacies}
                organizations={platformOrganizations}
                auditEvents={platformAuditEvents}
                isLoading={platformLoading}
                activeFilter={platformFilter}
                setActiveFilter={setPlatformFilter}
                onRefresh={() => loadPlatformData()}
                onVerificationChange={updatePlatformPharmacyStatus}
                onCreateOrganization={async (name) => {
                  try {
                    const res = await fetch('/v1/platform/organizations', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${currentToken}` },
                      body: JSON.stringify({ name })
                    });
                    const data = await res.json();
                    if (!res.ok || !data.data) throw new Error(data.error?.message || 'Could not create organization.');
                    showToast(`Organization "${name}" created`, 'success');
                    await loadPlatformData();
                  } catch (err) {
                    showToast(err.message, 'error');
                  }
                }}
                onAssignOrganization={async (pharmacyId, organizationId) => {
                  try {
                    const res = await fetch(`/v1/platform/pharmacies/${pharmacyId}/organization`, {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${currentToken}` },
                      body: JSON.stringify({ organization_id: organizationId })
                    });
                    const data = await res.json();
                    if (!res.ok || !data.data) throw new Error(data.error?.message || 'Could not assign organization.');
                    showToast('Branch organization updated', 'success');
                    await loadPlatformData();
                  } catch (err) {
                    showToast(err.message, 'error');
                  }
                }}
                activePage={activeAdminPage}
              />
            ) : activeAdminPage === 'settings' ? (
              <PharmacySettingsPage
                pharmacyData={pharmacyData}
                currentToken={currentToken}
                onPharmacyUpdated={(updated) => {
                  setPharmacyData(updated);
                  loadPharmacyData();
                }}
                onOpenCsvImport={() => setIsCsvImportModalOpen(true)}
                showToast={showToast}
              />
            ) : (
          /* PHARMACY OPERATIONS & DISPENSARY DASHBOARD */
          <div className="container-page pharmacy-dashboard-content" style={{ paddingTop: '1.5rem' }}>
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-2xl)', padding: '2rem', marginBottom: '1.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.25rem', boxShadow: 'var(--shadow-sm)' }}>
              <div>
                <span className="badge badge-verified" style={{ marginBottom: '0.5rem', display: 'inline-flex', alignItems: 'center' }}>
                  {currentUser?.role === 'PLATFORM_OPS' ? (
                    <><Icon name="shield" size={13} style={{ marginRight: '4px' }} /> Platform Operations Portal</>
                  ) : (
                    <><Icon name="hospital" size={13} style={{ marginRight: '4px' }} /> Licensed Dispensary Dashboard</>
                  )}
                </span>
                <h2 style={{ fontSize: '1.75rem', fontWeight: 900 }}>
                  {pharmacyData?.display_name || 'East Legon Pharmacy Ltd'}
                </h2>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  Dispensary Real-Time Stock & Order Fulfillment • License: {pharmacyData?.license_number || 'FDA-PH-2023-0101'}
                </p>
              </div>

              {currentUser?.role !== 'PLATFORM_OPS' && (
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => setIsPhysicalStockModalOpen(true)}>
                    <Icon name="clipboardCheck" size={13} style={{ marginRight: '4px' }} /> Physical Count Check
                  </button>
                  <button className="btn btn-outline btn-sm" onClick={() => setIsCsvImportModalOpen(true)}>
                    <Icon name="folder" size={13} style={{ marginRight: '4px' }} /> Batch CSV Stock Upload
                  </button>
                  <button className="btn btn-primary btn-sm" onClick={() => { setIsPosModalOpen(true); loadIntegrationsData(); }}>
                    <Icon name="zap" size={13} style={{ marginRight: '4px' }} /> POS & PMS Integrations
                  </button>
                </div>
              )}
            </div>

            <>
                {/* TAB NAVIGATION */}
                <div style={{ display: 'flex', gap: '0.75rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem', marginBottom: '1.75rem', overflowX: 'auto' }}>
                  <button
                    className={`btn btn-sm ${activePharmTab === 'orders' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => { setActivePharmTab('orders'); navigateAdminPage('pharmacy', 'orders'); }}
                  >
                    Incoming Orders ({pharmacyOrders.length})
                  </button>
                  <button
                    className={`btn btn-sm ${activePharmTab === 'inventory' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => { setActivePharmTab('inventory'); navigateAdminPage('pharmacy', 'inventory'); }}
                  >
                    Dispensary Inventory ({pharmacyInventory.length})
                  </button>
                  <button
                    className={`btn btn-sm ${activePharmTab === 'prescriptions' ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => { setActivePharmTab('prescriptions'); navigateAdminPage('pharmacy', 'prescriptions'); }}
                  >
                    Prescriptions Queue ({pendingPrescriptions.length})
                  </button>
                </div>

                {/* ORDERS TAB */}
                {activePharmTab === 'orders' && (
                  <div>
                    {/* ORDER LOOKUP & VIEW MODE TOGGLE */}
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
                      <div style={{ position: 'relative', flex: '1', minWidth: '260px' }}>
                        <input
                          id="pharmacy-order-search"
                          type="text"
                          className="search-input"
                          style={{ width: '100%', padding: '0.65rem 1rem 0.65rem 2.4rem', fontSize: '0.9rem', borderRadius: 'var(--radius-xl)' }}
                          placeholder="Search / enter customer Order #, UUID, or phone... (Press '/' to focus)"
                          value={pharmacyOrderSearch}
                          onChange={(e) => setPharmacyOrderSearch(e.target.value)}
                        />
                        <span style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', opacity: 0.6, display: 'inline-flex' }}>
                          <Icon name="search" size={14} />
                        </span>
                        {pharmacyOrderSearch && (
                          <button
                            onClick={() => setPharmacyOrderSearch('')}
                            style={{ position: 'absolute', right: '0.85rem', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.9rem' }}
                          >
                            &times;
                          </button>
                        )}
                      </div>

                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', background: 'var(--card-alt)', padding: '3px', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
                          <button
                            className={`btn btn-sm ${pharmacyOrderViewMode === 'kanban' ? 'btn-primary' : 'btn-secondary'}`}
                            style={{ borderRadius: 'var(--radius-md)', padding: '0.35rem 0.75rem', fontSize: '0.82rem' }}
                            onClick={() => setPharmacyOrderViewMode('kanban')}
                          >
                            <Icon name="barChart" size={13} style={{ marginRight: '4px' }} /> Live Kanban
                          </button>
                          <button
                            className={`btn btn-sm ${pharmacyOrderViewMode === 'table' ? 'btn-primary' : 'btn-secondary'}`}
                            style={{ borderRadius: 'var(--radius-md)', padding: '0.35rem 0.75rem', fontSize: '0.82rem' }}
                            onClick={() => setPharmacyOrderViewMode('table')}
                          >
                            <Icon name="orders" size={13} style={{ marginRight: '4px' }} /> Table List
                          </button>
                        </div>

                        <div style={{ display: 'flex', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--text-muted)', alignItems: 'center', flexWrap: 'wrap' }}>
                          <span className="badge badge-likely" style={{ fontSize: '0.72rem' }}>
                            Pending: {pharmacyOrders.filter((o) => ['PENDING', 'DRAFT'].includes(o.status)).length}
                          </span>
                          <span className="badge badge-verified" style={{ fontSize: '0.72rem' }}>
                            Active: {pharmacyOrders.filter((o) => ['ACCEPTED', 'PROCESSING', 'READY', 'OUT_FOR_DELIVERY'].includes(o.status)).length}
                          </span>
                          <span className="badge badge-verified" style={{ fontSize: '0.72rem' }}>
                            Fulfilled: {pharmacyOrders.filter((o) => o.status === 'COMPLETED').length}
                          </span>
                        </div>
                      </div>
                    </div>

                    {pharmacyOrderViewMode === 'kanban' ? (
                      <KanbanOrderBoard
                        orders={pharmacyOrders.filter((ord) => {
                          if (!pharmacyOrderSearch.trim()) return true;
                          const q = pharmacyOrderSearch.trim().toLowerCase();
                          return (
                            ord.id?.toLowerCase().includes(q) ||
                            ord.order_number?.toLowerCase().includes(q) ||
                            ord.customer_name?.toLowerCase().includes(q) ||
                            ord.customer_phone?.toLowerCase().includes(q)
                          );
                        })}
                        inventory={pharmacyInventory}
                        onAccept={handleAcceptOrder}
                        onReject={handleRejectOrder}
                        onUpdateStatus={handleUpdateOrderStatus}
                        onReconcilePayment={handleReconcileCounterPayment}
                        onReviewPrescription={(order) => {
                          const rx = pendingPrescriptions.find(p => p.id === order.prescription_id) || { id: order.prescription_id, order_id: order.id, customer_name: order.customer_name };
                          setSelectedPrescriptionForReview(rx);
                        }}
                        onPrintPickSlip={(order) => setActivePickSlipOrder(order)}
                      />
                    ) : (
                      <>
                        <div className="table-responsive-wrapper" style={{ background: 'var(--surface)', borderRadius: 'var(--radius-2xl)', border: '1px solid var(--border)', overflowX: 'auto', boxShadow: 'var(--shadow-xs)' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem', minWidth: '680px' }}>
                          <thead>
                            <tr style={{ background: 'var(--card-alt)', borderBottom: '1px solid var(--border)' }}>
                              <th style={{ padding: '1rem 1.25rem' }}>Order & Customer</th>
                              <th style={{ padding: '1rem 1.25rem' }}>Fulfillment</th>
                              <th style={{ padding: '1rem 1.25rem' }}>Total</th>
                              <th style={{ padding: '1rem 1.25rem' }}>Status</th>
                              <th style={{ padding: '1rem 1.25rem' }}>Counter Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(() => {
                              const filtered = pharmacyOrders.filter((ord) => {
                                if (!pharmacyOrderSearch.trim()) return true;
                                const q = pharmacyOrderSearch.trim().toLowerCase();
                                return (
                                  ord.id?.toLowerCase().includes(q) ||
                                  ord.order_number?.toLowerCase().includes(q) ||
                                  ord.customer_name?.toLowerCase().includes(q) ||
                                  ord.customer_phone?.toLowerCase().includes(q)
                                );
                              });

                              if (filtered.length === 0) {
                                return (
                                  <tr>
                                    <td colSpan={5} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                                      {pharmacyOrderSearch.trim()
                                        ? `No order found matching "${pharmacyOrderSearch}". Check the order number or customer phone.`
                                        : 'No orders received yet. Incoming customer orders will appear here in real time.'}
                                    </td>
                                  </tr>
                                );
                              }

                              return filtered.map((ord) => (
                                <tr key={ord.id} style={{ borderBottom: '1px solid var(--border)' }}>
                                  <td style={{ padding: '1rem 1.25rem' }}>
                                    <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, fontSize: '0.95rem' }}>
                                      {ord.order_number || `#${ord.id.substring(0, 8)}`}
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                                      {ord.customer_name || 'Customer'} {ord.customer_phone ? `· ${ord.customer_phone}` : ''}
                                    </div>
                                  </td>
                                  <td style={{ padding: '1rem 1.25rem' }}>
                                    <div style={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                      {ord.fulfillment_type === 'PICKUP' ? (
                                        <><Icon name="hospital" size={13} /> Counter Pickup</>
                                      ) : (
                                        <><Icon name="truck" size={13} /> Courier Delivery</>
                                      )}
                                    </div>
                                    {ord.delivery_address && (
                                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', maxWidth: '220px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {ord.delivery_address}
                                      </div>
                                    )}
                                  </td>
                                  <td style={{ padding: '1rem 1.25rem', fontWeight: 800, color: 'var(--primary)' }}>
                                    GHS {(Number(ord.total_minor || 0) / 100).toFixed(2)}
                                  </td>
                                  <td style={{ padding: '1rem 1.25rem' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', alignItems: 'flex-start' }}>
                                      <span className={`badge ${['ACCEPTED', 'COMPLETED', 'READY'].includes(ord.status) ? 'badge-verified' : 'badge-likely'}`}>
                                        {ord.status === 'ACCEPTED' ? (
                                          <><Icon name="lock" size={11} style={{ marginRight: '3px' }} /> RESERVED</>
                                        ) : ord.status}
                                      </span>
                                      {ord.payment_status === 'SUCCESS' ? (
                                        <span className="badge badge-verified" style={{ fontSize: '0.72rem', display: 'inline-flex', alignItems: 'center' }}>
                                          <Icon name="creditCard" size={11} style={{ marginRight: '3px' }} /> PAID ONLINE
                                        </span>
                                      ) : ord.payment_status === 'REFUNDED' ? (
                                        <span className="badge" style={{ fontSize: '0.72rem', background: 'var(--info-bg)', color: 'var(--info-text)', border: '1px solid var(--info-border)', display: 'inline-flex', alignItems: 'center' }}>
                                          <Icon name="refresh" size={11} style={{ marginRight: '3px' }} /> REFUNDED
                                        </span>
                                      ) : (
                                        <span className="badge badge-uncertain" style={{ fontSize: '0.72rem', display: 'inline-flex', alignItems: 'center' }}>
                                          <Icon name="banknote" size={11} style={{ marginRight: '3px' }} /> PAY AT COUNTER
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                  <td style={{ padding: '1rem 1.25rem' }}>
                                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '0.4rem' }}>
                                      <button
                                        type="button"
                                        className="btn btn-outline btn-sm"
                                        style={{ fontSize: '0.74rem', padding: '0.2rem 0.5rem', display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                                        onClick={() => setActivePickSlipOrder(ord)}
                                        title="Print Pick Slip / Handover Receipt"
                                      >
                                        <Icon name="printer" size={11} /> Slip
                                      </button>

                                      {ord.payment_status !== 'SUCCESS' && !['CANCELLED', 'REJECTED', 'EXPIRED'].includes(ord.status) && (
                                        <button
                                          type="button"
                                          className="btn btn-sm"
                                          style={{ fontSize: '0.74rem', padding: '0.2rem 0.5rem', background: 'var(--primary-light)', color: 'var(--primary)', border: '1px solid var(--primary-subtle)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                                          onClick={() => handleReconcileCounterPayment(ord.id)}
                                          title="Collect & Reconcile cash at counter"
                                        >
                                          <Icon name="banknote" size={11} /> Collect Cash
                                        </button>
                                      )}

                                      {ord.requires_prescription && (
                                        <button
                                          type="button"
                                          className={`badge ${ord.prescription_status === 'APPROVED' ? 'badge-verified' : 'badge-out'}`}
                                          style={{ border: 'none', cursor: 'pointer', fontSize: '0.68rem', display: 'inline-flex', alignItems: 'center', gap: '3px', padding: '2px 6px' }}
                                          onClick={() => {
                                            const rx = pendingPrescriptions.find(p => p.id === ord.prescription_id) || { id: ord.prescription_id, order_id: ord.id, customer_name: ord.customer_name };
                                            setSelectedPrescriptionForReview(rx);
                                          }}
                                          title="Review Prescription in Workspace"
                                        >
                                          <Icon name={ord.prescription_status === 'APPROVED' ? 'shieldCheck' : 'shieldAlert'} size={11} />
                                          {ord.prescription_status === 'APPROVED' ? 'Rx OK' : 'Rx Gate'}
                                        </button>
                                      )}
                                    </div>

                                    {ord.status === 'PENDING' && (
                                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                                        <button className="btn btn-primary btn-sm" onClick={() => handleAcceptOrder(ord.id)}>
                                          <Icon name="check" size={12} style={{ marginRight: '3px' }} /> Accept & Reserve
                                        </button>
                                        <button className="btn btn-secondary btn-sm" onClick={() => handleRejectOrder(ord.id)}>
                                          <Icon name="x" size={12} style={{ marginRight: '3px' }} /> Reject
                                        </button>
                                        {pharmacyData?.organization_id && !ord.transfer_target_pharmacy_id && (
                                          <button className="btn btn-outline btn-sm" onClick={() => handleProposeTransfer(ord.id)}>
                                            Propose Transfer
                                          </button>
                                        )}
                                      </div>
                                    )}

                                    {ord.status === 'ACCEPTED' && ord.fulfillment_type === 'PICKUP' && (
                                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                                        <button
                                          className="btn btn-primary btn-sm"
                                          onClick={() => handleUpdateOrderStatus(ord.id, 'COMPLETED')}
                                          title="Customer is at counter. Dispense medicines and finalize order (deducts stock)"
                                        >
                                          <Icon name="check" size={12} style={{ marginRight: '3px' }} /> Dispense & Confirm Pickup
                                        </button>
                                        <button
                                          className="btn btn-outline btn-sm"
                                          onClick={() => handleUpdateOrderStatus(ord.id, 'READY')}
                                          title="Package prepared and kept ready on dispensary shelf"
                                        >
                                          <Icon name="package" size={12} style={{ marginRight: '3px' }} /> Mark Ready
                                        </button>
                                      </div>
                                    )}

                                    {ord.status === 'ACCEPTED' && ord.fulfillment_type === 'DELIVERY' && (
                                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                                        <button
                                          className="btn btn-primary btn-sm"
                                          onClick={() => handleUpdateOrderStatus(ord.id, 'OUT_FOR_DELIVERY')}
                                          title="Hand package to courier for delivery"
                                        >
                                          <Icon name="truck" size={12} style={{ marginRight: '3px' }} /> Dispatch Courier
                                        </button>
                                        <button
                                          className="btn btn-outline btn-sm"
                                          onClick={() => handleUpdateOrderStatus(ord.id, 'COMPLETED')}
                                        >
                                          <Icon name="check" size={12} style={{ marginRight: '3px' }} /> Mark Delivered
                                        </button>
                                      </div>
                                    )}

                                    {ord.status === 'READY' && (
                                      <button
                                        className="btn btn-primary btn-sm"
                                        onClick={() => handleUpdateOrderStatus(ord.id, 'COMPLETED')}
                                        title="Customer is at counter to collect ready package"
                                      >
                                        <Icon name="check" size={12} style={{ marginRight: '3px' }} /> Confirm Counter Pickup
                                      </button>
                                    )}

                                    {ord.status === 'OUT_FOR_DELIVERY' && (
                                      <button
                                        className="btn btn-primary btn-sm"
                                        onClick={() => handleUpdateOrderStatus(ord.id, 'COMPLETED')}
                                      >
                                        <Icon name="check" size={12} style={{ marginRight: '3px' }} /> Confirm Delivery Received
                                      </button>
                                    )}

                                    {ord.status === 'COMPLETED' && (
                                      <span style={{ fontSize: '0.82rem', color: 'var(--primary)', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                                        <Icon name="checkCircle" size={13} /> Dispensed & Fulfilled
                                      </span>
                                    )}

                                    {['REJECTED', 'CANCELLED'].includes(ord.status) && (
                                      <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                                        {ord.status}
                                      </span>
                                    )}
                                  </td>
                                </tr>
                              ));
                            })()}
                          </tbody>
                        </table>
                      </div>

                      {/* Mobile Touch Cards for Dispensary Orders */}
                      <div className="dispensary-order-cards">
                        {(() => {
                          const filtered = pharmacyOrders.filter((ord) => {
                            if (!pharmacyOrderSearch.trim()) return true;
                            const q = pharmacyOrderSearch.trim().toLowerCase();
                            return (
                              ord.id?.toLowerCase().includes(q) ||
                              ord.order_number?.toLowerCase().includes(q) ||
                              ord.customer_name?.toLowerCase().includes(q) ||
                              ord.customer_phone?.toLowerCase().includes(q)
                            );
                          });

                          if (filtered.length === 0) {
                            return (
                              <div style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)', background: 'var(--surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border)' }}>
                                {pharmacyOrderSearch.trim()
                                  ? `No order found matching "${pharmacyOrderSearch}". Check the order number or customer phone.`
                                  : 'No orders received yet. Incoming customer orders will appear here in real time.'}
                              </div>
                            );
                          }

                          return filtered.map((ord) => (
                            <div className="dispensary-order-card" key={ord.id}>
                              <div className="dispensary-order-card-header">
                                <div>
                                  <strong style={{ fontFamily: 'var(--font-mono)' }}>{ord.order_number || `#${ord.id.substring(0, 8)}`}</strong>
                                  <small>{ord.customer_name || 'Customer'} {ord.customer_phone ? `· ${ord.customer_phone}` : ''}</small>
                                </div>
                                <span style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1.05rem' }}>
                                  GHS {(Number(ord.total_minor || 0) / 100).toFixed(2)}
                                </span>
                              </div>

                              <div className="dispensary-order-card-badges">
                                <span className="badge badge-secondary" style={{ fontSize: '0.74rem', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                                  {ord.fulfillment_type === 'PICKUP' ? (
                                    <><Icon name="hospital" size={12} /> Pickup</>
                                  ) : (
                                    <><Icon name="truck" size={12} /> Delivery</>
                                  )}
                                </span>
                                <span className={`badge ${['ACCEPTED', 'COMPLETED', 'READY'].includes(ord.status) ? 'badge-verified' : 'badge-likely'}`} style={{ fontSize: '0.74rem' }}>
                                  {ord.status === 'ACCEPTED' ? (
                                    <><Icon name="lock" size={11} style={{ marginRight: '3px' }} /> RESERVED</>
                                  ) : ord.status}
                                </span>
                                {ord.payment_status === 'SUCCESS' ? (
                                  <span className="badge badge-verified" style={{ fontSize: '0.72rem', display: 'inline-flex', alignItems: 'center' }}>
                                    <Icon name="creditCard" size={11} style={{ marginRight: '3px' }} /> PAID ONLINE
                                  </span>
                                ) : ord.payment_status === 'REFUNDED' ? (
                                  <span className="badge" style={{ fontSize: '0.72rem', background: 'var(--info-bg)', color: 'var(--info-text)', border: '1px solid var(--info-border)', display: 'inline-flex', alignItems: 'center' }}>
                                    <Icon name="refresh" size={11} style={{ marginRight: '3px' }} /> REFUNDED
                                  </span>
                                ) : (
                                  <span className="badge badge-uncertain" style={{ fontSize: '0.72rem', display: 'inline-flex', alignItems: 'center' }}>
                                    <Icon name="banknote" size={11} style={{ marginRight: '3px' }} /> PAY AT COUNTER
                                  </span>
                                )}
                              </div>

                              {ord.delivery_address && (
                                <div className="dispensary-order-card-details">
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <Icon name="pin" size={12} />
                                    <span><strong>Delivery:</strong> {ord.delivery_address}</span>
                                  </div>
                                </div>
                              )}

                              <div className="dispensary-order-card-actions">
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  style={{ fontSize: '0.74rem', padding: '0.2rem 0.5rem', display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                                  onClick={() => setActivePickSlipOrder(ord)}
                                  title="Print Pick Slip / Handover Receipt"
                                >
                                  <Icon name="printer" size={11} /> Slip
                                </button>

                                {ord.payment_status !== 'SUCCESS' && !['CANCELLED', 'REJECTED', 'EXPIRED'].includes(ord.status) && (
                                  <button
                                    type="button"
                                    className="btn btn-sm"
                                    style={{ fontSize: '0.74rem', padding: '0.2rem 0.5rem', background: 'var(--primary-light)', color: 'var(--primary)', border: '1px solid var(--primary-subtle)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                                    onClick={() => handleReconcileCounterPayment(ord.id)}
                                    title="Collect & Reconcile cash at counter"
                                  >
                                    <Icon name="banknote" size={11} /> Collect Cash
                                  </button>
                                )}

                                {ord.status === 'PENDING' && (
                                  <>
                                    <button type="button" className="btn btn-primary btn-sm" onClick={() => handleAcceptOrder(ord.id)}>
                                      <Icon name="check" size={12} style={{ marginRight: '3px' }} /> Accept & Reserve
                                    </button>
                                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleRejectOrder(ord.id)}>
                                      <Icon name="x" size={12} style={{ marginRight: '3px' }} /> Reject
                                    </button>
                                    {pharmacyData?.organization_id && !ord.transfer_target_pharmacy_id && (
                                      <button type="button" className="btn btn-outline btn-sm" onClick={() => handleProposeTransfer(ord.id)}>
                                        Propose Transfer
                                      </button>
                                    )}
                                  </>
                                )}

                                {ord.status === 'ACCEPTED' && ord.fulfillment_type === 'PICKUP' && (
                                  <>
                                    <button
                                      type="button"
                                      className="btn btn-primary btn-sm"
                                      onClick={() => handleUpdateOrderStatus(ord.id, 'COMPLETED')}
                                      title="Customer is at counter. Dispense medicines and finalize order (deducts stock)"
                                    >
                                      <Icon name="check" size={12} style={{ marginRight: '3px' }} /> Dispense & Confirm Pickup
                                    </button>
                                    <button
                                      type="button"
                                      className="btn btn-outline btn-sm"
                                      onClick={() => handleUpdateOrderStatus(ord.id, 'READY')}
                                      title="Package prepared and kept ready on dispensary shelf"
                                    >
                                      <Icon name="package" size={12} style={{ marginRight: '3px' }} /> Mark Ready
                                    </button>
                                  </>
                                )}

                                {ord.status === 'ACCEPTED' && ord.fulfillment_type === 'DELIVERY' && (
                                  <>
                                    <button
                                      type="button"
                                      className="btn btn-primary btn-sm"
                                      onClick={() => handleUpdateOrderStatus(ord.id, 'OUT_FOR_DELIVERY')}
                                      title="Hand package to courier for delivery"
                                    >
                                      <Icon name="truck" size={12} style={{ marginRight: '3px' }} /> Dispatch Courier
                                    </button>
                                    <button
                                      type="button"
                                      className="btn btn-outline btn-sm"
                                      onClick={() => handleUpdateOrderStatus(ord.id, 'COMPLETED')}
                                    >
                                      <Icon name="check" size={12} style={{ marginRight: '3px' }} /> Mark Delivered
                                    </button>
                                  </>
                                )}

                                {ord.status === 'READY' && (
                                  <button
                                    type="button"
                                    className="btn btn-primary btn-sm"
                                    onClick={() => handleUpdateOrderStatus(ord.id, 'COMPLETED')}
                                    title="Customer is at counter to collect ready package"
                                  >
                                    <Icon name="check" size={12} style={{ marginRight: '3px' }} /> Confirm Counter Pickup
                                  </button>
                                )}

                                {ord.status === 'OUT_FOR_DELIVERY' && (
                                  <button
                                    type="button"
                                    className="btn btn-primary btn-sm"
                                    onClick={() => handleUpdateOrderStatus(ord.id, 'COMPLETED')}
                                  >
                                    <Icon name="check" size={12} style={{ marginRight: '3px' }} /> Confirm Delivery Received
                                  </button>
                                )}

                                {ord.status === 'COMPLETED' && (
                                  <span style={{ fontSize: '0.82rem', color: 'var(--primary)', fontWeight: 800, padding: '0.4rem 0', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                                    <Icon name="checkCircle" size={13} /> Dispensed & Fulfilled
                                  </span>
                                )}

                                {['REJECTED', 'CANCELLED'].includes(ord.status) && (
                                  <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', padding: '0.4rem 0' }}>
                                    {ord.status}
                                  </span>
                                )}
                              </div>
                            </div>
                          ));
                        })()}
                      </div>
                    </>
                  )}
                  </div>
                )}

                {/* INVENTORY BATCH & EXPIRY MANAGEMENT */}
                {activePharmTab === 'inventory' && (
                  <BatchExpiryTracker
                    inventory={pharmacyInventory}
                    onUpdateStock={(item) => {
                      setSelectedStockMedId(item.medicine_id);
                      setPhysicalQty(item.available_quantity);
                      setPhysicalUnitPrice(item.unit_price_minor / 100);
                      setIsPhysicalStockModalOpen(true);
                    }}
                    onOpenCsvModal={() => setIsCsvImportModalOpen(true)}
                  />
                )}

                {/* PRESCRIPTION REVIEW QUEUE */}
                {activePharmTab === 'prescriptions' && (
                  <div>
                    {pendingPrescriptions.length === 0 ? (
                      <div className="empty-state">
                        <div className="empty-state-icon" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Icon name="prescription" size={38} />
                        </div>
                        <h3>No Pending Prescriptions</h3>
                        <p>When customers attach doctor's prescriptions to their orders, they will appear here for pharmacist review.</p>
                      </div>
                    ) : (
                      pendingPrescriptions.map((prescription) => (
                        <article className="prescription-review-card" key={prescription.id}>
                          <div>
                            <div className="prescription-review-title">
                              Prescription for {prescription.customer_first_name || 'Customer'} {prescription.customer_last_name || ''}
                            </div>
                            <div className="prescription-review-meta">
                              Order #{prescription.order_number || prescription.order_id?.substring(0, 8)} · Status: {prescription.status} · {new Date(prescription.created_at).toLocaleString()}
                            </div>
                            {prescription.review_note && <p className="prescription-review-note">{prescription.review_note}</p>}
                          </div>
                          <div className="prescription-review-actions">
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => setSelectedPrescriptionForReview(prescription)}
                              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                            >
                              <Icon name="microscope" size={13} /> Review Workspace
                            </button>
                            <button
                              className="btn btn-outline btn-sm"
                              onClick={() => viewPrescriptionFile(prescription.id)}
                              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                            >
                              <Icon name="eye" size={13} /> View File
                            </button>
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => reviewPrescription(prescription.id, 'APPROVED')}
                              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                            >
                              <Icon name="check" size={13} /> Quick Approve
                            </button>
                            <button
                              className="btn btn-outline btn-sm"
                              onClick={() => reviewPrescription(prescription.id, 'CLARIFICATION_REQUIRED')}
                              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                            >
                              <Icon name="helpCircle" size={13} /> Clarify
                            </button>
                            <button
                              className="btn btn-outline btn-sm"
                              onClick={() => reviewPrescription(prescription.id, 'REJECTED')}
                              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                            >
                              <Icon name="x" size={13} /> Reject
                            </button>
                          </div>
                        </article>
                      ))
                    )}
                  </div>
                )}
              </>
            </div>
            )}
            </div>
          </div>
        )}
      </main>

      {/* FOOTER */}
      {activePortal === 'customer' && <footer className="footer">
        <div className="footer-grid">
          <div>
            <div className="brand-wrapper" style={{ marginBottom: '0.85rem' }}>
              <div className="brand-logo-badge"><Icon name="pill" size={20} /></div>
              <span><span className="brand-prefix">GH </span>PharmaLink</span>
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6, maxWidth: '320px' }}>
              Search medicine availability at participating pharmacies in Ghana, then choose pickup or delivery where offered.
            </p>
          </div>

          <div className="footer-col">
            <h4>Shop</h4>
            <ul>
              <li><a href={pagePaths.medicines} onClick={(e) => { e.preventDefault(); setSearchQuery(''); navigateTo('medicines'); performSearch(''); }}>All Medicines</a></li>
              <li><a href={pagePaths.medicines} onClick={(e) => { e.preventDefault(); setSearchQuery('Paracetamol'); navigateTo('medicines'); performSearch('Paracetamol'); }}>Pain Relief</a></li>
              <li><a href={pagePaths.prescriptions} onClick={(e) => { e.preventDefault(); navigateTo('prescriptions'); }}>Upload Prescription</a></li>
              <li><a href={pagePaths.medicines} onClick={(e) => { e.preventDefault(); setSearchQuery('Vitamin'); navigateTo('medicines'); performSearch('Vitamin'); }}>Vitamins & Immunity</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Company</h4>
            <ul>
              <li><a href={pagePaths.howItWorks} onClick={(e) => { e.preventDefault(); navigateTo('howItWorks'); }}>How It Works</a></li>
              <li><a href="#" onClick={(e) => { e.preventDefault(); setRegisterRole('PHARMACY_ADMIN'); setIsRegisterOpen(true); }}>Pharmacy Partners</a></li>
              <li><a href={pagePaths.pharmacies} onClick={(e) => { e.preventDefault(); navigateTo('pharmacies'); }}>Verified Network</a></li>
              <li><a href="#">Regulatory Compliance</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Support & Help</h4>
            <ul>
              <li><a href="#">Emergency Help</a></li>
              <li><a href={pagePaths.terms} onClick={(e) => { e.preventDefault(); navigateTo('terms'); }}>Terms of Service</a></li>
              <li><a href={pagePaths.privacy} onClick={(e) => { e.preventDefault(); navigateTo('privacy'); }}>Privacy & Prescription Safety</a></li>
              <li><a href="#">Contact Pharmacist Support</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          © 2026 GH PharmaLink (ghpharmalink.com). Regulated and accredited under Ghana Pharmacy Council guidelines.
        </div>
      </footer>}

      {!isStandaloneMode && !isInstallDismissed && (
        <div className="pwa-install-banner" role="region" aria-label="Install GH PharmaLink App">
          <div className="pwa-install-copy">
            <strong>Install GH PharmaLink</strong>
            <span>Quick access to Ghana pharmacies on your home screen</span>
          </div>
          <div className="pwa-install-actions">
            <button type="button" className="btn btn-primary btn-sm" onClick={handleInstallPwa}>
              Install App
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              style={{ color: '#e2e8f0', borderColor: 'rgba(255,255,255,0.22)' }}
              onClick={() => setIsInstallDismissed(true)}
              aria-label="Dismiss install prompt"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* MEDICINE SEARCH ASSISTANT WIDGET */}
      {activePortal === 'customer' && (
        <SearchAssistantWidget
          onSelectMedicine={(item) => {
            setSelectedMedicineDetail({
              medicine: item.medicine,
              pharmacies: [item],
            });
          }}
          onViewAllResults={(q) => {
            setSearchQuery(q);
            navigateTo('medicines');
            performSearch(q);
          }}
        />
      )}

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      {activePortal === 'customer' && (
        <nav className="mobile-bottom-nav" aria-label="Mobile Navigation">
          <button
            type="button"
            className={`mobile-nav-item ${activePage === 'home' ? 'active' : ''}`}
            onClick={() => navigateTo('home')}
          >
            <Icon name="home" className="mobile-nav-icon" size={24} />
            <span className="mobile-nav-label">Home</span>
          </button>
          <button
            type="button"
            className={`mobile-nav-item ${activePage === 'medicines' ? 'active' : ''}`}
            onClick={() => { handleClearPharmacyFilter(); setSearchQuery(''); navigateTo('medicines'); performSearch(''); }}
          >
            <Icon name="pill" className="mobile-nav-icon" size={24} />
            <span className="mobile-nav-label">Medicines</span>
          </button>
          <button
            type="button"
            className={`mobile-nav-item ${activePage === 'prescriptions' ? 'active' : ''}`}
            onClick={() => navigateTo('prescriptions')}
          >
            <Icon name="prescription" className="mobile-nav-icon" size={24} />
            <span className="mobile-nav-label">Rx Upload</span>
          </button>
          <button
            type="button"
            className={`mobile-nav-item ${activePage === 'pharmacies' ? 'active' : ''}`}
            onClick={() => navigateTo('pharmacies')}
          >
            <Icon name="building" className="mobile-nav-icon" size={24} />
            <span className="mobile-nav-label">Pharmacies</span>
          </button>
          <button
            type="button"
            className={`mobile-nav-item ${activePage === 'howItWorks' ? 'active' : ''}`}
            onClick={() => navigateTo('howItWorks')}
          >
            <Icon name="info" className="mobile-nav-icon" size={24} />
            <span className="mobile-nav-label">How it works</span>
          </button>
        </nav>
      )}

      {/* GHANA LOCATION SELECTOR MODAL */}
      {isLocationModalOpen && (
        <div className="modal-overlay" onClick={() => setIsLocationModalOpen(false)}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="location-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="location-modal-title" style={{ fontSize: '1.25rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Icon name="pin" size={18} />
                <span>Select Location in Ghana</span>
              </h3>
              <button className="modal-close" onClick={() => setIsLocationModalOpen(false)} aria-label="Close location selector">&times;</button>
            </div>
            <div className="modal-body">
              <button
                className="btn btn-primary"
                style={{ width: '100%', marginBottom: '1.25rem', padding: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                onClick={requestGeoLocation}
              >
                <Icon name="pin" size={15} />
                <span>Detect Live GPS Location</span>
              </button>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
                <div className="form-group">
                  <label className="form-label">Search Region or City</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Search e.g. Kumasi, Takoradi, East Legon, Tamale..."
                    value={customCitySearch}
                    onChange={(e) => setCustomCitySearch(e.target.value)}
                  />
                </div>

                <div style={{ maxHeight: '260px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  {filteredGhanaCities.map((city, i) => (
                    <button
                      key={i}
                      className="btn btn-secondary btn-sm"
                      style={{ justifyContent: 'space-between', padding: '0.7rem 0.95rem' }}
                      onClick={() => {
                        setLocation({ lat: city.lat, lng: city.lng, name: city.name });
                        setIsLocationModalOpen(false);
                        showToast(`Location set to ${city.name}`, 'success');
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Icon name="pin" size={12} />
                        <strong>{city.name}</strong>
                      </span>
                      <span style={{ fontSize: '0.75rem', opacity: 0.7 }}>{city.region}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CART DRAWER / MODAL */}
      {isCartOpen && (
        <div className="modal-overlay" onClick={() => setIsCartOpen(false)}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="cart-modal-title" style={{ fontSize: '1.25rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Icon name="shoppingBag" size={18} />
                <span>Your Order Cart</span>
              </h3>
              <button className="modal-close" onClick={() => setIsCartOpen(false)} aria-label="Close order cart">&times;</button>
            </div>
            <div className="modal-body">
              {cart.items.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2.5rem 1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem', color: 'var(--text-muted)' }}>
                    <Icon name="shoppingBag" size={48} />
                  </div>
                  <h4 style={{ fontWeight: 800, fontSize: '1.15rem' }}>Your cart is empty</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
                    Browse verified medicines from partner pharmacies near you.
                  </p>
                </div>
              ) : (
                <div>
                  <div style={{ marginBottom: '1.25rem', padding: '0.85rem 1rem', background: 'var(--secondary)', borderRadius: 'var(--radius-lg)', fontSize: '0.88rem', border: '1px solid var(--badge-verified-border)' }}>
                    Fulfilling Pharmacy: <strong style={{ color: 'var(--primary)' }}>{cart.pharmacyName}</strong>
                  </div>

                  {cart.items.map((item) => (
                    <div key={item.medicine.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', paddingBottom: '0.85rem', borderBottom: '1px solid var(--border)' }}>
                      <div>
                        <div style={{ fontWeight: 800 }}>{item.medicine.generic_name}</div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>GHS {(item.price.unit_price_minor / 100).toFixed(2)} each</div>
                        {item.medicine.prescription_required && (
                          <span className="badge badge-rx" style={{ marginTop: '0.25rem' }}>Rx Required</span>
                        )}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <button className="btn btn-secondary btn-sm" style={{ padding: '0.2rem 0.6rem' }} onClick={() => updateCartQty(item.medicine.id, -1)}>-</button>
                        <span style={{ fontWeight: 800 }}>{item.quantity}</span>
                        <button className="btn btn-secondary btn-sm" style={{ padding: '0.2rem 0.6rem' }} onClick={() => updateCartQty(item.medicine.id, 1)}>+</button>
                      </div>
                    </div>
                  ))}

                  <div className="form-group" style={{ marginTop: '1.25rem' }}>
                    <label className="form-label">Fulfillment Option</label>
                    <select
                      className="form-select"
                      value={cart.fulfillmentType}
                      onChange={(e) => setCart({ ...cart, fulfillmentType: e.target.value })}
                    >
                      <option value="PICKUP">Pharmacy Counter Pickup (Free)</option>
                      <option value="DELIVERY" disabled={!cartFulfillmentOptions.delivery}>
                        {cartFulfillmentOptions.delivery
                          ? `Doorstep Delivery (+GHS ${(Number(cartFulfillmentOptions.delivery_base_fee_minor || 0) / 100).toFixed(2)})`
                          : 'Delivery unavailable for this pharmacy'}
                      </option>
                    </select>
                  </div>

                  {cart.fulfillmentType === 'DELIVERY' && (
                    <div className="form-group">
                      <label className="form-label">Delivery Address in Ghana</label>
                      <input
                        className="form-input"
                        value={cart.deliveryAddress}
                        onChange={(e) => setCart({ ...cart, deliveryAddress: e.target.value })}
                        placeholder="e.g. House 24, Lagos Avenue, East Legon, Accra"
                        required
                      />
                    </div>
                  )}

                  {prescriptionItems.length > 0 && (
                    <div className="form-group" style={{ background: 'var(--card-alt)', padding: '1rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
                      <label className="form-label" style={{ color: 'var(--badge-rx-text)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Icon name="clipboard" size={14} />
                        <span>Doctor's Prescription Required</span>
                      </label>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                        Required for: <strong>{prescriptionItems.map((item) => item.medicine.generic_name).join(', ')}</strong>
                      </p>
                      <input
                        type="file"
                        className="form-input"
                        accept="application/pdf,image/jpeg,image/png"
                        onChange={handlePrescriptionFile}
                        required
                      />
                      {prescriptionFile && (
                        <div style={{ fontSize: '0.82rem', color: 'var(--primary)', fontWeight: 700, marginTop: '0.4rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <Icon name="check" size={12} />
                          <span>File selected: {prescriptionFile.name}</span>
                        </div>
                      )}
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.25rem', paddingTop: '1rem', borderTop: '2px solid var(--border)', fontSize: '1.2rem', fontWeight: 900 }}>
                    <span>Total Amount:</span>
                    <span style={{ color: 'var(--primary)' }}>GHS {cartTotal.toFixed(2)}</span>
                  </div>

                  <div style={{ marginTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    <button
                      className="btn btn-primary"
                      style={{
                        width: '100%',
                        padding: '0.95rem',
                        fontSize: '1rem',
                        fontWeight: 800,
                        boxShadow: 'var(--shadow-sm)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px'
                      }}
                      onClick={() => handleCheckout(true)}
                    >
                      <Icon name="creditCard" size={16} />
                      <span>Pay Now with Mobile Money / Card (GHS {cartTotal.toFixed(2)})</span>
                    </button>

                    <button
                      className="btn btn-outline"
                      style={{ width: '100%', padding: '0.75rem', fontSize: '0.88rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                      onClick={() => handleCheckout(false)}
                    >
                      <Icon name="hospital" size={14} />
                      <span>Submit Order (Pay on Pickup / Delivery)</span>
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                        <Icon name="lock" size={11} /> Secured by Paystack
                      </span>
                      <span>•</span>
                      <span>MTN MoMo · Telecel · AT · Cards</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PHARMACY CONFLICT MODAL */}
      {pharmacyConflictItem && (
        <div className="modal-overlay" onClick={() => setPharmacyConflictItem(null)}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pharmacy-conflict-modal-title"
            style={{ maxWidth: '520px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '12px',
                  background: 'var(--warning-bg)',
                  border: '1px solid var(--warning-border)',
                  color: 'var(--warning-text)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <Icon name="alertTriangle" size={20} />
                </div>
                <div>
                  <h3 id="pharmacy-conflict-modal-title" style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, lineHeight: 1.2 }}>Different Pharmacy Selected</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>Single pharmacy per order requirement</p>
                </div>
              </div>
              <button className="modal-close" onClick={() => setPharmacyConflictItem(null)} aria-label="Close pharmacy conflict warning">&times;</button>
            </div>
            <div className="modal-body" style={{ paddingTop: '0.75rem' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5, marginBottom: '1.25rem' }}>
                Each order is prepared and dispensed directly by a single licensed dispensary. You cannot combine medications from different pharmacies in a single order.
              </p>

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr auto 1fr',
                gap: '0.75rem',
                alignItems: 'center',
                padding: '1rem',
                background: 'var(--card-alt)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border)',
                marginBottom: '1.25rem'
              }}>
                <div style={{ background: 'var(--surface)', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Current Cart</div>
                  <div style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--text-main)', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Icon name="hospital" size={14} />
                    <span>{cart.pharmacyName}</span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                    {cart.items.reduce((s, i) => s + i.quantity, 0)} {cart.items.reduce((s, i) => s + i.quantity, 0) === 1 ? 'item' : 'items'}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', color: 'var(--text-muted)' }}>
                  <Icon name="chevronRight" size={18} />
                </div>

                <div style={{ background: 'var(--primary-light)', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(5, 150, 105, 0.25)' }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>New Pharmacy</div>
                  <div style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--text-main)', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Icon name="hospital" size={14} />
                    <span>{pharmacyConflictItem.pharmacy.display_name}</span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--primary)', fontWeight: 600, marginTop: '0.2rem' }}>
                    + {pharmacyConflictItem.medicine.generic_name}
                  </div>
                </div>
              </div>

              <div style={{
                background: 'rgba(217, 119, 6, 0.08)',
                border: '1px solid rgba(217, 119, 6, 0.25)',
                borderRadius: 'var(--radius-md)',
                padding: '0.75rem 0.9rem',
                fontSize: '0.85rem',
                color: 'var(--warning-text)',
                marginBottom: '1.25rem'
              }}>
                Clear current cart from <strong>{cart.pharmacyName}</strong> and add <strong>{pharmacyConflictItem.medicine.generic_name}</strong> from <strong>{pharmacyConflictItem.pharmacy.display_name}</strong>?
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setPharmacyConflictItem(null)}
                  style={{ flex: 1 }}
                >
                  Keep Current Cart
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleConfirmCartPharmacySwitch}
                  style={{ flex: 1.2 }}
                >
                  Clear Cart & Add
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PRESCRIPTION EXPLAINER MODAL */}
      {isRxModalOpen && (
        <div className="modal-overlay" onClick={() => setIsRxModalOpen(false)}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="rx-explainer-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="rx-explainer-modal-title" style={{ fontSize: '1.25rem', fontWeight: 800 }}>Prescription Upload Workflow</h3>
              <button className="modal-close" onClick={() => setIsRxModalOpen(false)} aria-label="Close prescription workflow dialog">&times;</button>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                For prescription medications in Ghana, simply search for your medicine, add it to your order, and attach your doctor's prescription (PDF, JPG, or PNG) during checkout.
              </p>
              <div style={{ marginTop: '1rem', padding: '0.85rem', background: 'var(--secondary)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Icon name="lock" size={13} />
                <span><strong>Privacy Guaranteed:</strong> Your medical files are reviewed exclusively by registered pharmacists at the assigned dispensary.</span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.25rem' }}>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => { setIsRxModalOpen(false); navigateTo('medicines'); }}>
                  Find Prescription Medicines
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SIGN IN MODAL */}
      {isLoginOpen && (
        <div className="modal-overlay" onClick={() => setIsLoginOpen(false)}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="login-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="login-modal-title" style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                {loginView === 'login' ? 'Sign In to PharmaLink' : loginView === 'forgot' ? 'Reset Your Password' : 'Enter Reset Code'}
              </h3>
              <button className="modal-close" onClick={() => { setIsLoginOpen(false); setLoginView('login'); setAuthError(''); }} aria-label="Close sign in dialog">&times;</button>
            </div>
            <div className="modal-body">
              {authError && (
                <div style={{ background: 'var(--destructive-bg)', color: 'var(--destructive-text)', padding: '0.75rem', borderRadius: 'var(--radius-md)', marginBottom: '1.25rem', fontSize: '0.88rem', border: '1px solid var(--destructive-border)' }}>
                  {authError}
                </div>
              )}

              {loginView === 'login' && (
                <>
                  <form onSubmit={handleLogin}>
                    <div className="form-group">
                      <label className="form-label">Email Address or Phone Number</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. 0550000006 or kwame@example.com"
                        value={loginIdentifier}
                        onChange={(e) => setLoginIdentifier(e.target.value)}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <label className="form-label">Password</label>
                        <button
                          type="button"
                          style={{ fontSize: '0.78rem', color: 'var(--primary)', fontWeight: 700 }}
                          onClick={() => { setAuthError(''); setResetIdentifier(loginIdentifier); setLoginView('forgot'); }}
                        >
                          Forgot password?
                        </button>
                      </div>
                      <input
                        type="password"
                        className="form-input"
                        placeholder="Enter your password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        required
                      />
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem', marginTop: '0.5rem' }}>
                      Sign In
                    </button>
                  </form>

                  {googleClientId && (
                    <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.6rem' }}>
                      <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>OR</span>
                      <div ref={googleBtnRef} />
                    </div>
                  )}
                </>
              )}

              {loginView === 'forgot' && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (isSendingReset) return;
                    setAuthError('');
                    setIsSendingReset(true);
                    try {
                      const res = await fetch('/v1/auth/forgot-password', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ identifier: resetIdentifier }),
                      });
                      const data = await res.json();
                      if (!res.ok) throw new Error(data.error?.message || 'Could not request reset code.');
                      showToast(data.data?.dev_code ? `Reset code (dev): ${data.data.dev_code}` : data.data?.message || 'Reset code requested.', 'info');
                      setLoginView('reset');
                    } catch (err) {
                      setAuthError(err.message);
                    } finally {
                      setIsSendingReset(false);
                    }
                  }}
                >
                  <div className="form-group">
                    <label className="form-label">Email Address or Phone Number</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. 0550000006 or kwame@example.com"
                      value={resetIdentifier}
                      onChange={(e) => setResetIdentifier(e.target.value)}
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem' }} disabled={isSendingReset}>
                    {isSendingReset ? 'Sending...' : 'Send 6-Digit Reset Code'}
                  </button>
                  <button type="button" className="btn btn-outline btn-sm" style={{ width: '100%', marginTop: '0.6rem' }} onClick={() => setLoginView('login')}>
                    Back to Sign In
                  </button>
                </form>
              )}

              {loginView === 'reset' && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setAuthError('');
                    try {
                      const res = await fetch('/v1/auth/reset-password', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          identifier: resetIdentifier,
                          code: resetCode,
                          new_password: resetNewPassword,
                        }),
                      });
                      const data = await res.json();
                      if (!res.ok) throw new Error(data.error?.message || 'Could not reset password.');
                      showToast('Password updated! Please sign in.', 'success');
                      setLoginIdentifier(resetIdentifier);
                      setResetCode('');
                      setResetNewPassword('');
                      setLoginView('login');
                    } catch (err) {
                      setAuthError(err.message);
                    }
                  }}
                >
                  <div className="form-group">
                    <label className="form-label">6-Digit Reset Code</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="123456"
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">New Password (min 8 characters)</label>
                    <input
                      type="password"
                      className="form-input"
                      placeholder="Enter new password"
                      value={resetNewPassword}
                      onChange={(e) => setResetNewPassword(e.target.value)}
                      required
                      minLength={8}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem' }}>
                    Reset Password
                  </button>
                  <button type="button" className="btn btn-outline btn-sm" style={{ width: '100%', marginTop: '0.6rem' }} onClick={() => setLoginView('login')}>
                    Back to Sign In
                  </button>
                </form>
              )}

              <div style={{ marginTop: '1.25rem', textAlign: 'center', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                Don't have an account?{' '}
                <button
                  style={{ color: 'var(--primary)', fontWeight: 800, textDecoration: 'underline' }}
                  onClick={() => { setIsLoginOpen(false); setIsRegisterOpen(true); }}
                >
                  Create an account
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CREATE ACCOUNT MODAL */}
      {isRegisterOpen && (
        <div className="modal-overlay" onClick={() => setIsRegisterOpen(false)}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="register-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="register-modal-title" style={{ fontSize: '1.25rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Icon name={registerRole === 'CUSTOMER' ? 'user' : 'hospital'} size={18} />
                <span>{registerRole === 'CUSTOMER' ? 'Create Patient Account' : 'Onboard Pharmacy Account'}</span>
              </h3>
              <button className="modal-close" onClick={() => setIsRegisterOpen(false)} aria-label="Close create account dialog">&times;</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
                <button
                  type="button"
                  className={`btn btn-sm ${registerRole === 'CUSTOMER' ? 'btn-primary' : 'btn-outline'}`}
                  style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                  onClick={() => setRegisterRole('CUSTOMER')}
                >
                  <Icon name="user" size={13} />
                  <span>Patient Account</span>
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${registerRole === 'PHARMACY_ADMIN' ? 'btn-primary' : 'btn-outline'}`}
                  style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                  onClick={() => setRegisterRole('PHARMACY_ADMIN')}
                >
                  <Icon name="hospital" size={13} />
                  <span>Pharmacy Owner</span>
                </button>
              </div>

              <form onSubmit={handleRegister}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">First Name *</label>
                    <input
                      type="text"
                      className="form-input"
                      value={regFirstName}
                      onChange={(e) => setRegFirstName(e.target.value)}
                      placeholder="e.g. Kwame"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Last Name</label>
                    <input
                      type="text"
                      className="form-input"
                      value={regLastName}
                      onChange={(e) => setRegLastName(e.target.value)}
                      placeholder="e.g. Mensah"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address *</label>
                  <input
                    type="email"
                    className="form-input"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="e.g. kwame@gmail.com"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Phone Number *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="e.g. 0550000006"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Password *</label>
                  <input
                    type="password"
                    className="form-input"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    required
                  />
                </div>

                {registerRole === 'PHARMACY_ADMIN' && (
                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.25rem', marginTop: '0.75rem' }}>
                    <div style={{ fontWeight: 800, fontSize: '0.95rem', marginBottom: '0.75rem', color: 'var(--primary)' }}>
                      Pharmacy Organization Details
                    </div>
                    <div className="form-group">
                      <label className="form-label">Pharmacy Display Name *</label>
                      <input
                        type="text"
                        className="form-input"
                        value={regPharmName}
                        onChange={(e) => setRegPharmName(e.target.value)}
                        placeholder="e.g. Airport Residential Pharmacy"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Pharmacy License Number</label>
                      <input
                        type="text"
                        className="form-input"
                        value={regPharmLicense}
                        onChange={(e) => setRegPharmLicense(e.target.value)}
                        placeholder="e.g. FDA-PH-2024-001"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Address / Street Location *</label>
                      <input
                        type="text"
                        className="form-input"
                        value={regPharmAddress}
                        onChange={(e) => setRegPharmAddress(e.target.value)}
                        placeholder="e.g. Oxford Street, Osu, Accra"
                        required
                      />
                    </div>
                  </div>
                )}

                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem', marginTop: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                  <Icon name="check" size={13} />
                  <span>Create Account & Sign In</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* PHYSICAL STOCK CONFIRMATION MODAL */}
      {isPhysicalStockModalOpen && (
        <div className="modal-overlay" onClick={() => setIsPhysicalStockModalOpen(false)}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="physical-stock-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="physical-stock-modal-title" style={{ fontSize: '1.25rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Icon name="clipboardCheck" size={18} />
                <span>Physical Shelf Count Check</span>
              </h3>
              <button className="modal-close" onClick={() => setIsPhysicalStockModalOpen(false)} aria-label="Close physical shelf count dialog">&times;</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleConfirmPhysicalStock}>
                <div className="form-group">
                  <label className="form-label">Select Medicine</label>
                  <select
                    className="form-select"
                    value={selectedStockMedId}
                    onChange={(e) => setSelectedStockMedId(e.target.value)}
                    required
                  >
                    <option value="">-- Choose medicine to verify --</option>
                    {searchResults.map((r) => (
                      <option key={r.medicine.id} value={r.medicine.id}>
                        {r.medicine.generic_name} ({r.medicine.brand_name || 'Generic'})
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label className="form-label">Physical Count (Units)</label>
                    <input
                      type="number"
                      className="form-input"
                      value={physicalQty}
                      onChange={(e) => setPhysicalQty(e.target.value)}
                      min="0"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Unit Price (GHS)</label>
                    <input
                      type="number"
                      step="0.10"
                      className="form-input"
                      value={physicalUnitPrice}
                      onChange={(e) => setPhysicalUnitPrice(e.target.value)}
                      min="0"
                      required
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem', marginTop: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                  <Icon name="check" size={13} />
                  <span>Confirm & Publish Stock</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* CSV INVENTORY UPLOAD MODAL */}
      {isCsvImportModalOpen && (
        <div className="modal-overlay" onClick={() => setIsCsvImportModalOpen(false)}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="csv-import-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="csv-import-modal-title" style={{ fontSize: '1.25rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Icon name="folder" size={18} />
                <span>Upload CSV Inventory File</span>
              </h3>
              <button className="modal-close" onClick={() => setIsCsvImportModalOpen(false)} aria-label="Close CSV inventory dialog">&times;</button>
            </div>
            <div className="modal-body">
              <div style={{ background: 'var(--card-alt)', padding: '0.9rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <strong style={{ fontSize: '0.88rem', color: 'var(--text-main)' }}>Standard Ghana EML CSV Format</strong>
                  <a
                    href="/sample_inventory_template.csv"
                    download="gh_pharmalink_inventory_template.csv"
                    className="btn btn-outline btn-sm"
                    style={{ textDecoration: 'none', fontSize: '0.78rem', padding: '0.3rem 0.65rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    <Icon name="fileText" size={13} />
                    <span>Download Sample CSV Template</span>
                  </a>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.5 }}>
                  Upload <strong>any</strong> pharmacy CSV export — we auto-detect your columns and let you map them below before importing.
                </p>
              </div>

              <form onSubmit={handleCsvImport}>
                <div className="form-group">
                  <label className="form-label">Select CSV File</label>
                  <input
                    type="file"
                    accept=".csv,text/csv"
                    className="form-input"
                    onChange={handleCsvFileUpload}
                  />
                  {uploadedFileName && (
                    <div style={{ fontSize: '0.82rem', color: 'var(--primary)', fontWeight: 700, marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Icon name="check" size={12} />
                      <span>Selected file: {uploadedFileName}</span>
                    </div>
                  )}
                </div>

                {csvPreview.headers.length > 0 && (
                  <div style={{ background: 'var(--card-alt)', padding: '0.9rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', marginBottom: '1rem' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 800, marginBottom: '0.6rem', color: 'var(--text-main)' }}>
                      Map Your CSV Columns ({csvPreview.rows.length} {csvPreview.rows.length === 1 ? 'row' : 'rows'} detected)
                    </div>
                    <div className="modal-two-col">
                      <div>
                        <label className="form-label" style={{ fontSize: '0.76rem' }}>Medicine Name *</label>
                        <select
                          className="form-select"
                          value={csvMapping.medicine_name}
                          onChange={(e) => setCsvMapping((m) => ({ ...m, medicine_name: e.target.value }))}
                        >
                          <option value="">-- Select column --</option>
                          {csvPreview.headers.map((h) => <option key={h} value={h}>{h}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="form-label" style={{ fontSize: '0.76rem' }}>Quantity *</label>
                        <select
                          className="form-select"
                          value={csvMapping.quantity}
                          onChange={(e) => setCsvMapping((m) => ({ ...m, quantity: e.target.value }))}
                        >
                          <option value="">-- Select column --</option>
                          {csvPreview.headers.map((h) => <option key={h} value={h}>{h}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="form-label" style={{ fontSize: '0.76rem' }}>Unit Price (GHS) *</label>
                        <select
                          className="form-select"
                          value={csvMapping.unit_price}
                          onChange={(e) => setCsvMapping((m) => ({ ...m, unit_price: e.target.value }))}
                        >
                          <option value="">-- Select column --</option>
                          {csvPreview.headers.map((h) => <option key={h} value={h}>{h}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="form-label" style={{ fontSize: '0.76rem' }}>SKU / ID (Optional)</label>
                        <select
                          className="form-select"
                          value={csvMapping.external_product_id}
                          onChange={(e) => setCsvMapping((m) => ({ ...m, external_product_id: e.target.value }))}
                        >
                          <option value="">-- None --</option>
                          {csvPreview.headers.map((h) => <option key={h} value={h}>{h}</option>)}
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">CSV Content Preview / Raw Text</label>
                  <textarea
                    className="form-textarea"
                    rows="6"
                    value={csvContent}
                    onChange={(e) => setCsvContent(e.target.value)}
                    placeholder="generic_name,quantity,unit_price_ghs..."
                  ></textarea>
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem' }}>
                  Process CSV Import
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* POS & PMS INTEGRATIONS MODAL */}
      {isPosModalOpen && (
        <div className="modal-overlay" onClick={() => setIsPosModalOpen(false)}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pos-modal-title"
            style={{ maxWidth: '680px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', color: 'var(--primary)' }}>
                  <Icon name="zap" size={24} />
                </div>
                <div>
                  <h3 id="pos-modal-title" style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0 }}>PMS & POS Webhook Integrations</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>Real-time inventory syncing for Ghana pharmacy software</p>
                </div>
              </div>
              <button className="modal-close" onClick={() => setIsPosModalOpen(false)} aria-label="Close POS webhook integrations dialog">&times;</button>
            </div>
            <div className="modal-body" style={{ maxHeight: '75vh', overflowY: 'auto' }}>
              {/* Webhook Endpoint Box */}
              <div style={{ background: 'var(--card-alt)', padding: '1.15rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <strong style={{ fontSize: '0.9rem', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Icon name="zap" size={14} />
                    <span>Your Live Ingestion Webhook URL:</span>
                  </strong>
                  <span className="badge badge-verified">Ready for Webhooks</span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    type="text"
                    readOnly
                    className="form-input"
                    style={{ fontFamily: 'monospace', fontSize: '0.82rem', background: 'var(--surface)' }}
                    value={`${window.location.origin}/v1/integrations/webhooks/${selectedProvider}`}
                  />
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      navigator.clipboard.writeText(`${window.location.origin}/v1/integrations/webhooks/${selectedProvider}`);
                      showToast('Webhook URL copied to clipboard!', 'success');
                    }}
                  >
                    <Icon name="clipboard" size={13} style={{ marginRight: '4px' }} /> Copy
                  </button>
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                  Paste this endpoint into your pharmacy software webhook settings. Supported: <strong>PrimeCare</strong>, <strong>RxPhoto</strong>, <strong>PioneerRx</strong>, and <strong>Generic JSON</strong>.
                </div>
              </div>

              {/* Active Connections */}
              <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 800, marginBottom: '0.75rem' }}>Active Software Connections</h4>
                {pharmacyConnections.length === 0 ? (
                  <div style={{ padding: '1.25rem', textAlign: 'center', border: '1px dashed var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                    No POS/PMS software connected yet. Register a connection below or send a test webhook.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    {pharmacyConnections.map((conn) => (
                      <div
                        key={conn.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '0.85rem 1rem',
                          background: 'var(--surface)',
                          border: '1px solid var(--border)',
                          borderRadius: 'var(--radius-md)',
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <strong style={{ textTransform: 'uppercase', fontSize: '0.9rem' }}>{conn.provider_name}</strong>
                            <span className={`badge ${conn.status === 'CONNECTED' ? 'badge-verified' : 'badge-uncertain'}`}>
                              {conn.status}
                            </span>
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                            Last sync: {conn.last_sync_at ? new Date(conn.last_sync_at).toLocaleString() : 'Never'}
                            {conn.last_error && <span style={{ color: 'var(--destructive)', marginLeft: '0.5rem', display: 'inline-flex', alignItems: 'center', gap: '3px' }}><Icon name="alertTriangle" size={12} /> {conn.last_error}</span>}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            disabled={isSyncingPos}
                            onClick={() => handleTriggerConnectionSync(conn.id)}
                          >
                            <Icon name="refresh" size={12} style={{ marginRight: '4px' }} /> {isSyncingPos ? 'Syncing...' : 'Sync Now'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            style={{ color: 'var(--destructive)' }}
                            onClick={() => handleDeleteConnection(conn.id)}
                          >
                            <Icon name="x" size={12} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Add/Register Connection Form */}
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.25rem', marginBottom: '1.5rem' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 800, marginBottom: '0.75rem' }}>Connect New PMS / POS Provider</h4>
                <form onSubmit={handleCreateConnection}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Select System</label>
                      <select
                        className="form-select"
                        value={selectedProvider}
                        onChange={(e) => setSelectedProvider(e.target.value)}
                      >
                        <option value="primecare">PrimeCare PMS (Ghana)</option>
                        <option value="rxphoto">RxPhoto / RxSync</option>
                        <option value="pioneer">PioneerRx POS</option>
                        <option value="generic">Custom / Generic Webhook</option>
                      </select>
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label">Webhook Secret (Optional)</label>
                      <input
                        type="password"
                        className="form-input"
                        placeholder="Leave blank to auto-generate"
                        value={webhookSecretInput}
                        onChange={(e) => setWebhookSecretInput(e.target.value)}
                      />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.65rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
                    <Icon name="check" size={13} />
                    <span>Register & Generate Webhook Secret</span>
                  </button>
                </form>
              </div>

              {/* Recent Sync History */}
              {pharmacySyncHistory.length > 0 && (
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 800, marginBottom: '0.75rem' }}>Recent Automated Sync Logs</h4>
                  <div style={{ maxHeight: '180px', overflowY: 'auto' }}>
                    <table style={{ width: '100%', fontSize: '0.8rem', textAlign: 'left', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ background: 'var(--card-alt)', borderBottom: '1px solid var(--border)' }}>
                          <th style={{ padding: '0.4rem 0.6rem' }}>Date & Time</th>
                          <th style={{ padding: '0.4rem 0.6rem' }}>Source</th>
                          <th style={{ padding: '0.4rem 0.6rem' }}>Status</th>
                          <th style={{ padding: '0.4rem 0.6rem' }}>Accepted / Received</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pharmacySyncHistory.slice(0, 8).map((sync) => (
                          <tr key={sync.id} style={{ borderBottom: '1px solid var(--border)' }}>
                            <td style={{ padding: '0.4rem 0.6rem' }}>{new Date(sync.started_at).toLocaleString()}</td>
                            <td style={{ padding: '0.4rem 0.6rem' }}><span className="badge badge-likely">{sync.source_type}</span></td>
                            <td style={{ padding: '0.4rem 0.6rem' }}>
                              <span className={`badge ${sync.status === 'SUCCESS' ? 'badge-verified' : 'badge-uncertain'}`}>
                                {sync.status}
                              </span>
                            </td>
                            <td style={{ padding: '0.4rem 0.6rem', fontWeight: 700 }}>
                              {sync.records_accepted} / {sync.records_received}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PHARMACY IN-APP REJECT ORDER MODAL */}
      {rejectModalOrder && (
        <div className="modal-overlay" onClick={() => !isSubmittingReject && setRejectModalOrder(null)}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reject-order-modal-title"
            style={{ maxWidth: '480px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="reject-order-modal-title" style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                Reject Order #{rejectModalOrder.order_number || rejectModalOrder.id.substring(0, 8)}
              </h3>
              <button
                className="modal-close"
                onClick={() => !isSubmittingReject && setRejectModalOrder(null)}
                aria-label="Close reject order dialog"
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              {rejectModalOrder.payment_status === 'SUCCESS' && (
                <div style={{
                  marginBottom: '1.15rem',
                  padding: '0.85rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(59, 130, 246, 0.1)',
                  border: '1px solid rgba(59, 130, 246, 0.3)',
                  fontSize: '0.85rem',
                  color: '#1e40af',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '6px'
                }}>
                  <Icon name="creditCard" size={14} style={{ marginTop: '2px', flexShrink: 0 }} />
                  <span>
                    <strong>Customer Paid Online (GHS {(Number(rejectModalOrder.total_minor || 0) / 100).toFixed(2)}):</strong> Confirming rejection will automatically trigger a full refund reversal back to the customer's Mobile Money or Card.
                  </span>
                </div>
              )}

              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '0.85rem' }}>
                Please select a reason for rejecting this order. The customer will receive an immediate notification, and any temporary stock reservation will be safely released.
              </p>

              {/* 1-Click Quick Reason Pills */}
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                {[
                  { key: 'Out of physical stock', label: 'Physical stock depleted' },
                  { key: 'Doctor prescription clarification required', label: 'Rx clarification' },
                  { key: 'Delivery address outside operational coverage', label: 'Outside delivery zone' },
                  { key: 'Batch expired or damaged', label: 'Damaged / expired' },
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    className={`btn btn-sm ${rejectReason === item.key ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ fontSize: '0.74rem', padding: '0.25rem 0.55rem' }}
                    onClick={() => setRejectReason(item.key)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="form-group">
                <label className="form-label">Primary Reason</label>
                <select
                  className="form-select"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                >
                  <option value="Out of physical stock">Out of physical stock</option>
                  <option value="Batch expired or damaged">Batch expired or damaged</option>
                  <option value="Doctor prescription clarification required">Doctor prescription clarification required</option>
                  <option value="Pharmacist in-person consultation required">Pharmacist in-person consultation required</option>
                  <option value="Delivery address outside operational coverage">Delivery address outside operational coverage</option>
                  <option value="Other">Other reason (specify below)</option>
                </select>
              </div>

              <div className="form-group" style={{ marginTop: '0.75rem' }}>
                <label className="form-label">Additional Explanation for Customer</label>
                <textarea
                  className="form-textarea"
                  rows="3"
                  placeholder="Provide guidance or alternative medicines for the customer..."
                  value={rejectCustomNote}
                  onChange={(e) => setRejectCustomNote(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setRejectModalOrder(null)}
                  disabled={isSubmittingReject}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={submitRejectOrder}
                  disabled={isSubmittingReject}
                >
                  {isSubmittingReject ? 'Rejecting Order...' : 'Confirm Rejection'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isNotificationsOpen && currentUser && (
        <div className="modal-overlay" onClick={() => setIsNotificationsOpen(false)}>
          <div
            className="modal-card notification-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="notifications-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="notifications-modal-title" style={{ fontSize: '1.25rem', fontWeight: 800 }}>Notifications</h3>
              <button className="modal-close" onClick={() => setIsNotificationsOpen(false)} aria-label="Close notifications">&times;</button>
            </div>
            <div className="modal-body">
              {myNotifications.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem 0' }}>
                  You have no notifications yet.
                </p>
              ) : (
                myNotifications.map((notification) => {
                  const isClarification = notification.type === 'PRESCRIPTION_CLARIFICATION_REQUIRED';
                  const isRejectedRefunded = notification.type === 'ORDER_REJECTED_REFUNDED' || notification.type === 'ORDER_CANCELLED_REFUNDED';
                  const isRejected = notification.type === 'ORDER_REJECTED' || isRejectedRefunded;
                  return (
                    <div
                      key={notification.id}
                      className={`notification-item ${notification.read_at ? '' : 'unread'}`}
                    >
                      <div>
                        <strong>
                          {isClarification
                            ? 'Action required: prescription clarification'
                            : isRejectedRefunded
                              ? 'Order rejected · Automatic refund initiated'
                              : isRejected
                                ? 'Order rejected by pharmacy'
                                : notification.type.replaceAll('_', ' ').toLowerCase()}
                        </strong>
                        <p>
                          {isClarification
                            ? 'The pharmacy needs more information before it can process your order.'
                            : isRejectedRefunded
                              ? 'Your payment has been automatically reversed to your Mobile Money or Card.'
                              : isRejected
                                ? 'Review My Orders for the pharmacy reason and next steps.'
                                : 'Your PharmaLink order has a new status update.'}
                        </p>
                        <small>{new Date(notification.created_at).toLocaleString()}</small>
                      </div>
                      {!notification.read_at && (
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => markNotificationAsRead(notification.id)}
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                  );
                })
              )}
              {myNotifications.some((notification) => notification.reference_type === 'ORDER' || notification.reference_type === 'PRESCRIPTION') && (
                <button
                  className="btn btn-primary"
                  style={{ width: '100%', marginTop: '0.75rem' }}
                  onClick={() => {
                    setIsNotificationsOpen(false);
                    setIsMyOrdersOpen(true);
                    fetchMyOrders();
                  }}
                >
                  View My Orders
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* USER PROFILE MODAL */}
      {isProfileOpen && currentUser && (
        <div className="modal-overlay" onClick={() => setIsProfileOpen(false)}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h3 id="profile-modal-title" style={{ fontSize: '1.25rem', fontWeight: 800 }}>Account Profile</h3>
              <button className="modal-close" onClick={() => setIsProfileOpen(false)} aria-label="Close account profile">&times;</button>
            </div>
            <div className="modal-body">
              <div style={{ background: 'var(--card-alt)', padding: '1.35rem', borderRadius: 'var(--radius-xl)', marginBottom: '1.25rem', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '1.25rem', fontWeight: 900 }}>{currentUser.first_name} {currentUser.last_name || ''}</div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{currentUser.email || currentUser.phone}</div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.65rem' }}>
                  <span className="badge badge-verified">
                    Role: {currentUser.role}
                  </span>
                  {pharmacyData?.display_name && (
                    <span className="badge badge-likely" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                      <Icon name="hospital" size={12} />
                      <span>{pharmacyData.display_name}</span>
                    </span>
                  )}
                </div>
              </div>

              {pharmacyData?.verification_status === 'PENDING' && (
                <div style={{ background: 'var(--warning-bg)', color: 'var(--warning-text)', padding: '0.85rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem', fontSize: '0.85rem', border: '1px solid var(--warning-border)' }}>
                  Your pharmacy application is currently pending platform verification.
                </div>
              )}

              {(currentUser.role === 'PHARMACY_ADMIN' || currentUser.role === 'PHARMACY_STAFF') && (
                <button
                  className="btn btn-primary"
                  style={{ width: '100%', marginBottom: '0.75rem', padding: '0.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                  onClick={() => {
                    setIsProfileOpen(false);
                    setActivePortal('pharmacy');
                    setActiveAdminPage('overview');
                    window.history.pushState({}, '', '/pharmacy/overview');
                    if (currentToken) loadPharmacyData(currentToken);
                  }}
                >
                  <Icon name="hospital" size={14} />
                  <span>Go to Pharmacy Operations Portal</span>
                </button>
              )}

              {currentUser.role === 'CUSTOMER' && (
                <>
                  <button
                    className="btn btn-secondary"
                    style={{ width: '100%', marginBottom: '0.75rem', padding: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                    onClick={() => { setIsProfileOpen(false); setIsMyOrdersOpen(true); fetchMyOrders(); }}
                  >
                    <Icon name="orders" size={14} />
                    <span>View My Orders</span>
                  </button>
                  {!isStandaloneMode && (
                    <button
                      className="btn btn-outline"
                      style={{ width: '100%', marginBottom: '0.75rem', padding: '0.75rem', borderColor: 'var(--primary)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                      onClick={() => {
                        setIsProfileOpen(false);
                        handleInstallPwa();
                      }}
                    >
                      <Icon name="phone" size={14} />
                      <span>Install App on Phone</span>
                    </button>
                  )}
                  <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', padding: '0.85rem', marginBottom: '0.75rem', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
                    <input
                      type="checkbox"
                      checked={browserNotificationsEnabled}
                      onChange={(event) => saveBrowserNotificationPreference(event.target.checked)}
                      style={{ marginTop: '0.2rem' }}
                    />
                    <span>
                      <strong style={{ display: 'block' }}>Opt in to browser notifications</strong>
                      <small style={{ color: 'var(--text-muted)' }}>Saves your preference for future push support. In-app notifications stay enabled.</small>
                    </span>
                  </label>
                </>
              )}

              <button
                className="btn btn-outline"
                style={{ width: '100%', color: 'var(--destructive)', borderColor: 'var(--destructive-border)', padding: '0.75rem' }}
                onClick={() => {
                  setCurrentUser(null);
                  setCurrentToken(null);
                  setPharmacyData(null);
                  try {
                    window.localStorage.removeItem('pharmalink-auth-token');
                    window.localStorage.removeItem('pharmalink-user');
                    window.localStorage.removeItem('pharmalink-pharmacy');
                  } catch {}
                  setIsProfileOpen(false);
                  setActivePortal('customer');
                  setActivePage('home');
                  window.history.pushState({}, '', '/');
                  showToast('Signed out of session', 'info');
                }}
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MY ORDERS MODAL */}
      <CustomerOrdersModal
        isOpen={isMyOrdersOpen}
        onClose={() => setIsMyOrdersOpen(false)}
        myOrders={myOrders}
        ordersLoading={ordersLoading}
        ordersError={ordersError}
        myNotifications={myNotifications}
        isProcessingPayment={isProcessingPayment}
        onPayWithPaystack={handlePayWithPaystack}
        onReplacementPrescriptionUpload={handleReplacementPrescriptionUpload}
        onRespondTransfer={async (orderId, accept) => {
          try {
            const res = await fetch(`/v1/orders/${orderId}/respond-transfer`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${currentToken}` },
              body: JSON.stringify({ accept })
            });
            const data = await res.json();
            if (!res.ok || !data.data) throw new Error(data.error?.message || 'Could not respond to transfer.');
            showToast(accept ? 'Order transferred to sister branch!' : 'Transfer declined and order cancelled.', 'info');
            await fetchMyOrders();
          } catch (err) {
            showToast(err.message, 'error');
          }
        }}
        onCancelOrder={async (orderId) => {
          try {
            const res = await fetch(`/v1/orders/${orderId}/cancel`, {
              method: 'POST',
              headers: { 'Authorization': `Bearer ${currentToken}` }
            });
            const data = await res.json();
            if (!res.ok || !data.data) throw new Error(data.error?.message || 'Could not cancel order.');
            showToast('Order cancelled.', 'info');
            fetchMyOrders();
          } catch (err) {
            showToast(err.message, 'error');
          }
        }}
      />


      {/* MEDICINE DETAIL & DOSAGE CALCULATOR MODAL */}
      {selectedMedicineDetail && (
        <MedicineDetailModal
          medicineEntry={selectedMedicineDetail}
          onClose={() => setSelectedMedicineDetail(null)}
          onAddToCart={(item) => {
            addToCart(item);
            setSelectedMedicineDetail(null);
          }}
          allSearchResults={searchResults}
        />
      )}

      {/* GHANA MOBILE MONEY CHECKOUT MODAL */}
      {isMoMoModalOpen && (
        <MoMoCheckoutModal
          isOpen={isMoMoModalOpen}
          onClose={() => setIsMoMoModalOpen(false)}
          totalAmount={cartTotal}
          pharmacyName={cart.pharmacyName}
          onPaymentSuccess={async (paymentInfo) => {
            showToast(`Payment of GHS ${cartTotal.toFixed(2)} received via ${paymentInfo.provider}!`, 'success');
            setIsMoMoModalOpen(false);
            await fetchMyOrders();
          }}
        />
      )}

      {/* PHARMACIST PRESCRIPTION REVIEW WORKSPACE MODAL */}
      {selectedPrescriptionForReview && (
        <PrescriptionWorkspaceModal
          prescription={selectedPrescriptionForReview}
          isOpen={Boolean(selectedPrescriptionForReview)}
          onClose={() => setSelectedPrescriptionForReview(null)}
          onReview={(prescriptionId, status, note) => {
            reviewPrescription(prescriptionId, status);
            setSelectedPrescriptionForReview(null);
          }}
          onViewFile={(prescriptionId) => viewPrescriptionFile(prescriptionId)}
        />
      )}

      {/* OPTION B: DISPENSARY PICK SLIP / HANDOVER RECEIPT MODAL */}
      {activePickSlipOrder && (
        <PickSlipModal
          order={activePickSlipOrder}
          pharmacyData={pharmacyData}
          currentUser={currentUser}
          onClose={() => setActivePickSlipOrder(null)}
        />
      )}

      {/* PWA INSTALLATION GUIDE MODAL */}
      {isInstallGuideOpen && (
        <div className="modal-overlay" onClick={() => setIsInstallGuideOpen(false)}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-guide-modal-title"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '440px' }}
          >
            <div className="modal-header">
              <h3 id="install-guide-modal-title" style={{ fontSize: '1.2rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Icon name="phone" size={16} />
                <span>Install PharmaLink App</span>
              </h3>
              <button className="modal-close" onClick={() => setIsInstallGuideOpen(false)} aria-label="Close install guide">&times;</button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', background: 'var(--card-alt)', padding: '0.85rem', borderRadius: 'var(--radius-lg)' }}>
                <img src="/icon-192.png" alt="PharmaLink" style={{ width: 48, height: 48, borderRadius: 12 }} />
                <div>
                  <strong style={{ display: 'block', fontSize: '0.95rem' }}>GH PharmaLink</strong>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Fast offline-ready Ghana medicine radar</span>
                </div>
              </div>

              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '0.9rem' }}>
                <strong style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '0.35rem', color: 'var(--primary)', fontSize: '0.9rem' }}>
                  <Icon name="smartphone" size={15} /> On Android (Chrome / Edge / Samsung Internet):
                </strong>
                <ol style={{ paddingLeft: '1.2rem', fontSize: '0.85rem', lineHeight: 1.6, margin: 0, color: 'var(--text-main)' }}>
                  <li>Tap the <strong>three dots (⋮)</strong> menu in your browser's top right corner.</li>
                  <li>Tap <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.</li>
                  <li>Confirm by tapping <strong>Install</strong>.</li>
                </ol>
                <div style={{ marginTop: '0.5rem', fontSize: '0.78rem', color: 'var(--text-muted)', background: 'var(--card-alt)', padding: '0.4rem 0.6rem', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Icon name="info" size={13} style={{ flexShrink: 0 }} />
                  <em>Note: If you are in an <strong>Incognito tab</strong>, open PharmaLink in a normal tab — browsers disable app installation in private tabs.</em>
                </div>
              </div>

              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '0.9rem' }}>
                <strong style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '0.35rem', color: 'var(--primary)', fontSize: '0.9rem' }}>
                  <Icon name="smartphone" size={15} /> On iPhone / iPad (Safari):
                </strong>
                <ol style={{ paddingLeft: '1.2rem', fontSize: '0.85rem', lineHeight: 1.6, margin: 0, color: 'var(--text-main)' }}>
                  <li>Tap the <strong>Share</strong> button (the square with an arrow pointing up ⎋) at the bottom.</li>
                  <li>Scroll down and tap <strong>"Add to Home Screen"</strong> (+).</li>
                  <li>Tap <strong>Add</strong> in the top-right corner.</li>
                </ol>
              </div>

              <button
                type="button"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '0.25rem', padding: '0.75rem' }}
                onClick={() => setIsInstallGuideOpen(false)}
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION CONTAINER */}
      <div className="toast-container">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            <span>{t.type === 'success' ? '✓' : t.type === 'error' ? '✕' : 'ℹ'}</span>
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Render React App
const rootElement = document.getElementById('root');
if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
  const appStatus = document.getElementById('app-status');
  if (appStatus) appStatus.remove();
}
