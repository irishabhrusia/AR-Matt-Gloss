'use client';
import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import ImageUploadField from '@/components/ImageUploadField';
import AdminLogin from '@/components/AdminLogin';
import {
  ServicesPageEditor,
  ServiceDetailPageEditor,
  LimewashPageEditor,
  PortfolioPageEditor,
  ContactPageEditor,
  TestimonialsPageEditor,
} from '@/components/AdminDynamicPageEditors';
import {
  LayoutDashboard,
  Inbox,
  Paintbrush,
  Image as ImageIcon,
  Star,
  Home as HomeIcon,
  PanelBottom,
  Settings,
  LogOut,
  ExternalLink,
  Plus,
  Search,
  Menu,
  X,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  Trash2,
  Phone,
  Mail,
  MapPin,
  RefreshCw,
  Bell,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  TrendingUp,
  FileText,
  Shield
} from 'lucide-react';

export default function AdminDashboard() {
  // Authentication states
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [adminUser, setAdminUser] = useState('admin');
  const [adminCredForm, setAdminCredForm] = useState({
    newUsername: 'admin',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [adminCredMeta, setAdminCredMeta] = useState({
    isCustom: false,
    source: 'env',
    updatedAt: null,
  });
  const [showCredPass, setShowCredPass] = useState({
    current: false,
    next: false,
    confirm: false,
  });
  const [savingAdminCreds, setSavingAdminCreds] = useState(false);
  const [adminCredStatus, setAdminCredStatus] = useState({ error: '', success: '' });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [homeSubTab, setHomeSubTab] = useState('all');
  const [servicesNavOpen, setServicesNavOpen] = useState(true);
  const [selectedServiceSlug, setSelectedServiceSlug] = useState(null);
  const [loading, setLoading] = useState(true);

  // Live real website preview iframe state & ref
  const iframeRef = useRef(null);
  const previewContainerRef = useRef(null);
  const [previewDevice, setPreviewDevice] = useState('desktop');
  const [previewScale, setPreviewScale] = useState(0.48);
  const [previewHeight, setPreviewHeight] = useState(420);
  const [iframeKey, setIframeKey] = useState(0);

  // Data states
  const [queries, setQueries] = useState([]);
  const [settings, setSettings] = useState(null);
  const [services, setServices] = useState([]);
  const [portfolio, setPortfolio] = useState([]);
  const [reviews, setReviews] = useState([]);

  // Local text input buffers for smooth typing (commas, newlines)
  const [marqueeInput, setMarqueeInput] = useState(null);
  const [newKeywordInput, setNewKeywordInput] = useState('');
  const [whyBox1Input, setWhyBox1Input] = useState(null);
  const [whyBox2Input, setWhyBox2Input] = useState(null);

  // Filter states
  const [statusFilter, setStatusFilter] = useState('All');
  const [serviceFilter, setServiceFilter] = useState('All');
  const [portfolioFilter, setPortfolioFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLead, setSelectedLead] = useState(null);

  // Modals
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [editingService, setEditingService] = useState(null);

  const [showPortfolioModal, setShowPortfolioModal] = useState(false);
  const [editingPortfolio, setEditingPortfolio] = useState(null);

  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [editingReview, setEditingReview] = useState(null);

  // Centered custom notification & confirmation modals (replaces browser alert/confirm)
  const [centerNotice, setCenterNotice] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const noticeTimerRef = useRef(null);

  const showNotice = (type, title, message) => {
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    setCenterNotice({ type, title, message });
    if (type === 'success') {
      noticeTimerRef.current = setTimeout(() => {
        setCenterNotice(null);
      }, 3500);
    }
  };

  // Initial Data Fetching
  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [resQueries, resSettings, resServices, resPortfolio, resReviews, resCreds] = await Promise.all([
        fetch('/api/queries').then((r) => r.json()),
        fetch('/api/settings', { cache: 'no-store' }).then((r) => r.json()),
        fetch('/api/services').then((r) => r.json()),
        fetch('/api/portfolio').then((r) => r.json()),
        fetch('/api/reviews').then((r) => r.json()),
        fetch('/api/auth/credentials').then((r) => r.json()).catch(() => ({ success: false })),
      ]);

      if (resCreds && resCreds.success) {
        setAdminUser(resCreds.username || 'admin');
        setAdminCredForm((prev) => ({ ...prev, newUsername: resCreds.username || 'admin' }));
        setAdminCredMeta({
          isCustom: Boolean(resCreds.isCustom),
          source: resCreds.source || 'env',
          updatedAt: resCreds.updatedAt || null,
        });
      }

      if (resQueries.success) setQueries(resQueries.queries || []);
      if (resSettings.success) {
        setSettings(resSettings.settings || {});
        if (resSettings.settings?.home?.marquee) {
          setMarqueeInput(resSettings.settings.home.marquee.join(', '));
        }
        if (resSettings.settings?.home?.why?.box1Items) {
          setWhyBox1Input(resSettings.settings.home.why.box1Items.join('\n'));
        }
        if (resSettings.settings?.home?.why?.box2Items) {
          setWhyBox2Input(resSettings.settings.home.why.box2Items.join('\n'));
        }
      }
      if (resServices.success) setServices(resServices.services || []);
      if (resPortfolio.success) setPortfolio(resPortfolio.portfolio || []);
      if (resReviews.success) setReviews(resReviews.reviews || []);
    } catch (err) {
      console.error('Error fetching admin dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Auto-refresh queries in background so new leads appear without manual reload
  useEffect(() => {
    if (!isAuthenticated) return;

    const refreshQueries = async () => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
      try {
        const res = await fetch('/api/queries', { cache: 'no-store' });
        const data = await res.json();
        if (data.success) {
          setQueries(data.queries || []);
        }
      } catch (err) {
        console.error('Error auto-refreshing queries:', err);
      }
    };

    const intervalId = setInterval(refreshQueries, 10000);
    window.addEventListener('focus', refreshQueries);
    return () => {
      clearInterval(intervalId);
      window.removeEventListener('focus', refreshQueries);
    };
  }, [isAuthenticated]);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setIsAuthenticated(false);
    }
  };

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        if (data.authenticated) {
          setIsAuthenticated(true);
          setAdminUser(data.user || 'admin');
          fetchAllData();
        } else {
          setIsAuthenticated(false);
        }
      } catch (err) {
        console.error('Error verifying admin session:', err);
        setIsAuthenticated(false);
      } finally {
        setAuthChecking(false);
      }
    };
    checkAuth();
  }, []);

  // Compute scale for live preview iframe (rAF-throttled to avoid layout thrash during sidebar collapse)
  useEffect(() => {
    let rafId = 0;
    const computeScale = () => {
      rafId = 0;
      if (previewContainerRef.current) {
        const cw = previewContainerRef.current.clientWidth;
        const next = cw > 0 && previewDevice === 'desktop' ? cw / 1240 : 1;
        setPreviewScale((prev) => (Math.abs(prev - next) < 0.003 ? prev : next));
      }
    };
    const scheduleScale = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(computeScale);
      }
    };
    computeScale();
    const t1 = setTimeout(scheduleScale, 150);
    const t2 = setTimeout(scheduleScale, 450);
    window.addEventListener('resize', scheduleScale, { passive: true });

    let observer = null;
    if (typeof ResizeObserver !== 'undefined' && previewContainerRef.current) {
      observer = new ResizeObserver(scheduleScale);
      observer.observe(previewContainerRef.current);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('resize', scheduleScale);
      if (observer) observer.disconnect();
    };
  }, [previewDevice, activeTab, previewHeight, selectedServiceSlug]);

  // Sync settings to live iframe in real time
  useEffect(() => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      iframeRef.current.contentWindow.postMessage({
        type: 'AR_ADMIN_SYNC',
        hero: settings?.hero,
        home: settings?.home,
        settings,
      }, '*');
    }
  }, [settings]);

  // Auto-scroll iframe when changing sub-tab in Home section
  useEffect(() => {
    if (iframeRef.current && iframeRef.current.contentWindow && (activeTab === 'home' || activeTab === 'hero')) {
      const targetMap = {
        hero: 'home',
        marquee: 'tr',
        services: 'services',
        services_portfolio: 'services',
        limewash: 'limewash',
        why_process: 'why',
        testimonials_contact: 'testimonials',
        faqs: 'faqs',
      };
      if (targetMap[homeSubTab]) {
        iframeRef.current.contentWindow.postMessage({
          type: 'AR_SCROLL_TO',
          target: targetMap[homeSubTab],
        }, '*');
      }
    }
  }, [homeSubTab, activeTab]);

  const handleIframeLoad = () => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      iframeRef.current.contentWindow.postMessage({
        type: 'AR_ADMIN_SYNC',
        hero: settings?.hero,
        home: settings?.home,
        settings,
      }, '*');
      const targetMap = {
        hero: 'home',
        marquee: 'tr',
        services: 'services',
        services_portfolio: 'services',
        limewash: 'limewash',
        why_process: 'why',
        testimonials_contact: 'testimonials',
        faqs: 'faqs',
      };
      if (targetMap[homeSubTab]) {
        setTimeout(() => {
          iframeRef.current?.contentWindow?.postMessage({
            type: 'AR_SCROLL_TO',
            target: targetMap[homeSubTab],
          }, '*');
        }, 400);
      }
    }
  };

  // Update Admin Username & Password handler
  const handleSaveAdminCredentials = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setAdminCredStatus({ error: '', success: '' });

    const cleanUsername = (adminCredForm.newUsername || '').trim();
    if (cleanUsername.length < 3) {
      setAdminCredStatus({ error: 'Username must be at least 3 characters long.', success: '' });
      return;
    }
    if (/\s/.test(cleanUsername)) {
      setAdminCredStatus({ error: 'Username cannot contain spaces.', success: '' });
      return;
    }
    if (!adminCredForm.currentPassword) {
      setAdminCredStatus({ error: 'Please enter your current password to confirm changes.', success: '' });
      return;
    }
    if (adminCredForm.newPassword) {
      if (adminCredForm.newPassword.length < 6) {
        setAdminCredStatus({ error: 'New password must be at least 6 characters.', success: '' });
        return;
      }
      if (adminCredForm.newPassword !== adminCredForm.confirmPassword) {
        setAdminCredStatus({ error: 'New password and confirm password do not match.', success: '' });
        return;
      }
    }

    try {
      setSavingAdminCreds(true);
      const res = await fetch('/api/auth/credentials', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: adminCredForm.currentPassword,
          newUsername: cleanUsername,
          newPassword: adminCredForm.newPassword,
          confirmPassword: adminCredForm.confirmPassword,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setAdminUser(data.username || cleanUsername);
        setAdminCredMeta({
          isCustom: Boolean(data.isCustom),
          source: data.source || 'local',
          updatedAt: data.updatedAt || new Date().toISOString(),
        });
        setAdminCredForm({
          newUsername: data.username || cleanUsername,
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
        setAdminCredStatus({
          error: '',
          success: `Admin credentials updated. Active username: ${data.username || cleanUsername}`,
        });
      } else {
        setAdminCredStatus({ error: data.error || 'Failed to update credentials.', success: '' });
      }
    } catch (err) {
      setAdminCredStatus({ error: err.message || 'Network error updating credentials.', success: '' });
    } finally {
      setSavingAdminCreds(false);
    }
  };

  const [publishConfirm, setPublishConfirm] = useState(null);

  // Save Settings handler
  const handleSaveSettings = (sectionName = 'Settings') => {
    setPublishConfirm({ sectionName });
  };

  const executeSaveSettings = async (sectionName = 'Settings') => {
    setPublishConfirm(null);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (data.success) {
        if (data.settings) {
          setSettings(data.settings);
        }
        showNotice('success', 'Changes Saved', `${sectionName} successfully saved and published live to website!`);
      } else {
        showNotice('error', 'Save Failed', data.error || 'Could not save changes.');
      }
    } catch (err) {
      showNotice('error', 'Error', err.message || 'An unexpected error occurred.');
    }
  };

  // Generic Setting Field Updater
  const updateSettingField = (section, key, value) => {
    setSettings((prev) => ({
      ...prev,
      [section]: {
        ...(prev?.[section] || {}),
        [key]: value,
      },
    }));
  };

  // Home Nested Field Updater (Services, Portfolio, Limewash, Process, Testimonials, Contact)
  const updateHomeNestedField = (subSection, key, value) => {
    setSettings((prev) => ({
      ...prev,
      home: {
        ...(prev?.home || {}),
        [subSection]: {
          ...(prev?.home?.[subSection] || {}),
          [key]: value,
        },
      },
    }));
  };

  // Home Marquee Array Updater
  const updateHomeMarquee = (items) => {
    setSettings((prev) => ({
      ...prev,
      home: {
        ...(prev?.home || {}),
        marquee: items,
      },
    }));
  };

  // Home Why List Updater
  const updateHomeWhyList = (boxKey, items) => {
    setSettings((prev) => ({
      ...prev,
      home: {
        ...(prev?.home || {}),
        why: {
          ...(prev?.home?.why || {}),
          [boxKey]: items,
        },
      },
    }));
  };

  // Home FAQ Handlers
  const updateFaqItem = (index, field, value) => {
    setSettings((prev) => {
      const curFaqs = Array.isArray(prev?.home?.faqs)
        ? [...prev.home.faqs]
        : [
          { q: 'Which areas do you cover?', a: 'Greater London, West London and Surrey, plus up to 30 miles outside the M25.' },
          { q: 'Are you insured and licensed?', a: 'Yes, fully insured and licensed, with a satisfaction guarantee on every job.' },
          { q: 'Do you offer colour advice?', a: 'Yes. Free colour consultations come with every quote.' },
        ];
      curFaqs[index] = { ...curFaqs[index], [field]: value };
      return {
        ...prev,
        home: {
          ...(prev?.home || {}),
          faqs: curFaqs,
        },
      };
    });
  };

  const addFaqItem = () => {
    setSettings((prev) => {
      const curFaqs = Array.isArray(prev?.home?.faqs)
        ? [...prev.home.faqs]
        : [
          { q: 'Which areas do you cover?', a: 'Greater London, West London and Surrey, plus up to 30 miles outside the M25.' },
          { q: 'Are you insured and licensed?', a: 'Yes, fully insured and licensed, with a satisfaction guarantee on every job.' },
          { q: 'Do you offer colour advice?', a: 'Yes. Free colour consultations come with every quote.' },
        ];
      return {
        ...prev,
        home: {
          ...(prev?.home || {}),
          faqs: [...curFaqs, { q: 'New Question?', a: 'Answer to the question goes here.' }],
        },
      };
    });
  };

  const removeFaqItem = (index) => {
    setSettings((prev) => {
      const curFaqs = Array.isArray(prev?.home?.faqs)
        ? [...prev.home.faqs]
        : [
          { q: 'Which areas do you cover?', a: 'Greater London, West London and Surrey, plus up to 30 miles outside the M25.' },
          { q: 'Are you insured and licensed?', a: 'Yes, fully insured and licensed, with a satisfaction guarantee on every job.' },
          { q: 'Do you offer colour advice?', a: 'Yes. Free colour consultations come with every quote.' },
        ];
      curFaqs.splice(index, 1);
      return {
        ...prev,
        home: {
          ...(prev?.home || {}),
          faqs: curFaqs,
        },
      };
    });
  };

  const moveFaqItem = (index, direction) => {
    setSettings((prev) => {
      const curFaqs = Array.isArray(prev?.home?.faqs)
        ? [...prev.home.faqs]
        : [
          { q: 'Which areas do you cover?', a: 'Greater London, West London and Surrey, plus up to 30 miles outside the M25.' },
          { q: 'Are you insured and licensed?', a: 'Yes, fully insured and licensed, with a satisfaction guarantee on every job.' },
          { q: 'Do you offer colour advice?', a: 'Yes. Free colour consultations come with every quote.' },
        ];
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= curFaqs.length) return prev;
      const temp = curFaqs[index];
      curFaqs[index] = curFaqs[targetIndex];
      curFaqs[targetIndex] = temp;
      return {
        ...prev,
        home: {
          ...(prev?.home || {}),
          faqs: curFaqs,
        },
      };
    });
  };

  // Footer Column 2 (Services Links) Helpers
  const DEFAULT_FOOTER_SERVICES = [
    { label: 'Interior Painting', href: '/services/interior-painting' },
    { label: 'Exterior Painting', href: '/services/exterior-painting' },
    { label: 'Limewash Specialist', href: '/services/limewash-specialist' },
    { label: 'Decorative Finishes', href: '/services/decorative-finishes' },
    { label: 'Spray Painting', href: '/services/spray-painting' },
    { label: 'Commercial Painting', href: '/services/commercial-painting' },
  ];

  const getFooterServices = (curSettings) =>
    Array.isArray(curSettings?.footer?.servicesLinks) && curSettings.footer.servicesLinks.length > 0
      ? curSettings.footer.servicesLinks
      : DEFAULT_FOOTER_SERVICES;

  const updateFooterServiceLink = (index, field, value) => {
    setSettings((prev) => {
      const links = [...getFooterServices(prev)];
      links[index] = { ...links[index], [field]: value };
      return {
        ...prev,
        footer: {
          ...(prev?.footer || {}),
          servicesLinks: links,
        },
      };
    });
  };

  const addFooterServiceLink = () => {
    setSettings((prev) => {
      const links = [...getFooterServices(prev), { label: 'New Service', href: '/services' }];
      return {
        ...prev,
        footer: {
          ...(prev?.footer || {}),
          servicesLinks: links,
        },
      };
    });
  };

  const removeFooterServiceLink = (index) => {
    setSettings((prev) => {
      const links = [...getFooterServices(prev)];
      links.splice(index, 1);
      return {
        ...prev,
        footer: {
          ...(prev?.footer || {}),
          servicesLinks: links,
        },
      };
    });
  };

  // Queries status change
  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await fetch('/api/queries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setQueries((prev) => prev.map((q) => (q.id === id || q._id === id ? { ...q, status: newStatus } : q)));
        if (selectedLead && (selectedLead.id === id || selectedLead._id === id)) {
          setSelectedLead((prev) => ({ ...prev, status: newStatus }));
        }
      }
    } catch (err) {
      showNotice('error', 'Update Failed', 'Failed to update status: ' + err.message);
    }
  };

  // Delete Query
  const handleDeleteQuery = (id) => {
    setConfirmDialog({
      title: 'Delete Inquiry',
      message: 'Are you sure you want to delete this inquiry?',
      onConfirm: async () => {
        try {
          const res = await fetch(`/api/queries?id=${id}`, { method: 'DELETE' });
          const data = await res.json();
          if (data.success) {
            setQueries((prev) => prev.filter((q) => q.id !== id && q._id !== id));
            if (selectedLead && (selectedLead.id === id || selectedLead._id === id)) {
              setSelectedLead(null);
            }
            showNotice('success', 'Inquiry Deleted', 'The inquiry has been removed.');
          }
        } catch (err) {
          showNotice('error', 'Delete Failed', 'Delete failed: ' + err.message);
        }
      },
    });
  };

  // Service toggle active
  const handleToggleService = async (svc) => {
    const updated = !svc.active;
    try {
      await fetch('/api/services', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: svc._id || svc.id, slug: svc.slug, active: updated }),
      });
      setServices((prev) => prev.map((s) => (s.slug === svc.slug ? { ...s, active: updated } : s)));
    } catch (err) {
      showNotice('error', 'Update Failed', 'Failed to toggle service: ' + err.message);
    }
  };

  // Save Service (Create or Update)
  const handleSaveService = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const serviceData = {
      title: formData.get('title'),
      slug: formData.get('slug'),
      sub: formData.get('sub'),
      desc: formData.get('desc'),
      kicker: formData.get('kicker'),
      startingPrice: formData.get('startingPrice'),
      heroImage: formData.get('heroImage'),
      features: (formData.get('features') || '').split('\n').filter(Boolean),
      active: formData.get('active') === 'on',
    };

    try {
      if (editingService) {
        await fetch('/api/services', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editingService._id || editingService.id, ...serviceData }),
        });
        setServices((prev) => prev.map((s) => (s.slug === editingService.slug ? { ...s, ...serviceData } : s)));
      } else {
        const res = await fetch('/api/services', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(serviceData),
        });
        const json = await res.json();
        if (json.success) setServices((prev) => [...prev, json.service]);
      }
      setShowServiceModal(false);
      setEditingService(null);
      showNotice('success', 'Service Saved', 'Service changes have been saved live.');
    } catch (err) {
      showNotice('error', 'Save Failed', 'Error saving service: ' + err.message);
    }
  };

  // Delete Service
  const handleDeleteService = (slug) => {
    setConfirmDialog({
      title: 'Delete Service',
      message: 'Are you sure you want to delete this service?',
      onConfirm: async () => {
        try {
          await fetch(`/api/services?slug=${slug}`, { method: 'DELETE' });
          setServices((prev) => prev.filter((s) => s.slug !== slug));
          showNotice('success', 'Service Deleted', 'The service has been removed.');
        } catch (err) {
          showNotice('error', 'Delete Failed', 'Delete failed: ' + err.message);
        }
      },
    });
  };

  // Toggle Portfolio active
  const handleTogglePortfolio = async (prj) => {
    const updated = !prj.active;
    try {
      await fetch('/api/portfolio', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: prj._id || prj.id, active: updated }),
      });
      setPortfolio((prev) => prev.map((p) => ((p._id || p.id) === (prj._id || prj.id) ? { ...p, active: updated } : p)));
    } catch (err) {
      showNotice('error', 'Update Failed', 'Failed: ' + err.message);
    }
  };

  // Save Portfolio project
  const handleSavePortfolio = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const prjData = {
      title: formData.get('title'),
      category: formData.get('category'),
      imgBefore: formData.get('imgBefore'),
      imgAfter: formData.get('imgAfter'),
      location: formData.get('location'),
      editorialNote: formData.get('editorialNote'),
      active: formData.get('active') === 'on',
    };

    try {
      if (editingPortfolio) {
        await fetch('/api/portfolio', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editingPortfolio._id || editingPortfolio.id, ...prjData }),
        });
        setPortfolio((prev) => prev.map((p) => ((p._id || p.id) === (editingPortfolio._id || editingPortfolio.id) ? { ...p, ...prjData } : p)));
      } else {
        const res = await fetch('/api/portfolio', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(prjData),
        });
        const json = await res.json();
        if (json.success) setPortfolio((prev) => [...prev, json.project]);
      }
      setShowPortfolioModal(false);
      setEditingPortfolio(null);
      showNotice('success', 'Project Saved', 'Portfolio project has been saved live.');
    } catch (err) {
      showNotice('error', 'Save Failed', 'Error saving project: ' + err.message);
    }
  };

  // Delete Portfolio
  const handleDeletePortfolio = (id) => {
    setConfirmDialog({
      title: 'Delete Project',
      message: 'Are you sure you want to delete this project?',
      onConfirm: async () => {
        try {
          await fetch(`/api/portfolio?id=${id}`, { method: 'DELETE' });
          setPortfolio((prev) => prev.filter((p) => (p._id || p.id) !== id));
          showNotice('success', 'Project Deleted', 'The portfolio project has been removed.');
        } catch (err) {
          showNotice('error', 'Delete Failed', 'Delete failed: ' + err.message);
        }
      },
    });
  };

  // Toggle Review active
  const handleToggleReview = async (rev) => {
    const updated = !rev.active;
    try {
      await fetch('/api/reviews', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: rev._id || rev.id, active: updated }),
      });
      setReviews((prev) => prev.map((r) => ((r._id || r.id) === (rev._id || rev.id) ? { ...r, active: updated } : r)));
    } catch (err) {
      showNotice('error', 'Update Failed', 'Failed: ' + err.message);
    }
  };

  // Save Review
  const handleSaveReview = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const revData = {
      n: formData.get('n'),
      l: formData.get('l'),
      q: formData.get('q'),
      t: (formData.get('t') || '').split(',').map((x) => x.trim()).filter(Boolean),
      rating: Number(formData.get('rating') || 5),
      verified: formData.get('verified') === 'on',
      active: formData.get('active') === 'on',
    };

    try {
      if (editingReview) {
        await fetch('/api/reviews', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editingReview._id || editingReview.id, ...revData }),
        });
        setReviews((prev) => prev.map((r) => ((r._id || r.id) === (editingReview._id || editingReview.id) ? { ...r, ...revData } : r)));
      } else {
        const res = await fetch('/api/reviews', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(revData),
        });
        const json = await res.json();
        if (json.success) setReviews((prev) => [...prev, json.review]);
      }
      setShowReviewModal(false);
      setEditingReview(null);
      showNotice('success', 'Review Saved', 'Customer review has been saved live.');
    } catch (err) {
      showNotice('error', 'Save Failed', 'Error saving review: ' + err.message);
    }
  };

  // Delete Review
  const handleDeleteReview = (id) => {
    setConfirmDialog({
      title: 'Delete Review',
      message: 'Are you sure you want to delete this review?',
      onConfirm: async () => {
        try {
          await fetch(`/api/reviews?id=${id}`, { method: 'DELETE' });
          setReviews((prev) => prev.filter((r) => (r._id || r.id) !== id));
          showNotice('success', 'Review Deleted', 'The customer review has been removed.');
        } catch (err) {
          showNotice('error', 'Delete Failed', 'Delete failed: ' + err.message);
        }
      },
    });
  };

  // Filter Queries
  const filteredQueries = queries.filter((q) => {
    const matchesStatus = statusFilter === 'All' || q.status === statusFilter;
    const matchesService = serviceFilter === 'All' || q.service?.toLowerCase().includes(serviceFilter.toLowerCase());
    const matchesSearch =
      q.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.phone?.includes(searchQuery) ||
      q.postcode?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.email?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesService && matchesSearch;
  });

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['ID', 'Date', 'Customer Name', 'Phone', 'Email', 'Postcode', 'Service', 'Budget', 'Status', 'Notes'];
    const rows = filteredQueries.map((q) => [
      q.id || q._id,
      q.createdAt ? new Date(q.createdAt).toLocaleDateString() : '',
      `"${(q.name || '').replace(/"/g, '""')}"`,
      `"${q.phone || ''}"`,
      `"${q.email || ''}"`,
      `"${q.postcode || ''}"`,
      `"${(q.service || '').replace(/"/g, '""')}"`,
      `"${(q.budget || '').replace(/"/g, '""')}"`,
      `"${q.status || 'New'}"`,
      `"${(q.notes || '').replace(/"/g, '""')}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `ar-matt-gloss-leads-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Status Badge Colors (Editorial Sage & Neutral Theme)
  const getStatusBadge = (st) => {
    switch (st) {
      case 'New':
        return { bg: '#EDF1EF', text: '#12251F', border: '#D5DDD9', dot: '#12251F' };
      case 'Contacted':
        return { bg: '#E5EDF5', text: '#244A73', border: '#C9D8EA', dot: '#244A73' };
      case 'Quote Sent':
        return { bg: '#EFEAF4', text: '#4C336E', border: '#DDD3EA', dot: '#4C336E' };
      case 'Booked':
        return { bg: '#E2EFE7', text: '#1D5C3A', border: '#C4DFCE', dot: '#1D5C3A' };
      default:
        return { bg: '#F4F5F4', text: '#787878', border: '#E5E7EB', dot: '#787878' };
    }
  };

  // Metric counts
  const totalLeads = queries.length;
  const newLeads = queries.filter((q) => q.status === 'New').length;
  const contactedLeads = queries.filter((q) => q.status === 'Contacted').length;
  const bookedLeads = queries.filter((q) => q.status === 'Booked').length;
  const activeServicesCount = services.filter((s) => s.active).length;
  const activePortfolioCount = portfolio.filter((p) => p.active).length;
  const totalReviewsCount = reviews.length;

  const primaryNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'inquiries', label: 'Inquiries & Leads', icon: Inbox, badge: newLeads },
    { id: 'reviews', label: 'Customer Reviews', icon: Star, count: reviews.length },
  ];

  const serviceSubPages = [
    { slug: 'interior-painting', label: 'Interior Painting', href: '/services/interior-painting' },
    { slug: 'exterior-painting', label: 'Exterior Painting', href: '/services/exterior-painting' },
    { slug: 'limewash-specialist', label: 'Limewash Specialist', href: '/services/limewash-specialist' },
    { slug: 'decorative-finishes', label: 'Decorative Finishes', href: '/services/decorative-finishes' },
    { slug: 'spray-painting', label: 'Spray Painting', href: '/services/spray-painting' },
    { slug: 'commercial-painting', label: 'Commercial Painting', href: '/services/commercial-painting' },
  ];

  const pageNavItems = [
    { id: 'home', label: 'Home Manager', icon: HomeIcon },
    { id: 'services', label: 'Services Manager', icon: Paintbrush },
    { id: 'portfolio', label: 'Portfolio Manager', icon: ImageIcon },
    { id: 'limewash', label: 'Limewash Manager', icon: Sparkles },
    { id: 'footer', label: 'Footer Manager', icon: PanelBottom },
    { id: 'settings', label: 'Contact Manager', icon: Settings },
    { id: 'admin-manager', label: 'Admin Manager', icon: Shield },
  ];

  const renderLiveBrowserPreview = ({ path = '/', previewTitle = 'Live Website Preview', actionLabel, onAction }) => (
    <div className="ar-preview-sticky" style={{ position: 'sticky', top: '84px', display: 'flex', flexDirection: 'column', gap: '12px', minWidth: 0 }}>
      {/* Mockup Toolbar Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#8F9C95', display: 'inline-block', boxShadow: '0 0 8px #8F9C95' }}></span>
          <span style={{ fontSize: '0.84rem', fontWeight: 800, color: '#505050' }}>Real Website Live Preview</span>
          <span style={{ background: '#EDF1EF', color: '#12251F', fontSize: '0.68rem', fontWeight: 800, padding: '2px 8px', borderRadius: '10px', border: '1px solid #D5DDD9' }}>
            1:1 ASALI PREVIEW
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', background: '#e2e8f0', padding: '2px', borderRadius: '8px' }}>
            <button
              type="button"
              onClick={() => setPreviewDevice('desktop')}
              style={{
                padding: '4px 10px',
                borderRadius: '6px',
                border: 'none',
                background: previewDevice === 'desktop' ? '#ffffff' : 'transparent',
                color: previewDevice === 'desktop' ? '#0f172a' : '#64748b',
                fontSize: '0.74rem',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: previewDevice === 'desktop' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
              }}
            >
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setPreviewDevice('mobile')}
              style={{
                padding: '4px 10px',
                borderRadius: '6px',
                border: 'none',
                background: previewDevice === 'mobile' ? '#ffffff' : 'transparent',
                color: previewDevice === 'mobile' ? '#0f172a' : '#64748b',
                fontSize: '0.74rem',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: previewDevice === 'mobile' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
              }}
            >
              Mobile
            </button>
          </div>

          <div style={{ display: 'flex', background: '#e2e8f0', padding: '2px', borderRadius: '8px' }}>
            <button
              type="button"
              onClick={() => setPreviewHeight(420)}
              title="Compact View (420px)"
              style={{
                padding: '4px 8px',
                borderRadius: '6px',
                border: 'none',
                background: previewHeight === 420 ? '#ffffff' : 'transparent',
                color: previewHeight === 420 ? '#0f172a' : '#64748b',
                fontSize: '0.72rem',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: previewHeight === 420 ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
              }}
            >
              Compact
            </button>
            <button
              type="button"
              onClick={() => setPreviewHeight(560)}
              title="Large View (560px)"
              style={{
                padding: '4px 8px',
                borderRadius: '6px',
                border: 'none',
                background: previewHeight === 560 ? '#ffffff' : 'transparent',
                color: previewHeight === 560 ? '#0f172a' : '#64748b',
                fontSize: '0.72rem',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: previewHeight === 560 ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
              }}
            >
              Large
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIframeKey((k) => k + 1)}
            title="Reload Preview Frame"
            style={{ padding: '5px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#475569', fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer' }}
          >
            ↻
          </button>

          <a
            href={path}
            target="_blank"
            rel="noopener noreferrer"
            style={{ fontSize: '0.74rem', background: '#0f172a', color: '#ffffff', padding: '5px 12px', borderRadius: '6px', textDecoration: 'none', fontWeight: 700 }}
          >
            ↗ Full Screen
          </a>
        </div>
      </div>

      {/* Real Browser Mockup Window */}
      <div style={{ background: '#0f172a', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 16px 48px rgba(0,0,0,0.22)', border: '1px solid #334155', display: 'flex', flexDirection: 'column' }}>
        <div style={{ background: '#1e293b', padding: '10px 16px', display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid #334155' }}>
          <div style={{ display: 'flex', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444', display: 'inline-block' }}></span>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#f59e0b', display: 'inline-block' }}></span>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }}></span>
          </div>
          <div style={{ flex: 1, minWidth: 0, background: '#0f172a', borderRadius: '6px', padding: '4px 10px', fontSize: '0.72rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '6px', overflow: 'hidden' }}>
            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{`https://ar-mattandgloss-decorators.com${path}`}</span>
          </div>
          <span style={{ fontSize: '0.68rem', color: '#94a3b8', fontWeight: 700 }}>
            {previewDevice === 'desktop' ? 'DESKTOP 1240px' : 'MOBILE 375px'}
          </span>
        </div>

        <div
          ref={previewContainerRef}
          style={{
            position: 'relative',
            width: '100%',
            height: `${previewHeight}px`,
            overflow: 'hidden',
            background: previewDevice === 'desktop' ? '#ffffff' : '#0f172a',
            display: previewDevice === 'desktop' ? 'block' : 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          {previewDevice === 'desktop' ? (
            <iframe
              key={`${path}-desktop-${iframeKey}`}
              ref={iframeRef}
              src={path}
              onLoad={handleIframeLoad}
              title={`${previewTitle} Desktop`}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '1240px',
                height: `${Math.round(previewHeight / (previewScale || 0.4))}px`,
                border: 'none',
                transform: `scale(${previewScale || 0.4})`,
                transformOrigin: 'top left',
                background: '#ffffff',
              }}
            />
          ) : (
            <div
              style={{
                width: '230px',
                height: `${Math.min(previewHeight - 20, 380)}px`,
                boxSizing: 'border-box',
                borderRadius: '26px',
                overflow: 'hidden',
                border: '7px solid #334155',
                boxShadow: '0 16px 40px rgba(0,0,0,0.5)',
                background: '#ffffff',
                position: 'relative',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: '4px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: '38px',
                  height: '3px',
                  background: '#334155',
                  borderRadius: '3px',
                  zIndex: 10,
                }}
              />
              <iframe
                key={`${path}-mobile-${iframeKey}`}
                ref={iframeRef}
                src={path}
                onLoad={handleIframeLoad}
                title={`${previewTitle} Mobile`}
                style={{
                  width: '375px',
                  height: `${Math.round((Math.min(previewHeight - 20, 380) - 14) / (216 / 375))}px`,
                  border: 'none',
                  transform: `scale(${216 / 375})`,
                  transformOrigin: 'top left',
                  background: '#ffffff',
                }}
              />
            </div>
          )}
        </div>
      </div>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          style={{ width: '100%', padding: '12px', borderRadius: '10px', background: '#8F9C95', color: '#ffffff', fontWeight: 800, border: 'none', cursor: 'pointer', fontSize: '0.9rem', boxShadow: '0 4px 12px rgba(143, 156, 149, 0.25)' }}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );

  if (authChecking) {
    return (
      <div
        style={{
          height: '100vh',
          width: '100vw',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(180deg, #F9F9F9 0%, #F4F5F4 100%)',
          color: '#505050',
          fontFamily: "'Poppins', system-ui, sans-serif",
        }}
      >
        <div
          style={{
            width: '54px',
            height: '54px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, #8F9C95 0%, #78857E 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 900,
            fontSize: '1.4rem',
            color: '#ffffff',
            boxShadow: '0 8px 24px rgba(143, 156, 149, 0.35)',
            marginBottom: '18px',
          }}
        >
          AR
        </div>
        <div style={{ fontSize: '1rem', fontWeight: 700, color: '#222222', letterSpacing: '0.02em' }}>
          Verifying administrator credentials...
        </div>
        <div style={{ fontSize: '0.78rem', color: '#787878', marginTop: '6px' }}>
          AR Matt &amp; Gloss Decorators Portal
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <AdminLogin
        onLoginSuccess={(user) => {
          setIsAuthenticated(true);
          setAdminUser(user || 'admin');
          fetchAllData();
        }}
      />
    );
  }

  return (
    <div className="ar-admin-root">
      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="ar-sidebar-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* 1. Left Sidebar Navigation (Light Grey / Off-White, Collapsible) */}
      <aside className={`ar-sidebar ${sidebarCollapsed ? 'collapsed' : ''} ${mobileMenuOpen ? 'open' : ''}`}>
        {/* Brand Header */}
        <div className="ar-sidebar-brand">
          <div className="ar-sidebar-logo">AR</div>
          {!sidebarCollapsed && (
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="ar-sidebar-title">AR Admin Hub</div>
              <div className="ar-sidebar-subtitle">MATT &amp; GLOSS</div>
            </div>
          )}
          <button
            type="button"
            className="ar-sidebar-collapse-btn"
            onClick={() => setSidebarCollapsed((prev) => !prev)}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
          {mobileMenuOpen && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation"
              style={{
                background: 'transparent',
                border: 'none',
                color: '#505050',
                cursor: 'pointer',
                padding: '4px',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Sidebar Nav Items */}
        <nav className="ar-nav-list admin-sidebar-nav" aria-label="Main Navigation">
          {primaryNavItems.map((item) => {
            const isActive = activeTab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                title={sidebarCollapsed ? item.label : undefined}
                className={`ar-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
              >
                <Icon size={18} />
                {!sidebarCollapsed && (
                  <>
                    <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.label}
                    </span>
                    {item.badge > 0 && (
                      <span className="ar-nav-badge">{item.badge}</span>
                    )}
                    {item.count !== undefined && !item.badge && (
                      <span className="ar-nav-badge">{item.count}</span>
                    )}
                  </>
                )}
              </button>
            );
          })}

          {sidebarCollapsed ? (
            <div className="ar-nav-section-divider" aria-hidden="true" />
          ) : (
            <div className="ar-nav-section-label">
              <span>WEBSITE CONTENT</span>
            </div>
          )}

          {pageNavItems.map((item) => {
            const isServices = item.id === 'services';
            const isActive = isServices
              ? activeTab === 'services' && !selectedServiceSlug
              : activeTab === item.id;
            const Icon = item.icon;
            return (
              <React.Fragment key={item.id}>
                <button
                  type="button"
                  title={sidebarCollapsed ? item.label : undefined}
                  className={`ar-nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => {
                    if (isServices) {
                      if (activeTab === 'services' && !selectedServiceSlug) {
                        setServicesNavOpen((o) => !o);
                      } else {
                        setActiveTab('services');
                        setSelectedServiceSlug(null);
                        setServicesNavOpen(true);
                      }
                    } else {
                      setActiveTab(item.id);
                    }
                    setMobileMenuOpen(false);
                  }}
                >
                  <Icon size={18} />
                  {!sidebarCollapsed && (
                    <>
                      <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {item.label}
                      </span>
                      {isServices && (
                        <ChevronDown
                          size={15}
                          onClick={(e) => {
                            e.stopPropagation();
                            setServicesNavOpen((o) => !o);
                          }}
                          style={{
                            transition: 'transform 0.2s ease',
                            transform: servicesNavOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
                          }}
                        />
                      )}
                    </>
                  )}
                </button>
                {isServices && servicesNavOpen && !sidebarCollapsed && (
                  <div className="ar-nav-sublist">
                    {serviceSubPages.map((sub) => {
                      const isSubActive = activeTab === 'services' && selectedServiceSlug === sub.slug;
                      return (
                        <button
                          key={sub.slug}
                          type="button"
                          className={`ar-nav-subitem ${isSubActive ? 'active' : ''}`}
                          onClick={() => {
                            setActiveTab('services');
                            setSelectedServiceSlug(sub.slug);
                            setMobileMenuOpen(false);
                          }}
                        >
                          <span style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1 }}>
                            <span className="ar-nav-subitem-dot" aria-hidden="true" />
                            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {sub.label}
                            </span>
                          </span>
                          <ChevronRight size={13} style={{ flexShrink: 0, opacity: isSubActive ? 0.9 : 0.4 }} />
                        </button>
                      );
                    })}
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </nav>

        {/* Sidebar Footer: Sign Out */}
        <div className="ar-sidebar-footer">
          <button
            type="button"
            onClick={handleLogout}
            className="ar-btn-signout"
            title={sidebarCollapsed ? 'Sign Out' : undefined}
            aria-label="Sign out"
          >
            <LogOut size={14} />
            {!sidebarCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* 2. Main Workspace */}
      <main className="ar-main-area">
        {/* Top Header Row */}
        <header className="ar-top-header admin-topbar">
          <div className="ar-header-top-row">
            <button
              type="button"
              className="ar-mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open mobile navigation menu"
              style={{
                display: 'none',
                background: '#FFFFFF',
                border: '1px solid #E5E7EB',
                borderRadius: '10px',
                width: '44px',
                height: '44px',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#505050',
              }}
            >
              <Menu size={20} />
            </button>

            <div className="ar-header-left">
              <span className="ar-date-label">
                {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
              <h1 className="ar-h1">
                {activeTab === 'dashboard' && 'Dashboard'}
                {activeTab === 'inquiries' && 'Inquiries & Leads'}
                {activeTab === 'services' && (selectedServiceSlug ? `Services Manager — ${serviceSubPages.find((sp) => sp.slug === selectedServiceSlug)?.label || ''}` : 'Services Manager')}
                {activeTab === 'portfolio' && 'Portfolio Manager'}
                {activeTab === 'reviews' && 'Customer Reviews'}
                {(activeTab === 'home' || activeTab === 'hero') && 'Home Page Manager'}
                {activeTab === 'limewash' && 'Limewash Manager'}
                {activeTab === 'footer' && 'Footer Manager'}
                {activeTab === 'settings' && 'Contact Manager'}
                {activeTab === 'admin-manager' && 'Admin Manager'}
              </h1>
            </div>
          </div>

          <div className="ar-header-right">
            <div className="ar-search-wrapper">
              <Search size={16} className="ar-search-icon" />
              <input
                type="text"
                placeholder="Search leads, services..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="ar-search-input"
                aria-label="Search"
              />
            </div>

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="ar-btn ar-btn-secondary"
            >
              <ExternalLink size={15} />
              <span>View Live Site</span>
            </a>

            {activeTab === 'dashboard' && (
              <button
                type="button"
                onClick={handleExportCSV}
                className="ar-btn ar-btn-primary"
              >
                <Download size={15} />
                <span>Export CSV</span>
              </button>
            )}
            {activeTab === 'inquiries' && (
              <button
                type="button"
                onClick={handleExportCSV}
                className="ar-btn ar-btn-primary"
              >
                <Download size={15} />
                <span>Export Filtered CSV</span>
              </button>
            )}
            {activeTab === 'services' && (
              <button
                type="button"
                onClick={() => { setEditingService(null); setShowServiceModal(true); }}
                className="ar-btn ar-btn-primary"
              >
                <Plus size={16} />
                <span>Add Service</span>
              </button>
            )}
            {activeTab === 'portfolio' && (
              <button
                type="button"
                onClick={() => { setEditingPortfolio(null); setShowPortfolioModal(true); }}
                className="ar-btn ar-btn-primary"
              >
                <Plus size={16} />
                <span>Add Portfolio Project</span>
              </button>
            )}
            {activeTab === 'reviews' && (
              <button
                type="button"
                onClick={() => { setEditingReview(null); setReviewRating(5); setShowReviewModal(true); }}
                className="ar-btn ar-btn-primary"
              >
                <Plus size={16} />
                <span>Add Review</span>
              </button>
            )}
            {(activeTab === 'home' || activeTab === 'hero') && (
              <button
                type="button"
                onClick={() => handleSaveSettings('Home Page')}
                className="ar-btn ar-btn-primary"
              >
                <span>Save Home Manager</span>
              </button>
            )}
            {activeTab === 'limewash' && (
              <a
                href="/services/limewash-specialist"
                target="_blank"
                rel="noopener noreferrer"
                className="ar-btn ar-btn-primary"
                style={{ textDecoration: 'none' }}
              >
                <ExternalLink size={15} />
                <span>Open Live Page</span>
              </a>
            )}
            {activeTab === 'footer' && (
              <button
                type="button"
                onClick={() => handleSaveSettings('Footer')}
                className="ar-btn ar-btn-primary"
              >
                <span>Save Footer Changes</span>
              </button>
            )}
            {activeTab === 'settings' && (
              <button
                type="button"
                onClick={() => handleSaveSettings('Site Settings')}
                className="ar-btn ar-btn-primary"
              >
                <span>Save Site Settings</span>
              </button>
            )}
          </div>
        </header>

        {/* ========================================================= */}
        {/* TAB 1: DASHBOARD OVERVIEW                                 */}
        {/* ========================================================= */}
        {activeTab === 'dashboard' && (
          <div className="ar-page-content">
            {/* Light Editorial Hero Banner */}
            <div className="ar-hero-banner">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <span className="ar-hero-badge">AR LUXURY CMS</span>
                  <span style={{ fontSize: '0.78rem', color: '#787878', fontWeight: 600 }}>Live Synchronized</span>
                </div>
                <h2 style={{ margin: '0 0 6px', fontSize: '1.5rem', fontWeight: 800, color: '#222222', letterSpacing: '-0.02em' }}>
                  AR Matt &amp; Gloss Decorators
                </h2>
                <p style={{ margin: 0, fontSize: '0.88rem', color: '#787878', maxWidth: '620px', lineHeight: '1.5' }}>
                  Real-time business management hub. Monitor customer quote requests, update portfolio before/after galleries, and manage public website content seamlessly.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="ar-btn ar-btn-outline-dark"
                >
                  <Download size={15} />
                  <span>Export CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('inquiries')}
                  className="ar-btn ar-btn-primary"
                >
                  <Inbox size={15} />
                  <span>View Leads ({totalLeads})</span>
                </button>
              </div>
            </div>

            {/* Quick Actions Row */}
            <div className="ar-quick-actions-bar">
              <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#222222', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Quick Actions:
              </span>
              <button
                type="button"
                onClick={() => { setEditingService(null); setShowServiceModal(true); }}
                className="ar-quick-action-btn"
              >
                <Paintbrush size={15} style={{ color: '#8F9C95' }} />
                <span>Add Service</span>
              </button>
              <button
                type="button"
                onClick={() => { setEditingPortfolio(null); setShowPortfolioModal(true); }}
                className="ar-quick-action-btn"
              >
                <ImageIcon size={15} style={{ color: '#78857E' }} />
                <span>Add Portfolio Project</span>
              </button>
              <button
                type="button"
                onClick={() => { setEditingReview(null); setReviewRating(5); setShowReviewModal(true); }}
                className="ar-quick-action-btn"
              >
                <Star size={15} style={{ color: '#505050' }} />
                <span>Add Review</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('home')}
                className="ar-quick-action-btn"
              >
                <HomeIcon size={15} style={{ color: '#12251F' }} />
                <span>Edit Home Section</span>
              </button>
            </div>

            {/* 6 KPI Cards in One Row */}
            <div className="ar-kpi-grid">
              {/* Card 1: New Leads */}
              <div className="ar-kpi-card">
                <span className="ar-label">New Leads</span>
                <div className="ar-kpi-num">{newLeads}</div>
                <div className="ar-kpi-sub">Awaiting response</div>
              </div>

              {/* Card 2: Total Leads */}
              <div className="ar-kpi-card">
                <span className="ar-label">Total Leads</span>
                <div className="ar-kpi-num">{totalLeads}</div>
                <div className="ar-kpi-sub">Total inquiries received</div>
              </div>

              {/* Card 3: Booked Jobs */}
              <div className="ar-kpi-card">
                <span className="ar-label">Booked Jobs</span>
                <div className="ar-kpi-num">{bookedLeads}</div>
                <div className="ar-kpi-sub">Confirmed decorating</div>
              </div>

              {/* Card 4: Services */}
              <div className="ar-kpi-card">
                <span className="ar-label">Services</span>
                <div className="ar-kpi-num">{activeServicesCount}</div>
                <div className="ar-kpi-sub">Live on website</div>
              </div>

              {/* Card 5: Portfolio */}
              <div className="ar-kpi-card">
                <span className="ar-label">Portfolio</span>
                <div className="ar-kpi-num">{activePortfolioCount}</div>
                <div className="ar-kpi-sub">Case studies live</div>
              </div>

              {/* Card 6: Rating */}
              <div className="ar-kpi-card">
                <span className="ar-label">Rating</span>
                <div className="ar-kpi-num">4.9</div>
                <div className="ar-kpi-sub">{totalReviewsCount} Client reviews</div>
              </div>
            </div>

            {/* Two-Column Activity & Appointments Row */}
            <div className="ar-activity-grid">
              {/* Left Column: Inquiries this week bar chart */}
              <div className="ar-card" style={{ padding: '24px 28px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
                  <div>
                    <h3 style={{ margin: '0 0 4px', fontSize: '1.05rem', fontWeight: 800, color: '#505050' }}>
                      Inquiries this week
                    </h3>
                    <p style={{ margin: 0, fontSize: '0.82rem', color: '#787878' }}>
                      Daily volume of decorating inquiries received over the last 7 days
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '14px', fontSize: '0.75rem', fontWeight: 700 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#787878' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#E3A21A' }}></span>
                      1-2 Low
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#787878' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#3B82F6' }}></span>
                      3-4 Moderate
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#787878' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#1B1A17' }}></span>
                      Peak Day
                    </span>
                  </div>
                </div>

                {/* 7-Day Rounded Bars */}
                <div className="ar-chart-7day" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '12px', textAlign: 'center' }}>
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, idx) => {
                    const counts = [1, 2, 1, 3, 5, 2, 1];
                    const maxCount = 5;
                    const c = counts[idx];
                    const heightPct = Math.round((c / maxCount) * 85) + 15;
                    const isPeak = c === maxCount;
                    const barClass = isPeak
                      ? 'ar-chart-bar ar-chart-bar-peak'
                      : c >= 3
                        ? 'ar-chart-bar ar-chart-bar-mid'
                        : 'ar-chart-bar ar-chart-bar-low';

                    return (
                      <div key={day} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                        <div className="ar-chart-bar-container">
                          <div
                            className={barClass}
                            style={{ height: `${heightPct}%` }}
                          >
                            {c}
                          </div>
                        </div>
                        <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#787878' }}>
                          {day}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Upcoming Appointments */}
              <div className="ar-card" style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <div>
                      <h3 style={{ margin: '0 0 4px', fontSize: '1.05rem', fontWeight: 800, color: '#505050' }}>
                        Upcoming appointments
                      </h3>
                      <p style={{ margin: 0, fontSize: '0.82rem', color: '#787878' }}>
                        Scheduled consultations &amp; site surveys
                      </p>
                    </div>
                    <Calendar size={18} style={{ color: '#8F9C95' }} />
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {queries
                      .filter((q) => q.status === 'Booked' || q.status === 'Contacted')
                      .slice(0, 3)
                      .map((apt, aIdx) => {
                        const aptDate = apt.createdAt ? new Date(apt.createdAt) : new Date();
                        const month = aptDate.toLocaleDateString('en-GB', { month: 'short' });
                        const day = aptDate.getDate();
                        const badge = getStatusBadge(apt.status);

                        return (
                          <div key={apt.id || apt._id || aIdx} className="ar-apt-item">
                            <div className="ar-date-badge">
                              <span className="ar-date-badge-month">{month}</span>
                              <span className="ar-date-badge-day">{day}</span>
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontWeight: 800, color: '#505050', fontSize: '0.88rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {apt.name}
                              </div>
                              <div style={{ fontSize: '0.78rem', color: '#787878', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {apt.service || 'Painting & Decorating'}
                              </div>
                            </div>
                            <span
                              className="ar-pill"
                              style={{ background: badge.bg, color: badge.text }}
                            >
                              {apt.status}
                            </span>
                          </div>
                        );
                      })}

                    {queries.filter((q) => q.status === 'Booked' || q.status === 'Contacted').length === 0 && (
                      <div style={{ padding: '24px 0', textAlign: 'center', color: '#787878', fontSize: '0.86rem' }}>
                        No upcoming site visits scheduled today.
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('inquiries')}
                  className="ar-btn ar-btn-secondary"
                  style={{ width: '100%', marginTop: '16px' }}
                >
                  <Clock size={15} />
                  <span>Set available time slots</span>
                </button>
              </div>
            </div>

            {/* Recent Inquiries Table */}
            <div className="ar-card" style={{ overflow: 'hidden' }}>
              <div style={{ padding: '20px 24px', borderBottom: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <h3 style={{ margin: '0 0 2px', fontSize: '1.05rem', fontWeight: 800, color: '#505050' }}>
                    Recent inquiries
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.8rem', color: '#787878' }}>
                    Latest quote requests submitted by website visitors
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('inquiries')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#222222',
                    fontWeight: 800,
                    fontSize: '0.84rem',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <span>View All Inquiries</span>
                  <ArrowUpRight size={15} />
                </button>
              </div>

              <div className="ar-table-container">
                <table className="ar-table">
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Contact</th>
                      <th>Service / Budget</th>
                      <th>Postcode</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {queries.slice(0, 5).map((q) => {
                      const badge = getStatusBadge(q.status);
                      return (
                        <tr key={q.id || q._id}>
                          <td data-label="Customer">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div
                                style={{
                                  width: '34px',
                                  height: '34px',
                                  borderRadius: '50%',
                                  background: '#F4F5F4',
                                  color: '#505050',
                                  border: '1px solid #E5E7EB',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontWeight: 800,
                                  fontSize: '0.82rem',
                                }}
                              >
                                {(q.name || 'C')[0]}
                              </div>
                              <div>
                                <div style={{ fontWeight: 800, color: '#505050' }}>{q.name}</div>
                                <div style={{ fontSize: '0.75rem', color: '#787878' }}>
                                  {q.createdAt ? new Date(q.createdAt).toLocaleDateString('en-GB') : 'Recent'}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td data-label="Contact" style={{ color: '#505050', fontSize: '0.82rem' }}>
                            <div>{q.phone || '—'}</div>
                            <div style={{ color: '#787878' }}>{q.email || '—'}</div>
                          </td>
                          <td data-label="Service / Budget">
                            <div style={{ fontWeight: 700, color: '#505050', fontSize: '0.84rem' }}>
                              {q.service || 'General Painting'}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: '#787878' }}>
                              {q.budget || 'Custom estimate'}
                            </div>
                          </td>
                          <td data-label="Postcode" style={{ color: '#787878', fontSize: '0.84rem', fontWeight: 600 }}>
                            {q.postcode || '—'}
                          </td>
                          <td data-label="Status">
                            <span
                              className="ar-pill"
                              style={{ background: badge.bg, color: badge.text }}
                            >
                              {q.status || 'New'}
                            </span>
                          </td>
                          <td data-label="Actions" style={{ textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                              <button
                                type="button"
                                onClick={() => setSelectedLead(q)}
                                className="ar-btn ar-btn-secondary"
                                style={{ minHeight: '34px', height: '34px', padding: '0 12px', fontSize: '0.78rem' }}
                                aria-label={`View inquiry from ${q.name}`}
                              >
                                <Eye size={14} />
                                <span>View</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteQuery(q.id || q._id)}
                                className="ar-btn"
                                style={{
                                  minHeight: '34px',
                                  height: '34px',
                                  padding: '0 10px',
                                  background: 'transparent',
                                  border: '1px solid #E5E7EB',
                                  color: '#EF4444',
                                }}
                                aria-label={`Delete inquiry from ${q.name}`}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {queries.length === 0 && (
                  <div className="ar-empty-state">
                    <div className="ar-empty-icon">
                      <Inbox size={22} />
                    </div>
                    <div style={{ fontWeight: 800, color: '#505050' }}>No inquiries yet</div>
                    <div style={{ fontSize: '0.82rem', maxWidth: '320px' }}>
                      Customer inquiries submitted through your website will appear here in real time.
                    </div>
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: INQUIRIES & LEADS MANAGER                          */}
        {/* ========================================================= */}
        {activeTab === 'inquiries' && (
          <div className="ar-tab-pad" style={{ padding: '32px 36px', display: 'flex', flexDirection: 'column', gap: '22px' }}>

            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
              <div>
                <h2 style={{ margin: '0 0 4px', fontSize: '1.35rem', fontWeight: 800, color: '#505050' }}>Inquiries &amp; Customer Leads</h2>
                <p style={{ margin: 0, fontSize: '0.85rem', color: '#787878' }}>
                  Total of {queries.length} inquiries captured. Manage follow-ups, statuses, and contact details.
                </p>
              </div>
              <button
                onClick={handleExportCSV}
                style={{ padding: '10px 18px', borderRadius: '8px', background: '#ffffff', color: '#505050', border: '1px solid #E5E7EB', fontSize: '0.84rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                📥 Export Filtered CSV
              </button>
            </div>

            {/* Filter Pills */}
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {['All', 'New', 'Contacted', 'Quote Sent', 'Booked'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  style={{
                    padding: '8px 18px',
                    borderRadius: '24px',
                    border: '1px solid',
                    borderColor: statusFilter === st ? '#8F9C95' : '#E5E7EB',
                    background: statusFilter === st ? '#8F9C95' : '#ffffff',
                    color: statusFilter === st ? '#ffffff' : '#505050',
                    fontSize: '0.82rem',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  {st === 'All' ? 'All Inquiries' : st}
                </button>
              ))}
            </div>

            {/* Search Bar & Dropdown */}
            <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
              <input
                type="text"
                placeholder="🔍 Search by customer name, phone, email, or postcode..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ flex: '1 1 220px', minWidth: 0, padding: '11px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#ffffff', fontSize: '0.88rem' }}
              />
              <select
                value={serviceFilter}
                onChange={(e) => setServiceFilter(e.target.value)}
                style={{ padding: '11px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#ffffff', fontSize: '0.88rem', fontWeight: 600, color: '#334155' }}
              >
                <option value="All">All Services</option>
                <option value="Interior">Interior Painting</option>
                <option value="Exterior">Exterior Painting</option>
                <option value="Limewash">Limewash Specialist</option>
                <option value="Decorative">Decorative Finishes</option>
                <option value="Cabinet">Spray Painting</option>
                <option value="Commercial">Commercial Painting</option>
              </select>
            </div>

            {/* Inquiries Table */}
            <div className="ar-table-container" style={{ background: '#ffffff', borderRadius: '14px', border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
              <table className="ar-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.86rem' }}>
                <thead>
                  <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#64748b', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase' }}>
                    <th style={{ padding: '14px 20px' }}>Customer</th>
                    <th style={{ padding: '14px 16px' }}>Phone</th>
                    <th style={{ padding: '14px 16px' }}>Service / Budget</th>
                    <th style={{ padding: '14px 16px' }}>Postcode</th>
                    <th style={{ padding: '14px 16px' }}>Status</th>
                    <th style={{ padding: '14px 20px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredQueries.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
                        No inquiries match your current filters.
                      </td>
                    </tr>
                  ) : (
                    filteredQueries.map((q) => {
                      const badge = getStatusBadge(q.status);
                      return (
                        <tr key={q.id || q._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td data-label="Customer" style={{ padding: '16px 20px' }}>
                            <div style={{ fontWeight: 800, color: '#505050' }}>{q.name}</div>
                            <div style={{ fontSize: '0.75rem', color: '#787878' }}>{q.email || 'No email provided'}</div>
                          </td>
                          <td data-label="Phone" style={{ padding: '16px 16px', color: '#505050', fontWeight: 600 }}>
                            <a href={`tel:${q.phone}`} style={{ color: '#12251F', textDecoration: 'none' }}>
                              {q.phone}
                            </a>
                          </td>
                          <td data-label="Service / Budget" style={{ padding: '16px 16px' }}>
                            <div style={{ fontWeight: 700, color: '#505050' }}>{q.service || 'Painting'}</div>
                            <div style={{ fontSize: '0.75rem', color: '#787878', fontWeight: 700 }}>{q.budget || 'Custom Quote'}</div>
                          </td>
                          <td data-label="Postcode" style={{ padding: '16px 16px', color: '#475569', fontWeight: 600 }}>
                            {q.postcode || '—'}
                          </td>
                          <td data-label="Status" style={{ padding: '16px 16px' }}>
                            <select
                              value={q.status || 'New'}
                              onChange={(e) => handleStatusChange(q.id || q._id, e.target.value)}
                              style={{ padding: '5px 10px', borderRadius: '8px', border: `1px solid ${badge.border}`, background: badge.bg, color: badge.text, fontWeight: 800, fontSize: '0.78rem', cursor: 'pointer' }}
                            >
                              <option value="New">● New</option>
                              <option value="Contacted">● Contacted</option>
                              <option value="Quote Sent">● Quote Sent</option>
                              <option value="Booked">● Booked</option>
                            </select>
                          </td>
                          <td data-label="Actions" style={{ padding: '16px 20px', textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', gap: '8px' }}>
                              <button
                                onClick={() => setSelectedLead(q)}
                                style={{ padding: '6px 12px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', cursor: 'pointer', fontWeight: 700, fontSize: '0.8rem' }}
                              >
                                👁️ View
                              </button>
                              <button
                                onClick={() => handleDeleteQuery(q.id || q._id)}
                                style={{ padding: '6px 10px', borderRadius: '6px', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', cursor: 'pointer', fontSize: '0.8rem' }}
                              >
                                🗑️
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: SERVICES CATALOG & SUB-PAGE MANAGERS               */}
        {/* ========================================================= */}
        {activeTab === 'services' && (
          <div className="ar-tab-pad" style={{ padding: '28px 36px', display: 'flex', flexDirection: 'column', gap: '22px' }}>

            {selectedServiceSlug ? (() => {
              const subMeta = serviceSubPages.find((sp) => sp.slug === selectedServiceSlug);
              const matchedService = services.find((s) => s.slug === selectedServiceSlug);
              return (
                <>
                  {/* Top Action Ribbon */}
                  <div style={{ background: '#ffffff', padding: '16px 24px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => setSelectedServiceSlug(null)}
                        style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer' }}
                      >
                        ← Back to Services Manager
                      </button>
                      <div style={{ height: '18px', width: '1px', background: '#e2e8f0' }}></div>
                      <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>
                        {subMeta?.label || 'Service Page Manager'}
                      </h3>
                      <span style={{ background: '#dcfce7', color: '#15803d', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '12px' }}>
                        ● Live on Site
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                      <a
                        href={subMeta?.href || '/services'}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ padding: '9px 16px', borderRadius: '8px', background: '#f8fafc', color: '#334155', border: '1px solid #cbd5e1', fontSize: '0.84rem', fontWeight: 700, textDecoration: 'none' }}
                      >
                        Live Site ↗
                      </a>
                      <button
                        type="button"
                        onClick={() => handleSaveSettings(`${subMeta?.label || 'Service'} Page`)}
                        style={{ padding: '9px 20px', borderRadius: '8px', background: '#8F9C95', color: '#ffffff', border: 'none', fontSize: '0.85rem', fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 12px rgba(143, 156, 149, 0.3)' }}
                      >
                        Update Live Site
                      </button>
                    </div>
                  </div>

                  {/* Split Screen Layout: Left Form Controls, Right Live Browser Preview */}
                  <div className="ar-split-layout" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.25fr) minmax(0, 1fr)', gap: '24px', alignItems: 'start' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                      {selectedServiceSlug === 'limewash-specialist' ? (
                        <LimewashPageEditor
                          settings={settings}
                          setSettings={setSettings}
                          onSave={handleSaveSettings}
                        />
                      ) : (
                        <ServiceDetailPageEditor
                          slug={selectedServiceSlug}
                          settings={settings}
                          setSettings={setSettings}
                          onSave={handleSaveSettings}
                        />
                      )}
                    </div>

                    {renderLiveBrowserPreview({
                      path: subMeta?.href || '/services',
                      previewTitle: subMeta?.label || 'Service Page Preview',
                      actionLabel: 'Update Live Site',
                      onAction: () => handleSaveSettings(`${subMeta?.label || 'Service'} Page`),
                    })}
                  </div>
                </>
              );
            })() : (
              <>
                {/* Top Action Ribbon matching Home Manager */}
                <div style={{ background: '#ffffff', padding: '16px 24px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      onClick={() => setActiveTab('dashboard')}
                      style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer' }}
                    >
                      ← Back to Dashboard
                    </button>
                    <div style={{ height: '18px', width: '1px', background: '#e2e8f0' }}></div>
                    <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>Services Manager</h3>
                    <span style={{ background: '#dcfce7', color: '#15803d', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '12px' }}>
                      ● Live on Site
                    </span>
                    <span style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 600 }}>
                      (Dynamic Manager for All {services.length} Core Decorating Services)
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <a
                      href="/services"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ padding: '9px 16px', borderRadius: '8px', background: '#f8fafc', color: '#334155', border: '1px solid #cbd5e1', fontSize: '0.84rem', fontWeight: 700, textDecoration: 'none' }}
                    >
                      Live Site ↗
                    </a>
                    <button
                      type="button"
                      onClick={() => { setEditingService(null); setShowServiceModal(true); }}
                      style={{ padding: '9px 16px', borderRadius: '8px', background: '#f8fafc', color: '#334155', border: '1px solid #cbd5e1', fontSize: '0.84rem', fontWeight: 700, cursor: 'pointer' }}
                    >
                      + Add Service
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveSettings('Services Page')}
                      style={{ padding: '9px 20px', borderRadius: '8px', background: '#8F9C95', color: '#ffffff', border: 'none', fontSize: '0.85rem', fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 12px rgba(143, 156, 149, 0.3)' }}
                    >
                      Update Live Site
                    </button>
                  </div>
                </div>

                {/* Split Screen Layout: Left Service Section Cards, Right 1:1 Browser Preview */}
                <div className="ar-split-layout" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.25fr) minmax(0, 1fr)', gap: '24px', alignItems: 'start' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {services.map((svc, idx) => (
                      <div
                        key={svc.slug}
                        style={{
                          background: '#ffffff',
                          padding: '22px 24px',
                          borderRadius: '14px',
                          border: '1px solid #e2e8f0',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '14px',
                          opacity: svc.active ? 1 : 0.72,
                        }}
                      >
                        {/* Section Card Header */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px', gap: '10px', flexWrap: 'wrap' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#0f172a', textTransform: 'uppercase' }}>
                              {idx + 1}. {svc.title}
                            </h4>
                            <span style={{ background: '#F4F5F4', color: '#505050', fontSize: '0.7rem', fontWeight: 800, padding: '2px 8px', borderRadius: '6px' }}>
                              From {svc.startingPrice || '£450'}
                            </span>
                          </div>
                          <span style={{ padding: '3px 9px', borderRadius: '12px', background: svc.active ? '#dcfce7' : '#f1f5f9', color: svc.active ? '#15803d' : '#64748b', fontSize: '0.72rem', fontWeight: 800 }}>
                            {svc.active ? '● Live on Site' : 'Hidden'}
                          </span>
                        </div>

                        {/* Section Content Row */}
                        <div className="ar-service-card-grid" style={{ display: 'grid', gridTemplateColumns: '116px 1fr', gap: '16px', alignItems: 'start' }}>
                          <div style={{ height: '88px', borderRadius: '10px', overflow: 'hidden', border: '1px solid #e2e8f0', background: '#f8fafc' }}>
                            <img
                              src={svc.heroImage || 'https://horizons-cdn.hostinger.com/f595585e-4a4f-4dfc-a114-05631f9697b2/bfda9f33af15cb04141cba80a461381f.jpg'}
                              alt={svc.title}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              onError={(e) => { e.target.src = '/assets/graphics/brand-fallback.svg'; }}
                            />
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0 }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#78857E', textTransform: 'uppercase' }}>
                              {svc.kicker || 'SERVICE'} — {svc.sub}
                            </div>
                            <p style={{ margin: 0, fontSize: '0.82rem', color: '#475569', lineHeight: '1.55' }}>
                              {svc.desc}
                            </p>
                          </div>
                        </div>

                        {(svc.features || []).length > 0 && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                            {svc.features.slice(0, 4).map((f, i) => (
                              <span key={i} style={{ background: '#f8fafc', color: '#475569', border: '1px solid #e2e8f0', fontSize: '0.72rem', padding: '3px 9px', borderRadius: '6px', fontWeight: 600 }}>
                                ✓ {f}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Card Footer Actions */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '12px', gap: '10px', flexWrap: 'wrap' }}>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                              type="button"
                              onClick={() => handleToggleService(svc)}
                              style={{ padding: '6px 12px', borderRadius: '6px', background: svc.active ? '#EDF1EF' : '#F4F5F4', color: svc.active ? '#12251F' : '#64748b', border: '1px solid #E5E7EB', fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer' }}
                            >
                              {svc.active ? 'Hide from Site' : 'Publish to Site'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setSelectedServiceSlug(svc.slug)}
                              style={{ padding: '6px 12px', borderRadius: '6px', background: '#ffffff', color: '#334155', border: '1px solid #cbd5e1', fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer' }}
                            >
                              Open Page Manager →
                            </button>
                          </div>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                              type="button"
                              onClick={() => { setEditingService(svc); setShowServiceModal(true); }}
                              style={{ padding: '6px 12px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', color: '#0f172a', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteService(svc.slug)}
                              style={{ padding: '6px 10px', borderRadius: '6px', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}

                    <ServicesPageEditor
                      settings={settings}
                      setSettings={setSettings}
                      onSave={handleSaveSettings}
                    />
                  </div>

                  {renderLiveBrowserPreview({
                    path: '/services',
                    previewTitle: 'Services Catalog Preview',
                    actionLabel: '+ Add New Service',
                    onAction: () => { setEditingService(null); setShowServiceModal(true); },
                  })}
                </div>
              </>
            )}

          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 4: PORTFOLIO & PROJECTS MANAGER                       */}
        {/* ========================================================= */}
        {activeTab === 'portfolio' && (
          <div className="ar-tab-pad" style={{ padding: '28px 36px', display: 'flex', flexDirection: 'column', gap: '22px' }}>

            {/* Top Action Ribbon */}
            <div style={{ background: '#ffffff', padding: '16px 24px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setActiveTab('dashboard')}
                  style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  ← Back to Dashboard
                </button>
                <div style={{ height: '18px', width: '1px', background: '#e2e8f0' }}></div>
                <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>Portfolio Manager</h3>
                <span style={{ background: '#dcfce7', color: '#15803d', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '12px' }}>
                  ● Live on Site
                </span>
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <a
                  href="/portfolio"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ padding: '9px 16px', borderRadius: '8px', background: '#f8fafc', color: '#334155', border: '1px solid #cbd5e1', fontSize: '0.84rem', fontWeight: 700, textDecoration: 'none' }}
                >
                  Live Site ↗
                </a>
                <button
                  type="button"
                  onClick={() => { setEditingPortfolio(null); setShowPortfolioModal(true); }}
                  style={{ padding: '9px 16px', borderRadius: '8px', background: '#f8fafc', color: '#334155', border: '1px solid #cbd5e1', fontSize: '0.84rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  + Add Project
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveSettings('Portfolio Page')}
                  style={{ padding: '9px 20px', borderRadius: '8px', background: '#8F9C95', color: '#ffffff', border: 'none', fontSize: '0.85rem', fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 12px rgba(143, 156, 149, 0.3)' }}
                >
                  Update Live Site
                </button>
              </div>
            </div>

            <div className="ar-split-layout" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.25fr) minmax(0, 1fr)', gap: '24px', alignItems: 'start' }}>
              <PortfolioPageEditor
                settings={settings}
                setSettings={setSettings}
                onSave={handleSaveSettings}
              />
              {renderLiveBrowserPreview({
                path: '/portfolio',
                previewTitle: 'Portfolio Page Live Preview',
                actionLabel: 'Save Portfolio Copy',
                onAction: () => handleSaveSettings('Portfolio Page'),
              })}
            </div>

            {/* Filter pills */}
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {['All', 'Interior', 'Exterior'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setPortfolioFilter(cat)}
                  style={{
                    padding: '8px 18px',
                    borderRadius: '24px',
                    border: '1px solid',
                    borderColor: portfolioFilter === cat ? '#8F9C95' : '#E5E7EB',
                    background: portfolioFilter === cat ? '#8F9C95' : '#ffffff',
                    color: portfolioFilter === cat ? '#ffffff' : '#505050',
                    fontSize: '0.82rem',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  {cat} Projects
                </button>
              ))}
            </div>

            {/* Projects Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
              {portfolio
                .filter((p) => portfolioFilter === 'All' || p.category === portfolioFilter)
                .map((prj) => (
                  <div key={prj.id || prj._id} style={{ background: '#ffffff', borderRadius: '14px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.02)', display: 'flex', flexDirection: 'column' }}>
                    <div className="ar-keep-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', height: '140px', background: '#0f172a' }}>
                      <div style={{ position: 'relative', overflow: 'hidden' }}>
                        <img src={prj.imgBefore || prj.imgAfter} alt="Before" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <span style={{ position: 'absolute', bottom: '6px', left: '6px', background: 'rgba(0,0,0,0.7)', color: '#ffffff', fontSize: '0.65rem', fontWeight: 800, padding: '2px 6px', borderRadius: '4px' }}>
                          BEFORE
                        </span>
                      </div>
                      <div style={{ position: 'relative', overflow: 'hidden' }}>
                        <img src={prj.imgAfter} alt="After" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        <span style={{ position: 'absolute', bottom: '6px', left: '6px', background: '#16a34a', color: '#ffffff', fontSize: '0.65rem', fontWeight: 800, padding: '2px 6px', borderRadius: '4px' }}>
                          FINISHED
                        </span>
                      </div>
                    </div>

                    <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ background: '#F4F5F4', color: '#505050', fontSize: '0.72rem', fontWeight: 700, padding: '2px 8px', borderRadius: '4px' }}>
                          {prj.category}
                        </span>
                        <span style={{ fontSize: '0.74rem', color: '#78857E', fontWeight: 700 }}>
                          📍 {prj.location || 'Surrey / London'}
                        </span>
                      </div>
                      <h4 style={{ margin: '4px 0 2px', fontSize: '1rem', fontWeight: 800, color: '#505050' }}>{prj.title}</h4>
                      <p style={{ margin: 0, fontSize: '0.8rem', color: '#787878', fontStyle: 'italic' }}>
                        &ldquo;{prj.editorialNote}&rdquo;
                      </p>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '12px', marginTop: '10px' }}>
                        <button
                          onClick={() => handleTogglePortfolio(prj)}
                          style={{ padding: '5px 10px', borderRadius: '6px', background: prj.active ? '#f0fdf4' : '#f1f5f9', color: prj.active ? '#15803d' : '#64748b', border: 'none', fontSize: '0.76rem', fontWeight: 800, cursor: 'pointer' }}
                        >
                          {prj.active ? '● Live' : 'Hidden'}
                        </button>
                        <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                          {portfolio.length > 1 && (
                            <select
                              aria-label={`Move ${prj.title} to position`}
                              value={portfolio.findIndex((item) => (item.id || item._id) === (prj.id || prj._id)) + 1}
                              onChange={(e) => {
                                const currentIdx = portfolio.findIndex((item) => (item.id || item._id) === (prj.id || prj._id));
                                const targetIdx = Number(e.target.value) - 1;
                                if (currentIdx === -1 || Number.isNaN(targetIdx) || targetIdx < 0 || targetIdx >= portfolio.length || targetIdx === currentIdx) return;
                                const next = [...portfolio];
                                const [moved] = next.splice(currentIdx, 1);
                                next.splice(targetIdx, 0, moved);
                                setPortfolio(next);
                              }}
                              style={{ padding: '4px 6px', borderRadius: '6px', background: '#ffffff', border: '1px solid #cbd5e1', fontSize: '0.74rem', fontWeight: 700, cursor: 'pointer' }}
                            >
                              {portfolio.map((_, posIdx) => (
                                <option key={posIdx} value={posIdx + 1}>
                                  #{posIdx + 1}
                                </option>
                              ))}
                            </select>
                          )}
                          <button
                            onClick={() => { setEditingPortfolio(prj); setShowPortfolioModal(true); }}
                            style={{ padding: '5px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}
                          >
                            ✏️ Edit
                          </button>
                          <button
                            onClick={() => handleDeletePortfolio(prj._id || prj.id)}
                            style={{ padding: '5px 8px', borderRadius: '6px', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', fontSize: '0.78rem', cursor: 'pointer' }}
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
            </div>

          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 5: CUSTOMER REVIEWS / TESTIMONIALS                    */}
        {/* ========================================================= */}
        {activeTab === 'reviews' && (
          <div className="ar-tab-pad" style={{ padding: '28px 36px', display: 'flex', flexDirection: 'column', gap: '22px' }}>

            {/* Top Action Ribbon */}
            <div style={{ background: '#ffffff', padding: '16px 24px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setActiveTab('dashboard')}
                  style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  ← Back to Dashboard
                </button>
                <div style={{ height: '18px', width: '1px', background: '#e2e8f0' }}></div>
                <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>Testimonials Manager</h3>
                <span style={{ background: '#dcfce7', color: '#15803d', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '12px' }}>
                  ● Live on Site
                </span>
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <a
                  href="/testimonials"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ padding: '9px 16px', borderRadius: '8px', background: '#f8fafc', color: '#334155', border: '1px solid #cbd5e1', fontSize: '0.84rem', fontWeight: 700, textDecoration: 'none' }}
                >
                  Live Site ↗
                </a>
                <button
                  type="button"
                  onClick={() => { setEditingReview(null); setReviewRating(5); setShowReviewModal(true); }}
                  style={{ padding: '9px 16px', borderRadius: '8px', background: '#f8fafc', color: '#334155', border: '1px solid #cbd5e1', fontSize: '0.84rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  + Add Review
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveSettings('Testimonials Page')}
                  style={{ padding: '9px 20px', borderRadius: '8px', background: '#8F9C95', color: '#ffffff', border: 'none', fontSize: '0.85rem', fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 12px rgba(143, 156, 149, 0.3)' }}
                >
                  Update Live Site
                </button>
              </div>
            </div>

            <div className="ar-split-layout" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.25fr) minmax(0, 1fr)', gap: '24px', alignItems: 'start' }}>
              <TestimonialsPageEditor
                settings={settings}
                setSettings={setSettings}
                onSave={handleSaveSettings}
              />
              {renderLiveBrowserPreview({
                path: '/testimonials',
                previewTitle: 'Testimonials Page Live Preview',
                actionLabel: 'Save Testimonials Copy',
                onAction: () => handleSaveSettings('Testimonials Page'),
              })}
            </div>

            {/* Reviews List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {reviews.map((rev) => (
                <div
                  key={rev.id || rev._id}
                  style={{
                    background: '#ffffff',
                    borderRadius: '14px',
                    border: '1px solid #E5E7EB',
                    padding: '20px 24px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: '20px',
                    opacity: rev.active ? 1 : 0.65,
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                      <span style={{ color: '#f59e0b', fontSize: '1rem', letterSpacing: '2px' }}>
                        {'★'.repeat(Math.min(5, Math.max(1, Number(rev.rating || 5))))}
                        <span style={{ color: '#d1d5db' }}>{'★'.repeat(5 - Math.min(5, Math.max(1, Number(rev.rating || 5))))}</span>
                      </span>
                      <strong style={{ color: '#505050', fontSize: '1rem' }}>{rev.n}</strong>
                      <span style={{ fontSize: '0.8rem', color: '#787878' }}>📍 {rev.l}</span>
                      <span style={{ background: '#F4F5F4', color: '#505050', fontSize: '0.72rem', padding: '2px 8px', borderRadius: '4px', fontWeight: 700 }}>
                        {(rev.t || []).join(', ')}
                      </span>
                      {rev.verified && (
                        <span style={{ background: '#EDF1EF', color: '#12251F', border: '1px solid #D5DDD9', fontSize: '0.7rem', padding: '1px 7px', borderRadius: '12px', fontWeight: 800 }}>
                          🛡️ Verified Client
                        </span>
                      )}
                    </div>
                    <p style={{ margin: '12px 0 0', fontSize: '0.88rem', color: '#787878', lineHeight: '1.6' }}>
                      &ldquo;{rev.q}&rdquo;
                    </p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <button
                      onClick={() => handleToggleReview(rev)}
                      style={{ padding: '6px 12px', borderRadius: '6px', background: rev.active ? '#f0fdf4' : '#f1f5f9', color: rev.active ? '#15803d' : '#64748b', border: '1px solid', borderColor: rev.active ? '#bbf7d0' : '#e2e8f0', fontSize: '0.76rem', fontWeight: 800, cursor: 'pointer' }}
                    >
                      {rev.active ? '● Live' : 'Hidden'}
                    </button>
                    <button
                      onClick={() => { setEditingReview(rev); setReviewRating(rev.rating || 5); setShowReviewModal(true); }}
                      style={{ padding: '6px 12px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}
                    >
                       Edit
                    </button>
                    <button
                      onClick={() => handleDeleteReview(rev._id || rev.id)}
                      style={{ padding: '6px 10px', borderRadius: '6px', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', fontSize: '0.8rem', cursor: 'pointer' }}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 6: HOME PAGE MANAGER (ALL 8 SECTIONS DYNAMIC HUB)     */}
        {/* ========================================================= */}
        {(activeTab === 'home' || activeTab === 'hero') && (
          <div className="ar-tab-pad" style={{ padding: '28px 36px', display: 'flex', flexDirection: 'column', gap: '22px' }}>

            {/* Top Action Ribbon */}
            <div style={{ background: '#ffffff', padding: '16px 24px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  onClick={() => setActiveTab('dashboard')}
                  style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  ← Back to Dashboard
                </button>
                <div style={{ height: '18px', width: '1px', background: '#e2e8f0' }}></div>
                <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>Home Page Manager</h3>
                <span style={{ background: '#dcfce7', color: '#15803d', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '12px' }}>
                  ● Live on Site
                </span>
                <span style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 600 }}>
                  (Dynamic Manager for All 8 Active Home Sections)
                </span>
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <a
                  href="/#home"
                  target="_blank"
                  style={{ padding: '9px 16px', borderRadius: '8px', background: '#f8fafc', color: '#334155', border: '1px solid #cbd5e1', fontSize: '0.84rem', fontWeight: 700, textDecoration: 'none' }}
                >
                  Live Site ↗
                </a>
                <button
                  onClick={() => handleSaveSettings('Home Page')}
                  style={{ padding: '9px 20px', borderRadius: '8px', background: '#8F9C95', color: '#ffffff', border: 'none', fontSize: '0.85rem', fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 12px rgba(143, 156, 149, 0.3)' }}
                >
                  Update Live Site
                </button>
              </div>
            </div>

            {/* Sub-Tabs: Filter / Jump between sections */}
            <div style={{ display: 'flex', gap: '8px', background: '#ffffff', padding: '10px 14px', borderRadius: '14px', border: '1px solid #E5E7EB', flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#787878', textTransform: 'uppercase', marginRight: '6px' }}>Filter Section:</span>
              {[
                { id: 'all', label: 'All Sections' },
                { id: 'hero', label: '1. Hero Headline' },
                { id: 'marquee', label: '2. Marquee Ticker' },
                { id: 'services', label: '3. Services' },
                { id: 'limewash', label: '4. Limewash Spotlight' },
                { id: 'why_process', label: '5. Why Us & Process' },
                { id: 'testimonials_contact', label: '6. Testimonials & Contact' },
                { id: 'faqs', label: '7. Home FAQs' },
              ].map((st) => (
                <button
                  key={st.id}
                  onClick={() => setHomeSubTab(st.id)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    border: 'none',
                    background: homeSubTab === st.id ? '#EDF1EF' : 'transparent',
                    color: homeSubTab === st.id ? '#12251F' : '#505050',
                    fontSize: '0.83rem',
                    fontWeight: homeSubTab === st.id ? 800 : 600,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {st.label}
                </button>
              ))}
            </div>

            {/* Split Screen Layout: Left Form Controls, Right Live Browser Preview */}
            <div className="ar-split-layout" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.25fr) minmax(0, 1fr)', gap: '24px', alignItems: 'start' }}>

              {/* LEFT SIDE: Section Form Editors */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                {/* 1. HERO SECTION */}
                {(homeSubTab === 'all' || homeSubTab === 'hero') && (
                  <div style={{ background: '#ffffff', padding: '22px 24px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                      <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>1. HERO SECTION HEADLINE</h4>
                    </div>

                    <div>
                      <label style={{ fontSize: '0.76rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>Main Headline *</label>
                      <input
                        type="text"
                        value={settings?.hero?.headline ?? 'Make your walls unforgettable.'}
                        onChange={(e) => updateSettingField('hero', 'headline', e.target.value)}
                        placeholder="Make your walls unforgettable."
                        style={{ width: '100%', marginTop: '6px', padding: '10px 12px', borderRadius: '8px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.88rem', fontWeight: 700 }}
                      />
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', flexWrap: 'wrap', gap: '8px' }}>
                        <span style={{ fontSize: '0.74rem', color: '#64748b' }}>
                          Original text: <strong style={{ color: '#0f172a' }}>Make your walls unforgettable.</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            updateSettingField('hero', 'headline', 'Make your walls unforgettable.');
                          }}
                          style={{
                            background: '#f1f5f9',
                            border: '1px solid #cbd5e1',
                            borderRadius: '6px',
                            padding: '4px 10px',
                            fontSize: '0.74rem',
                            fontWeight: 700,
                            color: '#0f172a',
                            cursor: 'pointer',
                          }}
                        >
                          ↺ Restore Original Headline
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. MARQUEE TICKER */}
                {(homeSubTab === 'all' || homeSubTab === 'marquee') && (
                  <div style={{ background: '#ffffff', padding: '22px 24px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                      <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>2. MARQUEE TICKER (MOVING WORDS)</h4>
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                        <label style={{ fontSize: '0.76rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>
                          Ticker Keywords (comma-separated: type comma &apos;,&apos; to add words)
                        </label>
                        <span style={{ fontSize: '0.72rem', color: '#16a34a', fontWeight: 700 }}>
                          ✓ Live Typing Enabled
                        </span>
                      </div>
                      <textarea
                        rows={2}
                        value={
                          marqueeInput !== null
                            ? marqueeInput
                            : (settings?.home?.marquee || ['Interior', 'Exterior', 'Limewash', 'Wallpaper', 'Feature walls', 'Spray painting']).join(', ')
                        }
                        onChange={(e) => {
                          const val = e.target.value;
                          setMarqueeInput(val);
                          const items = val.split(',').map((x) => x.trim()).filter(Boolean);
                          updateHomeMarquee(items);
                        }}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.86rem', lineHeight: '1.5' }}
                        placeholder="Interior, Exterior, Limewash, Wallpaper, Feature walls, Spray painting"
                      />
                    </div>

                    {/* Quick Add Word Input Form */}
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <input
                        type="text"
                        value={newKeywordInput}
                        onChange={(e) => setNewKeywordInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (newKeywordInput.trim()) {
                              const current = settings?.home?.marquee || ['Interior', 'Exterior', 'Limewash', 'Wallpaper', 'Feature walls', 'Spray painting'];
                              const next = [...current, newKeywordInput.trim()];
                              updateHomeMarquee(next);
                              setMarqueeInput(next.join(', '));
                              setNewKeywordInput('');
                            }
                          }
                        }}
                        placeholder="+ Type word and click Add or press Enter"
                        style={{ flex: 1, padding: '7px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#f8fafc', fontSize: '0.82rem' }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (newKeywordInput.trim()) {
                            const current = settings?.home?.marquee || ['Interior', 'Exterior', 'Limewash', 'Wallpaper', 'Feature walls', 'Spray painting'];
                            const next = [...current, newKeywordInput.trim()];
                            updateHomeMarquee(next);
                            setMarqueeInput(next.join(', '));
                            setNewKeywordInput('');
                          }
                        }}
                        style={{ padding: '7px 14px', borderRadius: '6px', background: '#0f172a', color: '#ffffff', border: 'none', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}
                      >
                        + Add Word
                      </button>
                    </div>

                    {/* Active Chips with Delete × */}
                    <div>
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', marginBottom: '6px' }}>Current Keywords Active in Ticker (Click ✕ to remove):</div>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {(settings?.home?.marquee || ['Interior', 'Exterior', 'Limewash', 'Wallpaper', 'Feature walls', 'Spray painting']).map((kw, idx) => (
                          <span
                            key={idx}
                            style={{
                              background: '#EDF1EF',
                              color: '#12251F',
                              padding: '4px 10px',
                              borderRadius: '14px',
                              fontSize: '0.76rem',
                              fontWeight: 700,
                              border: '1px solid #D5DDD9',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                            }}
                          >
                            <span>• {kw}</span>
                            <button
                              type="button"
                              onClick={() => {
                                const current = settings?.home?.marquee || ['Interior', 'Exterior', 'Limewash', 'Wallpaper', 'Feature walls', 'Spray painting'];
                                const next = current.filter((_, i) => i !== idx);
                                updateHomeMarquee(next);
                                setMarqueeInput(next.join(', '));
                              }}
                              style={{
                                background: 'none',
                                border: 'none',
                                color: '#505050',
                                cursor: 'pointer',
                                padding: 0,
                                fontSize: '0.76rem',
                                fontWeight: 800,
                                lineHeight: 1,
                              }}
                              title={`Remove "${kw}"`}
                            >
                              ✕
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. SERVICES SHOWCASE INTRO */}
                {(homeSubTab === 'all' || homeSubTab === 'services' || homeSubTab === 'services_portfolio') && (
                  <div style={{ background: '#ffffff', padding: '22px 24px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                      <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>3. SERVICES SHOWCASE INTRO</h4>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Eyebrow Kicker</label>
                        <input
                          type="text"
                          value={settings?.home?.servicesIntro?.eyebrow || ''}
                          onChange={(e) => updateHomeNestedField('servicesIntro', 'eyebrow', e.target.value)}
                          placeholder="Services · What we do best"
                          style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Main Title</label>
                        <input
                          type="text"
                          value={settings?.home?.servicesIntro?.headline || ''}
                          onChange={(e) => updateHomeNestedField('servicesIntro', 'headline', e.target.value)}
                          placeholder="Every surface. One crew."
                          style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem', fontWeight: 700 }}
                        />
                      </div>
                    </div>

                    <div>
                      <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Subtitle / Narrative Description</label>
                      <textarea
                        rows={2}
                        value={settings?.home?.servicesIntro?.subtitle || ''}
                        onChange={(e) => updateHomeNestedField('servicesIntro', 'subtitle', e.target.value)}
                        placeholder="Every home has a story. Choose what you’d like to transform..."
                        style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                      />
                    </div>
                  </div>
                )}

                {/* 4. LIMEWASH SPOTLIGHT */}
                {(homeSubTab === 'all' || homeSubTab === 'limewash') && (
                  <div style={{ background: '#ffffff', padding: '22px 24px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                      <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>4. LIMEWASH SPOTLIGHT FEATURE</h4>
                    </div>

                    <ImageUploadField
                      label="Limewash Feature Artwork Image"
                      value={settings?.home?.limewash?.image || ''}
                      onChange={(url) => updateHomeNestedField('limewash', 'image', url)}
                    />

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Badge Tag 1 (Left)</label>
                        <input
                          type="text"
                          value={settings?.home?.limewash?.matTag1 || ''}
                          onChange={(e) => updateHomeNestedField('limewash', 'matTag1', e.target.value)}
                          placeholder="THE NATURAL FINISH"
                          style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Badge Tag 2 (Right)</label>
                        <input
                          type="text"
                          value={settings?.home?.limewash?.matTag2 || ''}
                          onChange={(e) => updateHomeNestedField('limewash', 'matTag2', e.target.value)}
                          placeholder="SOFT DEPTH / QUIET CHARACTER"
                          style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Eyebrow Kicker</label>
                        <input
                          type="text"
                          value={settings?.home?.limewash?.eyebrow || ''}
                          onChange={(e) => updateHomeNestedField('limewash', 'eyebrow', e.target.value)}
                          placeholder="The beauty of limewash"
                          style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Main Headline</label>
                        <input
                          type="text"
                          value={settings?.home?.limewash?.headline || ''}
                          onChange={(e) => updateHomeNestedField('limewash', 'headline', e.target.value)}
                          placeholder="Walls with a little soul."
                          style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem', fontWeight: 700 }}
                        />
                      </div>
                    </div>

                    <div>
                      <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Lead Description Paragraph</label>
                      <textarea
                        rows={2}
                        value={settings?.home?.limewash?.lead || ''}
                        onChange={(e) => updateHomeNestedField('limewash', 'lead', e.target.value)}
                        placeholder="Not every wall needs to shout..."
                        style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                      />
                    </div>

                    {/* 3 Feature Bullets */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                      <div style={{ background: '#F9F9F9', padding: '10px', borderRadius: '8px', border: '1px solid #E5E7EB' }}>
                        <label style={{ fontSize: '0.7rem', fontWeight: 800, color: '#222222' }}>FEATURE 1</label>
                        <input
                          type="text"
                          value={settings?.home?.limewash?.feature1Title || ''}
                          onChange={(e) => updateHomeNestedField('limewash', 'feature1Title', e.target.value)}
                          placeholder="Soft movement"
                          style={{ width: '100%', marginTop: '4px', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '0.78rem', fontWeight: 700 }}
                        />
                        <input
                          type="text"
                          value={settings?.home?.limewash?.feature1Desc || ''}
                          onChange={(e) => updateHomeNestedField('limewash', 'feature1Desc', e.target.value)}
                          placeholder="Subtle, naturally varied tones"
                          style={{ width: '100%', marginTop: '4px', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '0.74rem' }}
                        />
                      </div>
                      <div style={{ background: '#F9F9F9', padding: '10px', borderRadius: '8px', border: '1px solid #E5E7EB' }}>
                        <label style={{ fontSize: '0.7rem', fontWeight: 800, color: '#222222' }}>FEATURE 2</label>
                        <input
                          type="text"
                          value={settings?.home?.limewash?.feature2Title || ''}
                          onChange={(e) => updateHomeNestedField('limewash', 'feature2Title', e.target.value)}
                          placeholder="Rich in character"
                          style={{ width: '100%', marginTop: '4px', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '0.78rem', fontWeight: 700 }}
                        />
                        <input
                          type="text"
                          value={settings?.home?.limewash?.feature2Desc || ''}
                          onChange={(e) => updateHomeNestedField('limewash', 'feature2Desc', e.target.value)}
                          placeholder="A finish that changes with the light"
                          style={{ width: '100%', marginTop: '4px', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '0.74rem' }}
                        />
                      </div>
                      <div style={{ background: '#F9F9F9', padding: '10px', borderRadius: '8px', border: '1px solid #E5E7EB' }}>
                        <label style={{ fontSize: '0.7rem', fontWeight: 800, color: '#222222' }}>FEATURE 3</label>
                        <input
                          type="text"
                          value={settings?.home?.limewash?.feature3Title || ''}
                          onChange={(e) => updateHomeNestedField('limewash', 'feature3Title', e.target.value)}
                          placeholder="Made for your space"
                          style={{ width: '100%', marginTop: '4px', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '0.78rem', fontWeight: 700 }}
                        />
                        <input
                          type="text"
                          value={settings?.home?.limewash?.feature3Desc || ''}
                          onChange={(e) => updateHomeNestedField('limewash', 'feature3Desc', e.target.value)}
                          placeholder="Personalised colours and application"
                          style={{ width: '100%', marginTop: '4px', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '0.74rem' }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>CTA Button Text</label>
                        <input
                          type="text"
                          value={settings?.home?.limewash?.ctaText || ''}
                          onChange={(e) => updateHomeNestedField('limewash', 'ctaText', e.target.value)}
                          placeholder="Discover limewash finishes"
                          style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>CTA Button Link</label>
                        <input
                          type="text"
                          value={settings?.home?.limewash?.ctaLink || ''}
                          onChange={(e) => updateHomeNestedField('limewash', 'ctaLink', e.target.value)}
                          placeholder="/services/limewash-specialist"
                          style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                        />
                      </div>
                    </div>

                    <div>
                      <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Footer Microcopy</label>
                      <input
                        type="text"
                        value={settings?.home?.limewash?.microCopy || ''}
                        onChange={(e) => updateHomeNestedField('limewash', 'microCopy', e.target.value)}
                        placeholder="Curious about the finish? Explore colours, textures and real transformations."
                        style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                      />
                    </div>
                  </div>
                )}

                {/* 5. WHY AR MATT & GLOSS & PROCESS */}
                {(homeSubTab === 'all' || homeSubTab === 'why_process') && (
                  <>
                    <div style={{ background: '#ffffff', padding: '22px 24px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                        <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>5. WHY AR MATT &amp; GLOSS (STANDARDS &amp; METRICS)</h4>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                          <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Section Eyebrow</label>
                          <input
                            type="text"
                            value={settings?.home?.why?.eyebrow || ''}
                            onChange={(e) => updateHomeNestedField('why', 'eyebrow', e.target.value)}
                            placeholder="Why AR Matt & Gloss"
                            style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Main Headline</label>
                          <input
                            type="text"
                            value={settings?.home?.why?.headline || ''}
                            onChange={(e) => updateHomeNestedField('why', 'headline', e.target.value)}
                            placeholder="Quality you can see."
                            style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem', fontWeight: 700 }}
                          />
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                        <div>
                          <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#475569' }}>Box 1 Title</label>
                          <input
                            type="text"
                            value={settings?.home?.why?.box1Title || ''}
                            onChange={(e) => updateHomeNestedField('why', 'box1Title', e.target.value)}
                            placeholder="Work we do"
                            style={{ width: '100%', marginTop: '4px', padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.82rem', fontWeight: 700 }}
                          />
                          <label style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b', marginTop: '6px', display: 'block' }}>Items (one per line):</label>
                          <textarea
                            rows={4}
                            value={
                              whyBox1Input !== null
                                ? whyBox1Input
                                : (settings?.home?.why?.box1Items || [
                                  'Interior painting (walls, ceilings, woodwork)',
                                  'Exterior painting (houses, sheds, fences, roof tiles)',
                                  'Limewash, wallpaper, feature walls',
                                  'Surface preparation & repair',
                                ]).join('\n')
                            }
                            onChange={(e) => {
                              const val = e.target.value;
                              setWhyBox1Input(val);
                              updateHomeWhyList(
                                'box1Items',
                                val
                                  .split('\n')
                                  .map((x) => x.trim())
                                  .filter(Boolean)
                              );
                            }}
                            style={{ width: '100%', marginTop: '4px', padding: '8px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.8rem', lineHeight: '1.4' }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#475569' }}>Box 2 Title</label>
                          <input
                            type="text"
                            value={settings?.home?.why?.box2Title || ''}
                            onChange={(e) => updateHomeNestedField('why', 'box2Title', e.target.value)}
                            placeholder="Attitude to work"
                            style={{ width: '100%', marginTop: '4px', padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.82rem', fontWeight: 700 }}
                          />
                          <label style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b', marginTop: '6px', display: 'block' }}>Items (one per line):</label>
                          <textarea
                            rows={4}
                            value={
                              whyBox2Input !== null
                                ? whyBox2Input
                                : (settings?.home?.why?.box2Items || [
                                  'Professional and certified painters',
                                  'High-quality materials and finishes',
                                  'Fully insured and licensed',
                                  'Clean and tidy. Satisfaction guaranteed',
                                ]).join('\n')
                            }
                            onChange={(e) => {
                              const val = e.target.value;
                              setWhyBox2Input(val);
                              updateHomeWhyList(
                                'box2Items',
                                val
                                  .split('\n')
                                  .map((x) => x.trim())
                                  .filter(Boolean)
                              );
                            }}
                            style={{ width: '100%', marginTop: '4px', padding: '8px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.8rem', lineHeight: '1.4' }}
                          />
                        </div>
                      </div>

                      {/* 4 Stats */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginTop: '6px' }}>
                        <div>
                          <label style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b' }}>Years Exp</label>
                          <input
                            type="text"
                            value={settings?.home?.why?.statsYears || ''}
                            onChange={(e) => updateHomeNestedField('why', 'statsYears', e.target.value)}
                            placeholder="28+"
                            style={{ width: '100%', marginTop: '4px', padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.82rem', fontWeight: 700 }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b' }}>Clients</label>
                          <input
                            type="text"
                            value={settings?.home?.why?.statsClients || ''}
                            onChange={(e) => updateHomeNestedField('why', 'statsClients', e.target.value)}
                            placeholder="1247"
                            style={{ width: '100%', marginTop: '4px', padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.82rem', fontWeight: 700 }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b' }}>Projects</label>
                          <input
                            type="text"
                            value={settings?.home?.why?.statsProjects || ''}
                            onChange={(e) => updateHomeNestedField('why', 'statsProjects', e.target.value)}
                            placeholder="1500+"
                            style={{ width: '100%', marginTop: '4px', padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.82rem', fontWeight: 700 }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b' }}>Support</label>
                          <input
                            type="text"
                            value={settings?.home?.why?.statsSupport || ''}
                            onChange={(e) => updateHomeNestedField('why', 'statsSupport', e.target.value)}
                            placeholder="24/7"
                            style={{ width: '100%', marginTop: '4px', padding: '6px 8px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '0.82rem', fontWeight: 700 }}
                          />
                        </div>
                      </div>
                    </div>

                    <div style={{ background: '#ffffff', padding: '22px 24px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                        <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>6. HOW WE WORK (4-STEP PROCESS)</h4>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div style={{ background: '#F9F9F9', padding: '10px', borderRadius: '8px', border: '1px solid #E5E7EB' }}>
                          <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#222222' }}>STEP 1</span>
                          <input
                            type="text"
                            value={settings?.home?.process?.step1Title || ''}
                            onChange={(e) => updateHomeNestedField('process', 'step1Title', e.target.value)}
                            placeholder="Request a quote"
                            style={{ width: '100%', marginTop: '4px', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '0.8rem', fontWeight: 700 }}
                          />
                          <input
                            type="text"
                            value={settings?.home?.process?.step1Desc || ''}
                            onChange={(e) => updateHomeNestedField('process', 'step1Desc', e.target.value)}
                            placeholder="Under a minute. No obligation."
                            style={{ width: '100%', marginTop: '4px', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '0.76rem' }}
                          />
                        </div>
                        <div style={{ background: '#F9F9F9', padding: '10px', borderRadius: '8px', border: '1px solid #E5E7EB' }}>
                          <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#222222' }}>STEP 2</span>
                          <input
                            type="text"
                            value={settings?.home?.process?.step2Title || ''}
                            onChange={(e) => updateHomeNestedField('process', 'step2Title', e.target.value)}
                            placeholder="Free consultation"
                            style={{ width: '100%', marginTop: '4px', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '0.8rem', fontWeight: 700 }}
                          />
                          <input
                            type="text"
                            value={settings?.home?.process?.step2Desc || ''}
                            onChange={(e) => updateHomeNestedField('process', 'step2Desc', e.target.value)}
                            placeholder="Colour advice and a clear price."
                            style={{ width: '100%', marginTop: '4px', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '0.76rem' }}
                          />
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div style={{ background: '#F9F9F9', padding: '10px', borderRadius: '8px', border: '1px solid #E5E7EB' }}>
                          <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#222222' }}>STEP 3</span>
                          <input
                            type="text"
                            value={settings?.home?.process?.step3Title || ''}
                            onChange={(e) => updateHomeNestedField('process', 'step3Title', e.target.value)}
                            placeholder="Expert execution"
                            style={{ width: '100%', marginTop: '4px', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '0.8rem', fontWeight: 700 }}
                          />
                          <input
                            type="text"
                            value={settings?.home?.process?.step3Desc || ''}
                            onChange={(e) => updateHomeNestedField('process', 'step3Desc', e.target.value)}
                            placeholder="Careful prep, precise finish, spotless site."
                            style={{ width: '100%', marginTop: '4px', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '0.76rem' }}
                          />
                        </div>
                        <div style={{ background: '#F9F9F9', padding: '10px', borderRadius: '8px', border: '1px solid #E5E7EB' }}>
                          <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#222222' }}>STEP 4</span>
                          <input
                            type="text"
                            value={settings?.home?.process?.step4Title || ''}
                            onChange={(e) => updateHomeNestedField('process', 'step4Title', e.target.value)}
                            placeholder="Final walk-through"
                            style={{ width: '100%', marginTop: '4px', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '0.8rem', fontWeight: 700 }}
                          />
                          <input
                            type="text"
                            value={settings?.home?.process?.step4Desc || ''}
                            onChange={(e) => updateHomeNestedField('process', 'step4Desc', e.target.value)}
                            placeholder="We finish when you’re happy."
                            style={{ width: '100%', marginTop: '4px', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '0.76rem' }}
                          />
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* 6. TESTIMONIALS & CONTACT */}
                {(homeSubTab === 'all' || homeSubTab === 'testimonials_contact') && (
                  <>
                    <div style={{ background: '#ffffff', padding: '22px 24px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                        <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>7. TESTIMONIALS SECTION INTRO</h4>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                          <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Section Eyebrow</label>
                          <input
                            type="text"
                            value={settings?.home?.testimonialsIntro?.eyebrow || ''}
                            onChange={(e) => updateHomeNestedField('testimonialsIntro', 'eyebrow', e.target.value)}
                            placeholder="What people say"
                            style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Main Headline</label>
                          <input
                            type="text"
                            value={settings?.home?.testimonialsIntro?.headline || ''}
                            onChange={(e) => updateHomeNestedField('testimonialsIntro', 'headline', e.target.value)}
                            placeholder="Loved by the people we work with."
                            style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem', fontWeight: 700 }}
                          />
                        </div>
                      </div>

                      <div>
                        <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Lead Paragraph</label>
                        <textarea
                          rows={2}
                          value={settings?.home?.testimonialsIntro?.lead || ''}
                          onChange={(e) => updateHomeNestedField('testimonialsIntro', 'lead', e.target.value)}
                          placeholder="Feedback published on AR Matt & Gloss Decorators’ existing Testimonials page."
                          style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                        />
                      </div>
                    </div>

                    <div style={{ background: '#ffffff', padding: '22px 24px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                        <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>8. QUICK QUOTE &amp; CONTACT DETAILS</h4>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                          <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Eyebrow Kicker</label>
                          <input
                            type="text"
                            value={settings?.home?.contactIntro?.eyebrow || ''}
                            onChange={(e) => updateHomeNestedField('contactIntro', 'eyebrow', e.target.value)}
                            placeholder="Quick quote"
                            style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Main Headline</label>
                          <input
                            type="text"
                            value={settings?.home?.contactIntro?.headline || ''}
                            onChange={(e) => updateHomeNestedField('contactIntro', 'headline', e.target.value)}
                            placeholder="Tell us about your walls."
                            style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem', fontWeight: 700 }}
                          />
                        </div>
                      </div>

                      <div>
                        <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Lead Paragraph</label>
                        <textarea
                          rows={2}
                          value={settings?.home?.contactIntro?.lead || ''}
                          onChange={(e) => updateHomeNestedField('contactIntro', 'lead', e.target.value)}
                          placeholder="Send a few details and we’ll reply with clear guidance..."
                          style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                        />
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                          <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Phone Number(s)</label>
                          <input
                            type="text"
                            value={settings?.home?.contactIntro?.phone || ''}
                            onChange={(e) => updateHomeNestedField('contactIntro', 'phone', e.target.value)}
                            placeholder="07309 092376 / 02034 880652"
                            style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Email Address</label>
                          <input
                            type="text"
                            value={settings?.home?.contactIntro?.email || ''}
                            onChange={(e) => updateHomeNestedField('contactIntro', 'email', e.target.value)}
                            placeholder="contact@ar-mattandgloss-decorators.com"
                            style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                          />
                        </div>
                      </div>

                      <div>
                        <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Physical Studio Address</label>
                        <input
                          type="text"
                          value={settings?.home?.contactIntro?.address || ''}
                          onChange={(e) => updateHomeNestedField('contactIntro', 'address', e.target.value)}
                          placeholder="23 Church Road, Richmond, Surrey TW9 2QA"
                          style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* 7. HOMEPAGE FAQs (FREQUENTLY ASKED QUESTIONS) */}
                {(homeSubTab === 'all' || homeSubTab === 'faqs' || homeSubTab === 'testimonials_contact') && (
                  <div style={{ background: '#ffffff', padding: '22px 24px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>9. FREQUENTLY ASKED QUESTIONS (FAQs)</h4>
                      </div>
                      <button
                        type="button"
                        onClick={addFaqItem}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '6px',
                          background: '#EDF1EF',
                          color: '#12251F',
                          border: '1px solid #D5DDD9',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                        }}
                      >
                        + Add New Question
                      </button>
                    </div>

                    <div>
                      <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Section Eyebrow / Title</label>
                      <input
                        type="text"
                        value={settings?.home?.faqsTitle ?? 'FAQs'}
                        onChange={(e) => updateSettingField('home', 'faqsTitle', e.target.value)}
                        placeholder="FAQs"
                        style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem', fontWeight: 700 }}
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '4px' }}>
                      {(Array.isArray(settings?.home?.faqs) ? settings.home.faqs : [
                        { q: 'Which areas do you cover?', a: 'Greater London, West London and Surrey, plus up to 30 miles outside the M25.' },
                        { q: 'Are you insured and licensed?', a: 'Yes, fully insured and licensed, with a satisfaction guarantee on every job.' },
                        { q: 'Do you offer colour advice?', a: 'Yes. Free colour consultations come with every quote.' },
                      ]).map((faq, idx) => (
                        <div
                          key={idx}
                          style={{
                            background: '#f8fafc',
                            border: '1px solid #e2e8f0',
                            borderRadius: '10px',
                            padding: '14px 16px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '10px',
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#475569' }}>
                              FAQ Question #{idx + 1}
                            </span>
                            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                              {(settings?.home?.faqs?.length || 0) > 1 && (
                                <select
                                  aria-label={`Move FAQ ${idx + 1} to position`}
                                  value={idx + 1}
                                  onChange={(e) => {
                                    const targetIdx = Number(e.target.value) - 1;
                                    const list = [...(settings?.home?.faqs || [])];
                                    if (Number.isNaN(targetIdx) || targetIdx < 0 || targetIdx >= list.length || targetIdx === idx) return;
                                    const [moved] = list.splice(idx, 1);
                                    list.splice(targetIdx, 0, moved);
                                    updateSettingField('home', 'faqs', list);
                                  }}
                                  style={{
                                    padding: '2px 6px',
                                    borderRadius: '4px',
                                    border: '1px solid #cbd5e1',
                                    background: '#ffffff',
                                    color: '#334155',
                                    fontSize: '0.72rem',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                  }}
                                >
                                  {settings.home.faqs.map((_, posIdx) => (
                                    <option key={posIdx} value={posIdx + 1}>
                                      #{posIdx + 1}
                                    </option>
                                  ))}
                                </select>
                              )}
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveFaqItem(idx, -1)}
                                title="Move Up"
                                style={{
                                  padding: '2px 8px',
                                  borderRadius: '4px',
                                  border: '1px solid #cbd5e1',
                                  background: '#ffffff',
                                  cursor: idx === 0 ? 'not-allowed' : 'pointer',
                                  opacity: idx === 0 ? 0.4 : 1,
                                  fontSize: '0.72rem',
                                }}
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                disabled={idx === ((settings?.home?.faqs && settings.home.faqs.length) || 3) - 1}
                                onClick={() => moveFaqItem(idx, 1)}
                                title="Move Down"
                                style={{
                                  padding: '2px 8px',
                                  borderRadius: '4px',
                                  border: '1px solid #cbd5e1',
                                  background: '#ffffff',
                                  cursor: idx === ((settings?.home?.faqs && settings.home.faqs.length) || 3) - 1 ? 'not-allowed' : 'pointer',
                                  opacity: idx === ((settings?.home?.faqs && settings.home.faqs.length) || 3) - 1 ? 0.4 : 1,
                                  fontSize: '0.72rem',
                                }}
                              >
                                ↓
                              </button>
                              <button
                                type="button"
                                onClick={() => removeFaqItem(idx)}
                                title="Delete Question"
                                style={{
                                  padding: '2px 8px',
                                  borderRadius: '4px',
                                  border: '1px solid #fecaca',
                                  background: '#fef2f2',
                                  color: '#dc2626',
                                  cursor: 'pointer',
                                  fontSize: '0.72rem',
                                  fontWeight: 700,
                                }}
                              >
                                ✕
                              </button>
                            </div>
                          </div>

                          <div>
                            <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b' }}>Question</label>
                            <input
                              type="text"
                              value={faq.q || ''}
                              onChange={(e) => updateFaqItem(idx, 'q', e.target.value)}
                              placeholder="e.g. Which areas do you cover?"
                              style={{ width: '100%', marginTop: '3px', padding: '8px 10px', borderRadius: '6px', background: '#ffffff', border: '1px solid #cbd5e1', fontSize: '0.84rem', fontWeight: 600 }}
                            />
                          </div>

                          <div>
                            <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b' }}>Answer</label>
                            <textarea
                              rows={2}
                              value={faq.a || ''}
                              onChange={(e) => updateFaqItem(idx, 'a', e.target.value)}
                              placeholder="e.g. Greater London, West London and Surrey..."
                              style={{ width: '100%', marginTop: '3px', padding: '8px 10px', borderRadius: '6px', background: '#ffffff', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>

              {/* RIGHT SIDE: 1:1 Real Website Live Preview Mockup Frame */}
              {renderLiveBrowserPreview({
                path: '/',
                previewTitle: 'Live Website Preview',
                actionLabel: 'Save & Publish Home Page',
                onAction: () => handleSaveSettings('Home Page'),
              })}

            </div>

          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 8: FOOTER MANAGER (4 COLUMNS + LIVE PREVIEW)          */}
        {/* ========================================================= */}
        {activeTab === 'footer' && (
          <div className="ar-tab-pad" style={{ padding: '28px 36px', display: 'flex', flexDirection: 'column', gap: '22px' }}>

            <div style={{ background: '#ffffff', padding: '16px 24px', borderRadius: '14px', border: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <button
                  onClick={() => setActiveTab('dashboard')}
                  style={{ background: 'none', border: 'none', color: '#787878', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  ← Back to Dashboard
                </button>
                <div style={{ height: '18px', width: '1px', background: '#E5E7EB' }}></div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#505050' }}>Dynamic Footer Manager</h3>
                  <p style={{ margin: 0, fontSize: '0.76rem', color: '#787878' }}>Manage all 4 footer columns, quick links, contact details, business hours &amp; bottom bar</p>
                </div>
              </div>
              <button
                onClick={() => handleSaveSettings('Footer')}
                style={{ padding: '9px 20px', borderRadius: '8px', background: '#8F9C95', color: '#ffffff', border: 'none', fontSize: '0.85rem', fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 12px rgba(143, 156, 149, 0.3)' }}
              >
                💾 Save Footer Changes
              </button>
            </div>

            <div className="ar-split-layout" style={{ display: 'grid', gridTemplateColumns: '1fr 1.05fr', gap: '24px', alignItems: 'start' }}>

              {/* Left Side: All 4 Footer Columns + Bottom Bar */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

                {/* Top Callout & Quick Quote Bar */}
                <div style={{ background: '#ffffff', padding: '22px 24px', borderRadius: '14px', border: '1px solid #E5E7EB', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#505050' }}>Top Callout &amp; Quick Quote Bar</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#787878' }}>Kicker Label</label>
                      <input
                        type="text"
                        value={settings?.footer?.calloutKicker ?? 'Free consultation'}
                        onChange={(e) => updateSettingField('footer', 'calloutKicker', e.target.value)}
                        style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.84rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#787878' }}>Email Field Label</label>
                      <input
                        type="text"
                        value={settings?.footer?.subscribeLabel ?? 'Your email for a quote'}
                        onChange={(e) => updateSettingField('footer', 'subscribeLabel', e.target.value)}
                        style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.84rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#787878' }}>Headline Prefix</label>
                      <input
                        type="text"
                        value={settings?.footer?.calloutHeadline ?? 'Walls finished with'}
                        onChange={(e) => updateSettingField('footer', 'calloutHeadline', e.target.value)}
                        style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.84rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#787878' }}>Headline Italic Word</label>
                      <input
                        type="text"
                        value={settings?.footer?.calloutEm ?? 'craftsmanship.'}
                        onChange={(e) => updateSettingField('footer', 'calloutEm', e.target.value)}
                        style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.84rem' }}
                      />
                    </div>
                  </div>
                </div>

                {/* Column 1: Brand Logo & About Text */}
                <div style={{ background: '#ffffff', padding: '22px 24px', borderRadius: '14px', border: '1px solid #E5E7EB', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#505050' }}>Column 1: Brand &amp; About Text</h4>
                  <div>
                    <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#787878' }}>About Text</label>
                    <textarea
                      rows={3}
                      value={settings?.footer?.aboutText || ''}
                      onChange={(e) => updateSettingField('footer', 'aboutText', e.target.value)}
                      placeholder="Professional painters and decorators across Surrey, London and Greater London..."
                      style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.84rem', resize: 'vertical' }}
                    />
                  </div>
                </div>

                {/* Column 2: Services Links */}
                <div style={{ background: '#ffffff', padding: '22px 24px', borderRadius: '14px', border: '1px solid #E5E7EB', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#505050' }}>Column 2: Services Links</h4>
                    <button
                      type="button"
                      onClick={addFooterServiceLink}
                      style={{ padding: '5px 10px', borderRadius: '6px', background: '#EDF1EF', color: '#12251F', border: '1px solid #D5DDD9', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                    >
                      + Add Link
                    </button>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#787878' }}>Column Heading</label>
                    <input
                      type="text"
                      value={settings?.footer?.servicesHeading ?? 'Services'}
                      onChange={(e) => updateSettingField('footer', 'servicesHeading', e.target.value)}
                      placeholder="Services"
                      style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.84rem', fontWeight: 600 }}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#787878' }}>Service Links (Label &amp; URL)</label>
                    {getFooterServices(settings).map((item, idx) => (
                      <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '8px', alignItems: 'center' }}>
                        <input
                          type="text"
                          value={item.label || ''}
                          onChange={(e) => updateFooterServiceLink(idx, 'label', e.target.value)}
                          placeholder="Service name"
                          style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.82rem' }}
                        />
                        <input
                          type="text"
                          value={item.href || ''}
                          onChange={(e) => updateFooterServiceLink(idx, 'href', e.target.value)}
                          placeholder="/services/..."
                          style={{ width: '100%', padding: '7px 10px', borderRadius: '6px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.82rem', color: '#787878' }}
                        />
                        <button
                          type="button"
                          onClick={() => removeFooterServiceLink(idx)}
                          title="Remove link"
                          style={{ padding: '7px 10px', borderRadius: '6px', background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Column 3: Contact Details */}
                <div style={{ background: '#ffffff', padding: '22px 24px', borderRadius: '14px', border: '1px solid #E5E7EB', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#505050' }}>Column 3: Contact Us</h4>
                  <div>
                    <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#787878' }}>Column Heading</label>
                    <input
                      type="text"
                      value={settings?.footer?.contactHeading ?? 'Contact us'}
                      onChange={(e) => updateSettingField('footer', 'contactHeading', e.target.value)}
                      placeholder="Contact us"
                      style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.84rem', fontWeight: 600 }}
                    />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#787878' }}>Phone 1 (Mobile)</label>
                      <input
                        type="text"
                        value={settings?.footer?.phone1 || ''}
                        onChange={(e) => updateSettingField('footer', 'phone1', e.target.value)}
                        style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.84rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#787878' }}>Phone 2 (Office)</label>
                      <input
                        type="text"
                        value={settings?.footer?.phone2 || ''}
                        onChange={(e) => updateSettingField('footer', 'phone2', e.target.value)}
                        style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.84rem' }}
                      />
                    </div>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#787878' }}>Email</label>
                    <input
                      type="email"
                      value={settings?.footer?.email || ''}
                      onChange={(e) => updateSettingField('footer', 'email', e.target.value)}
                      style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.84rem' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#787878' }}>Address</label>
                    <input
                      type="text"
                      value={settings?.footer?.address || ''}
                      onChange={(e) => updateSettingField('footer', 'address', e.target.value)}
                      style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.84rem' }}
                    />
                  </div>
                </div>

                {/* Column 4: Business Hours */}
                <div style={{ background: '#ffffff', padding: '22px 24px', borderRadius: '14px', border: '1px solid #E5E7EB', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#505050' }}>Column 4: Business Hours</h4>
                  <div>
                    <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#787878' }}>Column Heading</label>
                    <input
                      type="text"
                      value={settings?.footer?.hoursHeading ?? 'Business hours'}
                      onChange={(e) => updateSettingField('footer', 'hoursHeading', e.target.value)}
                      placeholder="Business hours"
                      style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.84rem', fontWeight: 600 }}
                    />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#787878' }}>Mon–Fri</label>
                      <input
                        type="text"
                        value={settings?.footer?.hoursWeekday || ''}
                        onChange={(e) => updateSettingField('footer', 'hoursWeekday', e.target.value)}
                        style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.8rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#787878' }}>Saturday</label>
                      <input
                        type="text"
                        value={settings?.footer?.hoursSaturday || ''}
                        onChange={(e) => updateSettingField('footer', 'hoursSaturday', e.target.value)}
                        style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.8rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#787878' }}>Sunday</label>
                      <input
                        type="text"
                        value={settings?.footer?.hoursSunday || 'Sunday: on request'}
                        onChange={(e) => updateSettingField('footer', 'hoursSunday', e.target.value)}
                        style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.8rem' }}
                      />
                    </div>
                  </div>
                </div>

                {/* Section 5: Bottom Bar & Watermark */}
                <div style={{ background: '#ffffff', padding: '22px 24px', borderRadius: '14px', border: '1px solid #E5E7EB', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#505050' }}>Section 5: Bottom Bar &amp; Watermark</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#787878' }}>Copyright Text (Left)</label>
                      <input
                        type="text"
                        value={settings?.footer?.copyright || ''}
                        onChange={(e) => updateSettingField('footer', 'copyright', e.target.value)}
                        placeholder="© 2026 AR Matt & Gloss Decorators"
                        style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.82rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#787878' }}>Service Regions (Right)</label>
                      <input
                        type="text"
                        value={settings?.footer?.bottomLocation ?? 'SURREY · LONDON · GREATER LONDON'}
                        onChange={(e) => updateSettingField('footer', 'bottomLocation', e.target.value)}
                        placeholder="SURREY · LONDON · GREATER LONDON"
                        style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.82rem' }}
                      />
                    </div>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#787878' }}>Background Watermark Text</label>
                    <input
                      type="text"
                      value={settings?.footer?.watermarkText ?? 'AR MATT & GLOSS'}
                      onChange={(e) => updateSettingField('footer', 'watermarkText', e.target.value)}
                      placeholder="AR MATT & GLOSS"
                      style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.82rem' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#787878' }}>Locations Heading</label>
                    <input
                      type="text"
                      value={settings?.footer?.locationsHeading ?? 'London Locations'}
                      onChange={(e) => updateSettingField('footer', 'locationsHeading', e.target.value)}
                      placeholder="London Locations"
                      style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.82rem' }}
                    />
                  </div>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#787878' }}>
                        London Locations
                      </label>
                      <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#15803d', background: '#dcfce7', padding: '2px 8px', borderRadius: '10px' }}>
                        {Array.isArray(settings?.footer?.locations) ? settings.footer.locations.length : 66} locations
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: '6px', marginBottom: '10px' }}>
                      <input
                        type="text"
                        id="new-footer-location-input"
                        placeholder="Add new location (e.g. Soho)..."
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            const val = e.currentTarget.value.trim();
                            if (!val) return;
                            const current = Array.isArray(settings?.footer?.locations) && settings.footer.locations.length > 0
                              ? settings.footer.locations
                              : [
                                  'Kensington', 'Chelsea', 'Sloane Square', 'Notting Hill', 'Holland Park', 'Earls Court',
                                  'Belgravia', 'Westminster', 'Oxford Street', 'Bond Street', 'Soho', 'Fitzrovia',
                                  'Covent Garden', 'Green Park', 'Marble Arch', 'Pimlico', 'Bayswater', 'Marylebone',
                                  'Baker Street', 'Paddington', 'Holborn', 'City Of London', 'Canary Wharf', 'Maida Vale',
                                  'St John’s Wood', 'Camden Town', 'Belsize Park', 'Hampstead', 'Fulham', 'Hammersmith',
                                  'Barons Court', 'Shepherd’s Bush', 'Ravenscourt', 'Chiswick', 'Stamford Brook',
                                  'Turnham Green', 'Acton', 'Ealing', 'Battersea', 'Clapham', 'Wandsworth', 'Richmond',
                                  'Kew', 'Sheen', 'Barnes', 'Putney', 'Petersham', 'Mortlake', 'St Margarets', 'Kingston',
                                  'Teddington', 'Hampton', 'Twickenham', 'Wimbledon', 'Golders Green', 'Archway',
                                  'Finsbury', 'Islington', 'Kilburn', 'Willesden', 'Cricklewood', 'Hendon', 'Finchley',
                                  'Muswell Hill', 'Southgate', 'Wembley',
                                ];
                            updateSettingField('footer', 'locations', [...current, val]);
                            e.currentTarget.value = '';
                          }
                        }}
                        style={{ flex: 1, padding: '8px 10px', borderRadius: '8px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.82rem' }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const input = document.getElementById('new-footer-location-input');
                          const val = input?.value?.trim();
                          if (!val) return;
                          const current = Array.isArray(settings?.footer?.locations) && settings.footer.locations.length > 0
                            ? settings.footer.locations
                            : [
                                'Kensington', 'Chelsea', 'Sloane Square', 'Notting Hill', 'Holland Park', 'Earls Court',
                                'Belgravia', 'Westminster', 'Oxford Street', 'Bond Street', 'Soho', 'Fitzrovia',
                                'Covent Garden', 'Green Park', 'Marble Arch', 'Pimlico', 'Bayswater', 'Marylebone',
                                'Baker Street', 'Paddington', 'Holborn', 'City Of London', 'Canary Wharf', 'Maida Vale',
                                'St John’s Wood', 'Camden Town', 'Belsize Park', 'Hampstead', 'Fulham', 'Hammersmith',
                                'Barons Court', 'Shepherd’s Bush', 'Ravenscourt', 'Chiswick', 'Stamford Brook',
                                'Turnham Green', 'Acton', 'Ealing', 'Battersea', 'Clapham', 'Wandsworth', 'Richmond',
                                'Kew', 'Sheen', 'Barnes', 'Putney', 'Petersham', 'Mortlake', 'St Margarets', 'Kingston',
                                'Teddington', 'Hampton', 'Twickenham', 'Wimbledon', 'Golders Green', 'Archway',
                                'Finsbury', 'Islington', 'Kilburn', 'Willesden', 'Cricklewood', 'Hendon', 'Finchley',
                                'Muswell Hill', 'Southgate', 'Wembley',
                              ];
                          updateSettingField('footer', 'locations', [...current, val]);
                          input.value = '';
                        }}
                        style={{ padding: '8px 14px', borderRadius: '8px', background: '#12251F', color: '#ffffff', border: 'none', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}
                      >
                        + Add
                      </button>
                    </div>

                    <div
                      style={{
                        maxHeight: '220px',
                        overflowY: 'auto',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '6px',
                        padding: '10px',
                        borderRadius: '8px',
                        background: '#F9F9F9',
                        border: '1px solid #E5E7EB',
                      }}
                    >
                      {(Array.isArray(settings?.footer?.locations)
                        ? settings.footer.locations
                        : [
                            'Kensington', 'Chelsea', 'Sloane Square', 'Notting Hill', 'Holland Park', 'Earls Court',
                            'Belgravia', 'Westminster', 'Oxford Street', 'Bond Street', 'Soho', 'Fitzrovia',
                            'Covent Garden', 'Green Park', 'Marble Arch', 'Pimlico', 'Bayswater', 'Marylebone',
                            'Baker Street', 'Paddington', 'Holborn', 'City Of London', 'Canary Wharf', 'Maida Vale',
                            'St John’s Wood', 'Camden Town', 'Belsize Park', 'Hampstead', 'Fulham', 'Hammersmith',
                            'Barons Court', 'Shepherd’s Bush', 'Ravenscourt', 'Chiswick', 'Stamford Brook',
                            'Turnham Green', 'Acton', 'Ealing', 'Battersea', 'Clapham', 'Wandsworth', 'Richmond',
                            'Kew', 'Sheen', 'Barnes', 'Putney', 'Petersham', 'Mortlake', 'St Margarets', 'Kingston',
                            'Teddington', 'Hampton', 'Twickenham', 'Wimbledon', 'Golders Green', 'Archway',
                            'Finsbury', 'Islington', 'Kilburn', 'Willesden', 'Cricklewood', 'Hendon', 'Finchley',
                            'Muswell Hill', 'Southgate', 'Wembley',
                          ]
                      ).map((loc, idx, arr) => (
                        <span
                          key={idx}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '4px 10px',
                            borderRadius: '20px',
                            background: '#ffffff',
                            border: '1px solid #cbd5e1',
                            fontSize: '0.76rem',
                            fontWeight: 600,
                            color: '#334155',
                          }}
                        >
                          <span style={{ color: '#94a3b8', fontSize: '0.68rem' }}>{idx + 1}.</span>
                          {loc}
                          <button
                            type="button"
                            title={`Remove ${loc}`}
                            onClick={() => updateSettingField('footer', 'locations', arr.filter((_, i) => i !== idx))}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#ef4444',
                              fontWeight: 800,
                              fontSize: '0.82rem',
                              cursor: 'pointer',
                              padding: 0,
                              lineHeight: 1,
                            }}
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

              </div>

              {/* Right Side: Light-Grey 4-Column Editorial Footer Live Preview */}
              <div className="ar-preview-sticky" style={{ position: 'sticky', top: '84px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ background: '#F4F5F4', borderRadius: '16px', padding: '24px 22px 18px', color: '#505050', border: '1px solid #E5E7EB', boxShadow: '0 8px 24px rgba(0,0,0,0.06)' }}>
                  <div style={{ fontSize: '0.66rem', fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#787878', marginBottom: '14px' }}>
                    Live 4-Column Footer Preview
                  </div>

                  {/* 4 Columns matching public Footer */}
                  <div className="ar-footer-preview-grid" style={{ display: 'grid', gridTemplateColumns: '1.35fr 1fr 1.1fr 1fr', gap: '14px', alignItems: 'start', fontSize: '0.72rem' }}>
                    {/* Col 1: Brand & About */}
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                        <img
                          src="/assets/images/header-logo.jpg"
                          alt="Logo"
                          style={{ height: '24px', width: 'auto', mixBlendMode: 'multiply' }}
                        />
                        <span style={{ fontFamily: "'Book Antiqua', Georgia, serif", fontWeight: 700, fontSize: '0.68rem', color: '#12251F', lineHeight: 1.1 }}>
                          AR MATT &amp; GLOSS
                        </span>
                      </div>
                      <p style={{ margin: 0, color: '#787878', fontSize: '0.7rem', lineHeight: '1.5' }}>
                        {settings?.footer?.aboutText}
                      </p>
                    </div>

                    {/* Col 2: Services */}
                    <div>
                      <h5 style={{ margin: '0 0 8px', color: '#787878', fontSize: '0.62rem', textTransform: 'uppercase', letterSpacing: '0.14em', fontWeight: 700 }}>
                        {settings?.footer?.servicesHeading || 'Services'}
                      </h5>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', color: '#505050' }}>
                        {getFooterServices(settings).map((s, idx) => (
                          <div key={idx}>{s.label}</div>
                        ))}
                      </div>
                    </div>

                    {/* Col 3: Contact us */}
                    <div>
                      <h5 style={{ margin: '0 0 8px', color: '#787878', fontSize: '0.62rem', textTransform: 'uppercase', letterSpacing: '0.14em', fontWeight: 700 }}>
                        {settings?.footer?.contactHeading || 'Contact us'}
                      </h5>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', color: '#505050', wordBreak: 'break-word' }}>
                        <div>{settings?.footer?.phone1}</div>
                        <div>{settings?.footer?.phone2}</div>
                        <div>{settings?.footer?.email}</div>
                        <div>{settings?.footer?.address}</div>
                      </div>
                    </div>

                    {/* Col 4: Business hours */}
                    <div>
                      <h5 style={{ margin: '0 0 8px', color: '#787878', fontSize: '0.62rem', textTransform: 'uppercase', letterSpacing: '0.14em', fontWeight: 700 }}>
                        {settings?.footer?.hoursHeading || 'Business hours'}
                      </h5>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', color: '#505050' }}>
                        <div>{settings?.footer?.hoursWeekday}</div>
                        <div>{settings?.footer?.hoursSaturday}</div>
                        <div>{settings?.footer?.hoursSunday || 'Sunday: on request'}</div>
                      </div>
                    </div>
                  </div>

                  {/* London Locations Live Preview */}
                  <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid #E5E7EB' }}>
                    <h5
                      style={{
                        margin: '0 0 8px',
                        color: '#c5a880',
                        fontSize: '0.68rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.12em',
                        fontWeight: 900,
                        borderBottom: '2px solid #c5a880',
                        display: 'inline-block',
                        paddingBottom: '2px',
                      }}
                    >
                      {settings?.footer?.locationsHeading || 'London Locations'}
                    </h5>
                    <div
                      className="ar-footer-locations-grid"
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
                        gap: '3px 8px',
                        fontSize: '0.62rem',
                        color: '#505050',
                      }}
                    >
                      {(Array.isArray(settings?.footer?.locations) && settings.footer.locations.length > 0
                        ? settings.footer.locations
                        : [
                            'Kensington', 'Chelsea', 'Sloane Square', 'Notting Hill', 'Holland Park', 'Earls Court',
                            'Belgravia', 'Westminster', 'Oxford Street', 'Bond Street', 'Soho', 'Fitzrovia',
                            'Covent Garden', 'Green Park', 'Marble Arch', 'Pimlico', 'Bayswater', 'Marylebone',
                            'Baker Street', 'Paddington', 'Holborn', 'City Of London', 'Canary Wharf', 'Maida Vale',
                            'St John’s Wood', 'Camden Town', 'Belsize Park', 'Hampstead', 'Fulham', 'Hammersmith',
                            'Barons Court', 'Shepherd’s Bush', 'Ravenscourt', 'Chiswick', 'Stamford Brook',
                            'Turnham Green', 'Acton', 'Ealing', 'Battersea', 'Clapham', 'Wandsworth', 'Richmond',
                            'Kew', 'Sheen', 'Barnes', 'Putney', 'Petersham', 'Mortlake', 'St Margarets', 'Kingston',
                            'Teddington', 'Hampton', 'Twickenham', 'Wimbledon', 'Golders Green', 'Archway',
                            'Finsbury', 'Islington', 'Kilburn', 'Willesden', 'Cricklewood', 'Hendon', 'Finchley',
                            'Muswell Hill', 'Southgate', 'Wembley',
                          ]
                      ).map((loc, idx) => (
                          <span key={idx} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {loc}
                          </span>
                        ))}
                    </div>
                  </div>

                  {/* Watermark preview */}
                  <div style={{ marginTop: '18px', paddingBottom: '8px', textAlign: 'center', fontFamily: "'Book Antiqua', Georgia, serif", fontSize: '1.65rem', fontWeight: 700, letterSpacing: '0.06em', color: 'rgba(18, 37, 31, 0.085)', userSelect: 'none' }}>
                    {settings?.footer?.watermarkText || 'AR MATT & GLOSS'}
                  </div>

                  {/* Bottom Baseline */}
                  <div style={{ marginTop: '4px', paddingTop: '10px', borderTop: '1px solid rgba(0,0,0,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap', fontSize: '0.62rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#787878' }}>
                    <span>{settings?.footer?.copyright}</span>
                    <span>{settings?.footer?.bottomLocation || 'SURREY · LONDON · GREATER LONDON'}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleSaveSettings('Footer')}
                  style={{ width: '100%', padding: '12px', borderRadius: '10px', background: '#8F9C95', color: '#ffffff', fontWeight: 800, border: 'none', cursor: 'pointer', fontSize: '0.9rem' }}
                >
                  💾 Save All Footer Changes
                </button>
              </div>

            </div>

          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 9: GLOBAL SITE SETTINGS & CONTACT                     */}
        {/* ========================================================= */}
        {activeTab === 'settings' && (
          <div className="ar-tab-pad" style={{ padding: '28px 36px', display: 'flex', flexDirection: 'column', gap: '22px' }}>

            <div style={{ background: '#ffffff', padding: '16px 24px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setActiveTab('dashboard')}
                  style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  ← Back to Dashboard
                </button>
                <div style={{ height: '18px', width: '1px', background: '#e2e8f0' }}></div>
                <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>Contact Manager</h3>
                <span style={{ background: '#dcfce7', color: '#15803d', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '12px' }}>
                  ● Live on Site
                </span>
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <a
                  href="/contact"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ padding: '9px 16px', borderRadius: '8px', background: '#f8fafc', color: '#334155', border: '1px solid #cbd5e1', fontSize: '0.84rem', fontWeight: 700, textDecoration: 'none' }}
                >
                  Live Site ↗
                </a>
                <button
                  type="button"
                  onClick={() => handleSaveSettings('Contact Page')}
                  style={{ padding: '9px 20px', borderRadius: '8px', background: '#8F9C95', color: '#ffffff', border: 'none', fontSize: '0.85rem', fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 12px rgba(143, 156, 149, 0.3)' }}
                >
                  Update Live Site
                </button>
              </div>
            </div>

            {/* Settings Sections */}
            <div className="ar-split-layout" style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.95fr', gap: '24px', alignItems: 'start' }}>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

                {/* WhatsApp Floating Button */}
                <div style={{ background: '#ffffff', padding: '22px 24px', borderRadius: '14px', border: '1px solid #E5E7EB', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span>💬</span>
                      <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#505050' }}>WHATSAPP FLOATING BUTTON</h4>
                    </div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', fontWeight: 700, color: '#505050', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={settings?.whatsapp?.enabled ?? true}
                        onChange={(e) => updateSettingField('whatsapp', 'enabled', e.target.checked)}
                      />
                      Enable Button
                    </label>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#787878' }}>WhatsApp Number (with country code, e.g. 447309092376)</label>
                    <input
                      type="text"
                      value={settings?.whatsapp?.phone || ''}
                      onChange={(e) => updateSettingField('whatsapp', 'phone', e.target.value)}
                      style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.84rem' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#787878' }}>Default Pre-filled Message</label>
                    <input
                      type="text"
                      value={settings?.whatsapp?.message || ''}
                      onChange={(e) => updateSettingField('whatsapp', 'message', e.target.value)}
                      style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.84rem' }}
                    />
                  </div>
                </div>

                {/* Company Contact Info */}
                <div style={{ background: '#ffffff', padding: '22px 24px', borderRadius: '14px', border: '1px solid #E5E7EB', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>📞</span>
                    <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#505050' }}>OFFICIAL CONTACTS &amp; SUPPORT</h4>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#787878' }}>Phone 1 (Mobile)</label>
                      <input
                        type="text"
                        value={settings?.company?.phone1 || ''}
                        onChange={(e) => updateSettingField('company', 'phone1', e.target.value)}
                        style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.84rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#787878' }}>Phone 2 (Office)</label>
                      <input
                        type="text"
                        value={settings?.company?.phone2 || ''}
                        onChange={(e) => updateSettingField('company', 'phone2', e.target.value)}
                        style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.84rem' }}
                      />
                    </div>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#787878' }}>Email</label>
                    <input
                      type="email"
                      value={settings?.company?.email || ''}
                      onChange={(e) => updateSettingField('company', 'email', e.target.value)}
                      style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.84rem' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#787878' }}>Office Postal Address</label>
                    <input
                      type="text"
                      value={settings?.company?.address || ''}
                      onChange={(e) => updateSettingField('company', 'address', e.target.value)}
                      style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.84rem' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#787878' }}>Service Coverage Area</label>
                    <input
                      type="text"
                      value={settings?.company?.coverage || ''}
                      onChange={(e) => updateSettingField('company', 'coverage', e.target.value)}
                      style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#F9F9F9', border: '1px solid #D1D5DB', fontSize: '0.84rem' }}
                    />
                  </div>
                </div>

                <ContactPageEditor
                  settings={settings}
                  setSettings={setSettings}
                  onSave={handleSaveSettings}
                />

              </div>

              {/* Right Side: Live Contact Page Preview */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {renderLiveBrowserPreview({
                  path: '/contact',
                  previewTitle: 'Contact Page Live Preview',
                  actionLabel: 'Save & Apply All Settings',
                  onAction: () => handleSaveSettings('Contact Page'),
                })}
              </div>

            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 10: LIMEWASH PAGE MANAGER                             */}
        {/* ========================================================= */}
        {activeTab === 'limewash' && (
          <div className="ar-tab-pad" style={{ padding: '28px 36px', display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <div style={{ background: '#ffffff', padding: '16px 24px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setActiveTab('dashboard')}
                  style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  ← Back to Dashboard
                </button>
                <div style={{ height: '18px', width: '1px', background: '#e2e8f0' }}></div>
                <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>Limewash Manager</h3>
                <span style={{ background: '#dcfce7', color: '#15803d', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '12px' }}>
                  ● Live on Site
                </span>
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <a
                  href="/services/limewash-specialist"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ padding: '9px 16px', borderRadius: '8px', background: '#f8fafc', color: '#334155', border: '1px solid #cbd5e1', fontSize: '0.84rem', fontWeight: 700, textDecoration: 'none' }}
                >
                  Live Site ↗
                </a>
                <button
                  type="button"
                  onClick={() => handleSaveSettings('Limewash Specialist Page')}
                  style={{ padding: '9px 20px', borderRadius: '8px', background: '#8F9C95', color: '#ffffff', border: 'none', fontSize: '0.85rem', fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 12px rgba(143, 156, 149, 0.3)' }}
                >
                  Update Live Site
                </button>
              </div>
            </div>

            <div className="ar-split-layout" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.25fr) minmax(0, 1fr)', gap: '24px', alignItems: 'start' }}>
              <LimewashPageEditor
                settings={settings}
                setSettings={setSettings}
                onSave={handleSaveSettings}
              />

              {renderLiveBrowserPreview({
                path: '/services/limewash-specialist',
                previewTitle: 'Limewash Specialist Live Preview',
                actionLabel: 'Save & Publish Limewash Page',
                onAction: () => handleSaveSettings('Limewash Specialist Page'),
              })}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 11: ADMIN MANAGER (USERNAME & PASSWORD)               */}
        {/* ========================================================= */}
        {activeTab === 'admin-manager' && (
          <div className="ar-tab-pad" style={{ padding: '28px 36px', display: 'flex', flexDirection: 'column', gap: '22px' }}>
            {/* Top Action Ribbon */}
            <div style={{ background: '#ffffff', padding: '16px 24px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setActiveTab('dashboard')}
                  style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  ← Back to Dashboard
                </button>
                <div style={{ height: '18px', width: '1px', background: '#e2e8f0' }}></div>
                <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>Admin Manager</h3>
                <span style={{ background: '#dcfce7', color: '#15803d', fontSize: '0.72rem', fontWeight: 800, padding: '3px 8px', borderRadius: '12px' }}>
                  ● Signed in as {adminUser}
                </span>
              </div>
              <button
                type="button"
                disabled={savingAdminCreds}
                onClick={handleSaveAdminCredentials}
                style={{
                  padding: '9px 20px',
                  borderRadius: '8px',
                  background: '#8F9C95',
                  color: '#ffffff',
                  border: 'none',
                  fontSize: '0.85rem',
                  fontWeight: 800,
                  cursor: savingAdminCreds ? 'not-allowed' : 'pointer',
                  opacity: savingAdminCreds ? 0.7 : 1,
                  boxShadow: '0 4px 12px rgba(143, 156, 149, 0.3)',
                }}
              >
                {savingAdminCreds ? 'Updating...' : 'Save Credentials'}
              </button>
            </div>

            <div style={{ maxWidth: '720px', width: '100%' }}>
              {/* Update Username & Password Form */}
              <form
                onSubmit={handleSaveAdminCredentials}
                style={{ background: '#ffffff', padding: '24px 26px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '16px' }}
              >
                <div style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>
                  <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>
                    UPDATE USERNAME &amp; PASSWORD
                  </h4>
                  <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: '#64748b' }}>
                    Change your admin portal username or password. Enter your current password to confirm.
                  </p>
                </div>

                {adminCredStatus.error && (
                  <div style={{ padding: '11px 14px', borderRadius: '10px', background: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', fontSize: '0.82rem', fontWeight: 600 }}>
                    {adminCredStatus.error}
                  </div>
                )}

                {adminCredStatus.success && (
                  <div style={{ padding: '11px 14px', borderRadius: '10px', background: '#EDF1EF', border: '1px solid #D5DDD9', color: '#12251F', fontSize: '0.82rem', fontWeight: 700 }}>
                    {adminCredStatus.success}
                  </div>
                )}

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase', marginBottom: '6px' }}>
                    Admin Username *
                  </label>
                  <input
                    type="text"
                    value={adminCredForm.newUsername}
                    onChange={(e) => setAdminCredForm((prev) => ({ ...prev, newUsername: e.target.value }))}
                    placeholder="Enter username (min 3 characters)"
                    autoComplete="username"
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.88rem', fontWeight: 600, color: '#0f172a' }}
                  />
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label style={{ fontSize: '0.75rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
                      Current Password *
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowCredPass((p) => ({ ...p, current: !p.current }))}
                      style={{ background: 'none', border: 'none', color: '#78857E', fontSize: '0.74rem', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                    >
                      {showCredPass.current ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  <input
                    type={showCredPass.current ? 'text' : 'password'}
                    value={adminCredForm.currentPassword}
                    onChange={(e) => setAdminCredForm((prev) => ({ ...prev, currentPassword: e.target.value }))}
                    placeholder="Enter current password"
                    autoComplete="current-password"
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.88rem', fontWeight: 600, color: '#0f172a' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <label style={{ fontSize: '0.75rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
                        New Password
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowCredPass((p) => ({ ...p, next: !p.next }))}
                        style={{ background: 'none', border: 'none', color: '#78857E', fontSize: '0.74rem', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                      >
                        {showCredPass.next ? 'Hide' : 'Show'}
                      </button>
                    </div>
                    <input
                      type={showCredPass.next ? 'text' : 'password'}
                      value={adminCredForm.newPassword}
                      onChange={(e) => setAdminCredForm((prev) => ({ ...prev, newPassword: e.target.value }))}
                      placeholder="Leave blank to keep same"
                      autoComplete="new-password"
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.86rem', fontWeight: 600, color: '#0f172a' }}
                    />
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <label style={{ fontSize: '0.75rem', fontWeight: 800, color: '#475569', textTransform: 'uppercase' }}>
                        Confirm New Password
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowCredPass((p) => ({ ...p, confirm: !p.confirm }))}
                        style={{ background: 'none', border: 'none', color: '#78857E', fontSize: '0.74rem', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                      >
                        {showCredPass.confirm ? 'Hide' : 'Show'}
                      </button>
                    </div>
                    <input
                      type={showCredPass.confirm ? 'text' : 'password'}
                      value={adminCredForm.confirmPassword}
                      onChange={(e) => setAdminCredForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                      placeholder="Re-enter new password"
                      autoComplete="new-password"
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.86rem', fontWeight: 600, color: '#0f172a' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', paddingTop: '6px' }}>
                  <button
                    type="submit"
                    disabled={savingAdminCreds}
                    style={{
                      padding: '11px 22px',
                      borderRadius: '10px',
                      background: '#8F9C95',
                      color: '#ffffff',
                      fontWeight: 800,
                      border: 'none',
                      cursor: savingAdminCreds ? 'not-allowed' : 'pointer',
                      fontSize: '0.88rem',
                      opacity: savingAdminCreds ? 0.7 : 1,
                      boxShadow: '0 4px 12px rgba(143, 156, 149, 0.28)',
                    }}
                  >
                    {savingAdminCreds ? 'Saving Changes...' : 'Update Username & Password'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* ========================================================= */}
      {/* MODAL 1: LEAD DETAIL DRAWER                               */}
      {/* ========================================================= */}
      {selectedLead && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', justifyContent: 'flex-end', backdropFilter: 'blur(2px)' }}>
          <div className="ar-lead-drawer" style={{ width: '480px', maxWidth: '100%', background: '#ffffff', height: '100%', padding: '32px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px', boxShadow: '-8px 0 24px rgba(0,0,0,0.1)' }}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #F1F3F2', paddingBottom: '16px' }}>
              <div>
                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#78857E' }}>{selectedLead.id || selectedLead._id}</span>
                <h3 style={{ margin: '2px 0 0', fontSize: '1.25rem', fontWeight: 800, color: '#505050' }}>{selectedLead.name}</h3>
              </div>
              <button
                onClick={() => setSelectedLead(null)}
                style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1px solid #e2e8f0', background: '#f8fafc', cursor: 'pointer', fontWeight: 800 }}
              >
                ✕
              </button>
            </div>

            {/* Quick Actions */}
            <div className="ar-keep-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <a
                href={`tel:${selectedLead.phone}`}
                style={{ padding: '10px', borderRadius: '8px', background: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0', textAlign: 'center', textDecoration: 'none', fontWeight: 700, fontSize: '0.84rem' }}
              >
                📞 Call {selectedLead.phone}
              </a>
              <a
                href={`https://wa.me/${(selectedLead.phone || '').replace(/\D/g, '')}`}
                target="_blank"
                style={{ padding: '10px', borderRadius: '8px', background: '#25D366', color: '#ffffff', textAlign: 'center', textDecoration: 'none', fontWeight: 700, fontSize: '0.84rem' }}
              >
                💬 WhatsApp
              </a>
            </div>

            {/* Lead Details Card */}
            <div style={{ background: '#f8fafc', padding: '18px', borderRadius: '10px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.86rem' }}>
              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b' }}>REQUESTED SERVICE</div>
                <strong style={{ color: '#0f172a' }}>{selectedLead.service || 'General Painting'}</strong>
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b' }}>ESTIMATED BUDGET</div>
                <strong style={{ color: '#16a34a' }}>{selectedLead.budget || 'Custom Quote'}</strong>
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b' }}>POSTCODE / LOCATION</div>
                <strong style={{ color: '#0f172a' }}>{selectedLead.postcode || 'Not provided'}</strong>
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b' }}>LEAD SOURCE</div>
                <span>{selectedLead.source || 'Website'}</span>
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b' }}>INQUIRY MESSAGE / NOTES</div>
                <p style={{ margin: '4px 0 0', color: '#334155', lineHeight: '1.5' }}>
                  {selectedLead.details || 'No message provided.'}
                </p>
              </div>
            </div>

            {/* Change Status */}
            <div>
              <label style={{ fontSize: '0.76rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase' }}>Update Pipeline Status</label>
              <div className="ar-keep-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '8px' }}>
                {['New', 'Contacted', 'Quote Sent', 'Booked'].map((st) => (
                  <button
                    key={st}
                    onClick={() => handleStatusChange(selectedLead.id || selectedLead._id, st)}
                    style={{
                      padding: '8px',
                      borderRadius: '6px',
                      border: '1px solid',
                      borderColor: selectedLead.status === st ? '#8F9C95' : '#D1D5DB',
                      background: selectedLead.status === st ? '#EDF1EF' : '#ffffff',
                      color: selectedLead.status === st ? '#12251F' : '#505050',
                      fontWeight: 700,
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                    }}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 2: ADD / EDIT SERVICE                               */}
      {/* ========================================================= */}
      {showServiceModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div className="ar-modal-card" style={{ width: '560px', maxWidth: '100%', background: '#ffffff', borderRadius: '16px', padding: '28px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>
                {editingService ? 'Edit Service' : 'Add New Service'}
              </h3>
              <button onClick={() => setShowServiceModal(false)} style={{ border: 'none', background: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>

            <form onSubmit={handleSaveService} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '0.76rem', fontWeight: 700, color: '#475569' }}>Service Title *</label>
                <input name="title" defaultValue={editingService?.title || ''} required style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.76rem', fontWeight: 700, color: '#475569' }}>URL Slug *</label>
                  <input name="slug" defaultValue={editingService?.slug || ''} required style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.76rem', fontWeight: 700, color: '#475569' }}>Starting Price</label>
                  <input name="startingPrice" defaultValue={editingService?.startingPrice || '£450'} style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.76rem', fontWeight: 700, color: '#475569' }}>Subtitle / Short Catchphrase</label>
                <input name="sub" defaultValue={editingService?.sub || ''} style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
              </div>

              <div>
                <label style={{ fontSize: '0.76rem', fontWeight: 700, color: '#475569' }}>Description</label>
                <textarea name="desc" rows={3} defaultValue={editingService?.desc || ''} style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
              </div>

              <ImageUploadField
                label="Service Hero Photo"
                name="heroImage"
                value={editingService?.heroImage || ''}
                helperText="Upload service photo directly from device (Cloudinary CDN ready)"
              />

              <div>
                <label style={{ fontSize: '0.76rem', fontWeight: 700, color: '#475569' }}>Key Features (1 per line)</label>
                <textarea name="features" rows={3} defaultValue={(editingService?.features || []).join('\n')} style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer' }}>
                <input type="checkbox" name="active" defaultChecked={editingService?.active ?? true} />
                Live on Public Website
              </label>

              <button type="submit" style={{ padding: '12px', borderRadius: '8px', background: '#8F9C95', color: '#ffffff', fontWeight: 800, border: 'none', cursor: 'pointer', marginTop: '10px' }}>
                Save Service
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 3: ADD / EDIT PORTFOLIO                             */}
      {/* ========================================================= */}
      {showPortfolioModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div className="ar-modal-card" style={{ width: '520px', maxWidth: '100%', background: '#ffffff', borderRadius: '16px', padding: '28px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>
                {editingPortfolio ? 'Edit Project' : 'Add Portfolio Project'}
              </h3>
              <button onClick={() => setShowPortfolioModal(false)} style={{ border: 'none', background: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>

            <form onSubmit={handleSavePortfolio} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '0.76rem', fontWeight: 700, color: '#475569' }}>Project Title *</label>
                <input name="title" defaultValue={editingPortfolio?.title || ''} required style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.76rem', fontWeight: 700, color: '#475569' }}>Category</label>
                  <select name="category" defaultValue={editingPortfolio?.category || 'Interior'} style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
                    <option value="Interior">Interior</option>
                    <option value="Exterior">Exterior</option>
                    <option value="Limewash">Limewash</option>
                    <option value="Cabinets">Cabinets</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.76rem', fontWeight: 700, color: '#475569' }}>Location</label>
                  <input name="location" defaultValue={editingPortfolio?.location || 'Richmond, Surrey'} style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
                </div>
              </div>

              <ImageUploadField
                label="After / Completed Photo"
                name="imgAfter"
                required
                value={editingPortfolio?.imgAfter || ''}
                helperText="Upload finished project photo directly from device (Cloudinary CDN ready)"
              />

              <ImageUploadField
                label="Before / In-Progress Photo"
                name="imgBefore"
                value={editingPortfolio?.imgBefore || ''}
                helperText="Optional: Upload before photo for interactive comparison"
              />

              <div>
                <label style={{ fontSize: '0.76rem', fontWeight: 700, color: '#475569' }}>Editorial Note / Highlight</label>
                <input name="editorialNote" defaultValue={editingPortfolio?.editorialNote || 'Spaces made to feel like home'} style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer' }}>
                <input type="checkbox" name="active" defaultChecked={editingPortfolio?.active ?? true} />
                Show in Portfolio Gallery
              </label>

              <button type="submit" style={{ padding: '12px', borderRadius: '8px', background: '#8F9C95', color: '#ffffff', fontWeight: 800, border: 'none', cursor: 'pointer', marginTop: '10px' }}>
                Save Project
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 4: ADD / EDIT REVIEW                                */}
      {/* ========================================================= */}
      {showReviewModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div className="ar-modal-card" style={{ width: '520px', maxWidth: '100%', background: '#ffffff', borderRadius: '16px', padding: '28px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#0f172a' }}>
                {editingReview ? 'Edit Review' : 'Add Customer Review'}
              </h3>
              <button onClick={() => setShowReviewModal(false)} style={{ border: 'none', background: 'none', fontSize: '1.2rem', cursor: 'pointer' }}>✕</button>
            </div>

            <form onSubmit={handleSaveReview} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.76rem', fontWeight: 700, color: '#475569' }}>Customer Name *</label>
                  <input name="n" defaultValue={editingReview?.n || ''} required style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.76rem', fontWeight: 700, color: '#475569' }}>Location</label>
                  <input name="l" defaultValue={editingReview?.l || 'London'} style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.76rem', fontWeight: 700, color: '#475569' }}>Services Done (comma-separated)</label>
                <input name="t" defaultValue={(editingReview?.t || ['Interior']).join(', ')} style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
              </div>

              <div>
                <label style={{ fontSize: '0.76rem', fontWeight: 700, color: '#475569', display: 'block', marginBottom: '6px' }}>Star Rating</label>
                <input type="hidden" name="rating" value={reviewRating} />
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      aria-label={`Rate ${star} out of 5 stars`}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: '2px',
                        cursor: 'pointer',
                        fontSize: '1.65rem',
                        lineHeight: 1,
                        color: star <= reviewRating ? '#f59e0b' : '#cbd5e1',
                        transition: 'transform 0.15s ease, color 0.15s ease',
                      }}
                    >
                      ★
                    </button>
                  ))}
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#475569', marginLeft: '6px' }}>
                    {reviewRating} / 5
                  </span>
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.76rem', fontWeight: 700, color: '#475569' }}>Review / Testimonial Quote *</label>
                <textarea name="q" rows={4} defaultValue={editingReview?.q || ''} required style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', lineHeight: '1.5' }} />
              </div>

              <div style={{ display: 'flex', gap: '20px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer' }}>
                  <input type="checkbox" name="verified" defaultChecked={editingReview?.verified ?? true} />
                  Verified Client
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer' }}>
                  <input type="checkbox" name="active" defaultChecked={editingReview?.active ?? true} />
                  Publish Live
                </label>
              </div>

              <button type="submit" style={{ padding: '12px', borderRadius: '8px', background: '#8F9C95', color: '#ffffff', fontWeight: 800, border: 'none', cursor: 'pointer', marginTop: '10px' }}>
                Save Review
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 5: CENTERED NOTIFICATION POPUP (NO BROWSER ALERT)   */}
      {/* ========================================================= */}
      {centerNotice && (
        <div
          onClick={() => setCenterNotice(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.45)',
            backdropFilter: 'blur(3px)',
            zIndex: 200,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '400px',
              maxWidth: '100%',
              background: '#ffffff',
              borderRadius: '18px',
              padding: '28px 26px',
              boxShadow: '0 24px 48px rgba(15, 23, 42, 0.22)',
              textAlign: 'center',
              border: '1px solid #e2e8f0',
            }}
          >
            <div
              style={{
                width: '54px',
                height: '54px',
                borderRadius: '50%',
                margin: '0 auto 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: centerNotice.type === 'success' ? '#ecfdf5' : '#fef2f2',
                color: centerNotice.type === 'success' ? '#16a34a' : '#dc2626',
              }}
            >
              {centerNotice.type === 'success' ? <CheckCircle2 size={28} /> : <X size={28} />}
            </div>

            <h3 style={{ margin: '0 0 8px', fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>
              {centerNotice.title}
            </h3>
            <p style={{ margin: '0 0 22px', fontSize: '0.9rem', color: '#475569', lineHeight: 1.5 }}>
              {centerNotice.message}
            </p>

            <button
              type="button"
              onClick={() => setCenterNotice(null)}
              style={{
                minWidth: '120px',
                padding: '10px 24px',
                borderRadius: '10px',
                background: centerNotice.type === 'success' ? '#8F9C95' : '#dc2626',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '0.9rem',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              OK
            </button>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 6: CENTERED CONFIRM DIALOG (NO BROWSER CONFIRM)     */}
      {/* ========================================================= */}
      {confirmDialog && (
        <div
          onClick={() => setConfirmDialog(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.45)',
            backdropFilter: 'blur(3px)',
            zIndex: 210,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '400px',
              maxWidth: '100%',
              background: '#ffffff',
              borderRadius: '18px',
              padding: '28px 26px',
              boxShadow: '0 24px 48px rgba(15, 23, 42, 0.22)',
              textAlign: 'center',
              border: '1px solid #e2e8f0',
            }}
          >
            <div
              style={{
                width: '52px',
                height: '52px',
                borderRadius: '50%',
                margin: '0 auto 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#fef2f2',
                color: '#dc2626',
              }}
            >
              <Trash2 size={24} />
            </div>

            <h3 style={{ margin: '0 0 8px', fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>
              {confirmDialog.title}
            </h3>
            <p style={{ margin: '0 0 22px', fontSize: '0.9rem', color: '#475569', lineHeight: 1.5 }}>
              {confirmDialog.message}
            </p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                style={{
                  padding: '10px 20px',
                  borderRadius: '10px',
                  background: '#f1f5f9',
                  color: '#334155',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  border: '1px solid #cbd5e1',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const action = confirmDialog.onConfirm;
                  setConfirmDialog(null);
                  if (action) action();
                }}
                style={{
                  padding: '10px 22px',
                  borderRadius: '10px',
                  background: '#dc2626',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {publishConfirm && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '16px',
          }}
        >
          <div
            style={{
              background: '#ffffff',
              borderRadius: '16px',
              padding: '24px 28px',
              maxWidth: '420px',
              width: '100%',
              boxShadow: '0 24px 48px rgba(0, 0, 0, 0.2)',
              border: '1px solid #e2e8f0',
              textAlign: 'center',
            }}
          >
            <h3 style={{ margin: '0 0 8px', fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>
              Confirm Live Update
            </h3>
            <p style={{ margin: '0 0 22px', fontSize: '0.92rem', color: '#475569', lineHeight: 1.5 }}>
              Do you really want to publish <strong>{publishConfirm.sectionName}</strong> changes to the live website?
            </p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => setPublishConfirm(null)}
                style={{
                  padding: '10px 20px',
                  borderRadius: '10px',
                  background: '#f1f5f9',
                  color: '#334155',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  border: '1px solid #cbd5e1',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => executeSaveSettings(publishConfirm.sectionName)}
                style={{
                  padding: '10px 22px',
                  borderRadius: '10px',
                  background: '#12251F',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                Yes, Publish
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
