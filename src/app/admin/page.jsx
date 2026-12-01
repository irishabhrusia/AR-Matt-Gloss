'use client';
import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import ImageUploadField from '@/components/ImageUploadField';
import AdminLogin from '@/components/AdminLogin';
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
  ChevronRight,
  TrendingUp,
  FileText
} from 'lucide-react';

export default function AdminDashboard() {
  // Authentication states
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [adminUser, setAdminUser] = useState('admin');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [homeSubTab, setHomeSubTab] = useState('all');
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
  const [editingReview, setEditingReview] = useState(null);

  // Initial Data Fetching
  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [resQueries, resSettings, resServices, resPortfolio, resReviews] = await Promise.all([
        fetch('/api/queries').then((r) => r.json()),
        fetch('/api/settings').then((r) => r.json()),
        fetch('/api/services').then((r) => r.json()),
        fetch('/api/portfolio').then((r) => r.json()),
        fetch('/api/reviews').then((r) => r.json()),
      ]);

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

  // Compute scale for live preview iframe
  useEffect(() => {
    const computeScale = () => {
      if (previewContainerRef.current) {
        const cw = previewContainerRef.current.clientWidth;
        if (cw > 0 && previewDevice === 'desktop') {
          // Exactly scale 1240px to fit 100% of container width cw with no dead right space
          setPreviewScale(cw / 1240);
        } else {
          setPreviewScale(1);
        }
      }
    };
    computeScale();
    const t1 = setTimeout(computeScale, 150);
    const t2 = setTimeout(computeScale, 450);
    window.addEventListener('resize', computeScale);

    let observer = null;
    if (typeof ResizeObserver !== 'undefined' && previewContainerRef.current) {
      observer = new ResizeObserver(() => computeScale());
      observer.observe(previewContainerRef.current);
    }

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('resize', computeScale);
      if (observer) observer.disconnect();
    };
  }, [previewDevice, activeTab, previewHeight]);

  // Sync settings to live iframe in real time
  useEffect(() => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      iframeRef.current.contentWindow.postMessage({
        type: 'AR_ADMIN_SYNC',
        hero: settings?.hero,
        home: settings?.home,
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

  // Save Settings handler
  const handleSaveSettings = async (sectionName = 'Settings') => {
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (data.success) {
        alert(`✅ ${sectionName} successfully saved and published live to website!`);
      } else {
        alert('❌ Error saving: ' + data.error);
      }
    } catch (err) {
      alert('❌ Error: ' + err.message);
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
      alert('Failed to update status: ' + err.message);
    }
  };

  // Delete Query
  const handleDeleteQuery = async (id) => {
    if (!confirm('Are you sure you want to delete this inquiry?')) return;
    try {
      const res = await fetch(`/api/queries?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setQueries((prev) => prev.filter((q) => q.id !== id && q._id !== id));
        if (selectedLead && (selectedLead.id === id || selectedLead._id === id)) {
          setSelectedLead(null);
        }
      }
    } catch (err) {
      alert('Delete failed: ' + err.message);
    }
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
      alert('Failed to toggle service: ' + err.message);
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
    } catch (err) {
      alert('Error saving service: ' + err.message);
    }
  };

  // Delete Service
  const handleDeleteService = async (slug) => {
    if (!confirm('Are you sure you want to delete this service?')) return;
    try {
      await fetch(`/api/services?slug=${slug}`, { method: 'DELETE' });
      setServices((prev) => prev.filter((s) => s.slug !== slug));
    } catch (err) {
      alert('Delete failed: ' + err.message);
    }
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
      alert('Failed: ' + err.message);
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
    } catch (err) {
      alert('Error saving project: ' + err.message);
    }
  };

  // Delete Portfolio
  const handleDeletePortfolio = async (id) => {
    if (!confirm('Are you sure you want to delete this project?')) return;
    try {
      await fetch(`/api/portfolio?id=${id}`, { method: 'DELETE' });
      setPortfolio((prev) => prev.filter((p) => (p._id || p.id) !== id));
    } catch (err) {
      alert('Delete failed: ' + err.message);
    }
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
      alert('Failed: ' + err.message);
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
    } catch (err) {
      alert('Error saving review: ' + err.message);
    }
  };

  // Delete Review
  const handleDeleteReview = async (id) => {
    if (!confirm('Are you sure you want to delete this review?')) return;
    try {
      await fetch(`/api/reviews?id=${id}`, { method: 'DELETE' });
      setReviews((prev) => prev.filter((r) => (r._id || r.id) !== id));
    } catch (err) {
      alert('Delete failed: ' + err.message);
    }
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

  // Status Badge Colors (Design Token Specification)
  const getStatusBadge = (st) => {
    switch (st) {
      case 'New':
        return { bg: '#FBF1D6', text: '#8A5A00', border: 'transparent', dot: '#8A5A00' };
      case 'Contacted':
        return { bg: '#DCE8FB', text: '#1D4FA8', border: 'transparent', dot: '#1D4FA8' };
      case 'Quote Sent':
        return { bg: '#EBDDF8', text: '#59208A', border: 'transparent', dot: '#59208A' };
      case 'Booked':
        return { bg: '#D9F2DF', text: '#14612B', border: 'transparent', dot: '#14612B' };
      default:
        return { bg: '#F6F3EE', text: '#6B665C', border: 'transparent', dot: '#6B665C' };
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
    { id: 'services', label: 'Services Catalog', icon: Paintbrush, count: services.length },
    { id: 'portfolio', label: 'Portfolio Projects', icon: ImageIcon, count: portfolio.length },
    { id: 'reviews', label: 'Customer Reviews', icon: Star, count: reviews.length },
  ];

  const pageNavItems = [
    { id: 'home', label: 'Home Section', icon: HomeIcon, live: true },
    { id: 'footer', label: 'Footer Manager', icon: PanelBottom },
    { id: 'settings', label: 'Site Settings & Media', icon: Settings },
  ];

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
          background: 'radial-gradient(ellipse at 50% 25%, #183329 0%, #0d1a15 60%, #060c0a 100%)',
          color: '#ffffff',
          fontFamily: "'Poppins', system-ui, sans-serif",
        }}
      >
        <div
          style={{
            width: '54px',
            height: '54px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, #d97706 0%, #f59e0b 50%, #b45309 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 900,
            fontSize: '1.4rem',
            color: '#ffffff',
            boxShadow: '0 8px 24px rgba(217, 119, 6, 0.4)',
            marginBottom: '18px',
          }}
        >
          AR
        </div>
        <div style={{ fontSize: '1rem', fontWeight: 700, color: '#fef3c7', letterSpacing: '0.02em' }}>
          Verifying administrator credentials...
        </div>
        <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: '6px' }}>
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

      {/* 1. Left Sidebar Navigation (256px Fixed Charcoal) */}
      <aside className={`ar-sidebar ${mobileMenuOpen ? 'open' : ''}`}>
        {/* Brand Header */}
        <div className="ar-sidebar-brand">
          <div className="ar-sidebar-logo">AR</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="ar-sidebar-title">AR Admin Hub</div>
            <div className="ar-sidebar-subtitle">MATT &amp; GLOSS</div>
          </div>
          {mobileMenuOpen && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation"
              style={{
                background: 'transparent',
                border: 'none',
                color: '#B9B3A6',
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
        <nav className="ar-nav-list" aria-label="Main Navigation">
          {primaryNavItems.map((item) => {
            const isActive = activeTab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`ar-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
              >
                <Icon size={18} />
                <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {item.label}
                </span>
                {item.badge > 0 && (
                  <span className="ar-nav-badge">{item.badge}</span>
                )}
                {item.count !== undefined && !item.badge && (
                  <span className="ar-nav-badge">{item.count}</span>
                )}
              </button>
            );
          })}

          <div className="ar-nav-section-label">
            <span>WEBSITE CONTENT</span>
          </div>

          {pageNavItems.map((item) => {
            const isActive = activeTab === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`ar-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
              >
                <Icon size={18} />
                <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {item.label}
                </span>
                {item.live && (
                  <span className="ar-nav-badge-live">
                    <span className="ar-live-dot" />
                    Live
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer: Profile & Sign Out */}
        <div className="ar-sidebar-footer">
          <div className="ar-admin-profile">
            <div className="ar-admin-avatar">AR</div>
            <div className="ar-admin-meta">
              <div className="ar-admin-name">AR Super Admin</div>
              <div className="ar-admin-role">Administrator</div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="ar-btn-signout"
            aria-label="Sign out"
          >
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* 2. Main Workspace */}
      <main className="ar-main-area">
        {/* Top Header Row */}
        <header className="ar-top-header admin-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button
              type="button"
              className="ar-mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open mobile navigation menu"
              style={{
                display: 'none',
                background: '#FFFFFF',
                border: '1px solid #E7E1D6',
                borderRadius: '10px',
                width: '44px',
                height: '44px',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#1B1A17',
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
                {activeTab === 'services' && 'Services Catalog'}
                {activeTab === 'portfolio' && 'Portfolio Projects'}
                {activeTab === 'reviews' && 'Customer Reviews'}
                {(activeTab === 'home' || activeTab === 'hero') && 'Home Page Manager'}
                {activeTab === 'footer' && 'Footer Manager'}
                {activeTab === 'settings' && 'Site Settings & Media'}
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
                onClick={() => { setEditingReview(null); setShowReviewModal(true); }}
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
                <span>Save Home Section</span>
              </button>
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
            {/* Dark Hero Banner */}
            <div className="ar-hero-banner">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <span className="ar-hero-badge">AR LUXURY CMS</span>
                  <span style={{ fontSize: '0.78rem', color: '#B9B3A6' }}>Live Synchronized</span>
                </div>
                <h2 style={{ margin: '0 0 6px', fontSize: '1.5rem', fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.02em' }}>
                  AR Matt &amp; Gloss Decorators
                </h2>
                <p style={{ margin: 0, fontSize: '0.88rem', color: '#B9B3A6', maxWidth: '620px', lineHeight: '1.5' }}>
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
              <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#9A5A0B', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Quick Actions:
              </span>
              <button
                type="button"
                onClick={() => { setEditingService(null); setShowServiceModal(true); }}
                className="ar-quick-action-btn"
              >
                <Paintbrush size={15} style={{ color: '#E3A21A' }} />
                <span>Add Service</span>
              </button>
              <button
                type="button"
                onClick={() => { setEditingPortfolio(null); setShowPortfolioModal(true); }}
                className="ar-quick-action-btn"
              >
                <ImageIcon size={15} style={{ color: '#10B981' }} />
                <span>Add Portfolio Project</span>
              </button>
              <button
                type="button"
                onClick={() => { setEditingReview(null); setShowReviewModal(true); }}
                className="ar-quick-action-btn"
              >
                <Star size={15} style={{ color: '#F59E0B' }} />
                <span>Add Review</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('home')}
                className="ar-quick-action-btn"
              >
                <HomeIcon size={15} style={{ color: '#6366F1' }} />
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
                    <h3 style={{ margin: '0 0 4px', fontSize: '1.05rem', fontWeight: 800, color: '#1B1A17' }}>
                      Inquiries this week
                    </h3>
                    <p style={{ margin: 0, fontSize: '0.82rem', color: '#6B665C' }}>
                      Daily volume of decorating inquiries received over the last 7 days
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '14px', fontSize: '0.75rem', fontWeight: 700 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#6B665C' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#E3A21A' }}></span>
                      1-2 Low
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#6B665C' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#3B82F6' }}></span>
                      3-4 Moderate
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#6B665C' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#1B1A17' }}></span>
                      Peak Day
                    </span>
                  </div>
                </div>

                {/* 7-Day Rounded Bars */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '12px', textAlign: 'center' }}>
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
                        <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#6B665C' }}>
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
                      <h3 style={{ margin: '0 0 4px', fontSize: '1.05rem', fontWeight: 800, color: '#1B1A17' }}>
                        Upcoming appointments
                      </h3>
                      <p style={{ margin: 0, fontSize: '0.82rem', color: '#6B665C' }}>
                        Scheduled consultations &amp; site surveys
                      </p>
                    </div>
                    <Calendar size={18} style={{ color: '#E3A21A' }} />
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
                              <div style={{ fontWeight: 800, color: '#1B1A17', fontSize: '0.88rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {apt.name}
                              </div>
                              <div style={{ fontSize: '0.78rem', color: '#6B665C', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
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
                      <div style={{ padding: '24px 0', textAlign: 'center', color: '#6B665C', fontSize: '0.86rem' }}>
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
              <div style={{ padding: '20px 24px', borderBottom: '1px solid #E7E1D6', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <h3 style={{ margin: '0 0 2px', fontSize: '1.05rem', fontWeight: 800, color: '#1B1A17' }}>
                    Recent inquiries
                  </h3>
                  <p style={{ margin: 0, fontSize: '0.8rem', color: '#6B665C' }}>
                    Latest quote requests submitted by website visitors
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('inquiries')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#9A5A0B',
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
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div
                                style={{
                                  width: '34px',
                                  height: '34px',
                                  borderRadius: '50%',
                                  background: '#F6F3EE',
                                  color: '#1B1A17',
                                  border: '1px solid #E7E1D6',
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
                                <div style={{ fontWeight: 800, color: '#1B1A17' }}>{q.name}</div>
                                <div style={{ fontSize: '0.75rem', color: '#6B665C' }}>
                                  {q.createdAt ? new Date(q.createdAt).toLocaleDateString('en-GB') : 'Recent'}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td style={{ color: '#1B1A17', fontSize: '0.82rem' }}>
                            <div>{q.phone || '—'}</div>
                            <div style={{ color: '#6B665C' }}>{q.email || '—'}</div>
                          </td>
                          <td>
                            <div style={{ fontWeight: 700, color: '#1B1A17', fontSize: '0.84rem' }}>
                              {q.service || 'General Painting'}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: '#6B665C' }}>
                              {q.budget || 'Custom estimate'}
                            </div>
                          </td>
                          <td style={{ color: '#6B665C', fontSize: '0.84rem', fontWeight: 600 }}>
                            {q.postcode || '—'}
                          </td>
                          <td>
                            <span
                              className="ar-pill"
                              style={{ background: badge.bg, color: badge.text }}
                            >
                              {q.status || 'New'}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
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
                                  border: '1px solid #E7E1D6',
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
                    <div style={{ fontWeight: 800, color: '#1B1A17' }}>No inquiries yet</div>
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
          <div style={{ padding: '32px 36px', display: 'flex', flexDirection: 'column', gap: '22px' }}>

            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
              <div>
                <h2 style={{ margin: '0 0 4px', fontSize: '1.35rem', fontWeight: 800, color: '#0f172a' }}>Inquiries &amp; Customer Leads</h2>
                <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>
                  Total of {queries.length} inquiries captured. Manage follow-ups, statuses, and contact details.
                </p>
              </div>
              <button
                onClick={handleExportCSV}
                style={{ padding: '10px 18px', borderRadius: '8px', background: '#ffffff', color: '#334155', border: '1px solid #cbd5e1', fontSize: '0.84rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                📥 Export Filtered CSV
              </button>
            </div>

            {/* Filter Pills (Matching Video) */}
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {['All', 'New', 'Contacted', 'Quote Sent', 'Booked'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  style={{
                    padding: '8px 18px',
                    borderRadius: '24px',
                    border: '1px solid',
                    borderColor: statusFilter === st ? '#f59e0b' : '#e2e8f0',
                    background: statusFilter === st ? '#f59e0b' : '#ffffff',
                    color: statusFilter === st ? '#ffffff' : '#475569',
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
                style={{ flex: 1, minWidth: '280px', padding: '11px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', background: '#ffffff', fontSize: '0.88rem' }}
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
                <option value="Cabinet">Cabinet Refinishing</option>
                <option value="Commercial">Commercial Painting</option>
              </select>
            </div>

            {/* Inquiries Table */}
            <div style={{ background: '#ffffff', borderRadius: '14px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.86rem' }}>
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
                          <td style={{ padding: '16px 20px' }}>
                            <div style={{ fontWeight: 800, color: '#0f172a' }}>{q.name}</div>
                            <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{q.email || 'No email provided'}</div>
                          </td>
                          <td style={{ padding: '16px 16px', color: '#0f172a', fontWeight: 600 }}>
                            <a href={`tel:${q.phone}`} style={{ color: '#d97706', textDecoration: 'none' }}>
                              {q.phone}
                            </a>
                          </td>
                          <td style={{ padding: '16px 16px' }}>
                            <div style={{ fontWeight: 700, color: '#0f172a' }}>{q.service || 'Painting'}</div>
                            <div style={{ fontSize: '0.75rem', color: '#16a34a', fontWeight: 700 }}>{q.budget || 'Custom Quote'}</div>
                          </td>
                          <td style={{ padding: '16px 16px', color: '#475569', fontWeight: 600 }}>
                            {q.postcode || '—'}
                          </td>
                          <td style={{ padding: '16px 16px' }}>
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
                          <td style={{ padding: '16px 20px', textAlign: 'right' }}>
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
        {/* TAB 3: SERVICES CATALOG MANAGER                           */}
        {/* ========================================================= */}
        {activeTab === 'services' && (
          <div style={{ padding: '32px 36px', display: 'flex', flexDirection: 'column', gap: '22px' }}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
              <div>
                <h2 style={{ margin: '0 0 4px', fontSize: '1.35rem', fontWeight: 800, color: '#0f172a' }}>Services Catalog</h2>
                <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>
                  Manage the 6 core decorating &amp; painting services, descriptions, pricing, and live site visibility.
                </p>
              </div>
              <button
                onClick={() => { setEditingService(null); setShowServiceModal(true); }}
                style={{ padding: '10px 20px', borderRadius: '8px', background: '#f59e0b', color: '#ffffff', border: 'none', fontSize: '0.86rem', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 12px rgba(245, 158, 11, 0.25)' }}
              >
                + Add Service
              </button>
            </div>

            {/* Services Cards Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
              {services.map((svc) => (
                <div
                  key={svc.slug}
                  style={{
                    background: '#ffffff',
                    borderRadius: '16px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    opacity: svc.active ? 1 : 0.65,
                  }}
                >
                  <div style={{ height: '140px', background: '#1e293b', position: 'relative', overflow: 'hidden' }}>
                    <img
                      src={svc.heroImage || 'https://horizons-cdn.hostinger.com/f595585e-4a4f-4dfc-a114-05631f9697b2/bfda9f33af15cb04141cba80a461381f.jpg'}
                      alt={svc.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(e) => { e.target.src = '/assets/graphics/brand-fallback.svg'; }}
                    />
                    <div style={{ position: 'absolute', top: '12px', right: '12px', display: 'flex', gap: '8px' }}>
                      <span style={{ padding: '4px 10px', borderRadius: '20px', background: svc.active ? '#16a34a' : '#64748b', color: '#ffffff', fontSize: '0.74rem', fontWeight: 800 }}>
                        {svc.active ? '● Live on Site' : 'Hidden'}
                      </span>
                    </div>
                    <div style={{ position: 'absolute', bottom: '10px', left: '14px', background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)', padding: '3px 10px', borderRadius: '6px', color: '#fcd34d', fontSize: '0.75rem', fontWeight: 800 }}>
                      From {svc.startingPrice || '£450'}
                    </div>
                  </div>

                  <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
                    <div>
                      <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#d97706', textTransform: 'uppercase' }}>{svc.kicker || 'SERVICE'}</div>
                      <h3 style={{ margin: '2px 0 4px', fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>{svc.title}</h3>
                      <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{svc.sub}</div>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.82rem', color: '#475569', lineHeight: '1.5', flex: 1 }}>
                      {svc.desc}
                    </p>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '6px' }}>
                      {(svc.features || []).slice(0, 3).map((f, i) => (
                        <span key={i} style={{ background: '#f1f5f9', color: '#334155', fontSize: '0.72rem', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>
                          ✓ {f}
                        </span>
                      ))}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '14px', marginTop: '8px' }}>
                      <button
                        onClick={() => handleToggleService(svc)}
                        style={{ padding: '6px 12px', borderRadius: '6px', background: svc.active ? '#fef3c7' : '#f1f5f9', color: svc.active ? '#92400e' : '#475569', border: 'none', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}
                      >
                        {svc.active ? 'Hide from Site' : 'Publish to Site'}
                      </button>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={() => { setEditingService(svc); setShowServiceModal(true); }}
                          style={{ padding: '6px 12px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          onClick={() => handleDeleteService(svc.slug)}
                          style={{ padding: '6px 10px', borderRadius: '6px', background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', fontSize: '0.8rem', cursor: 'pointer' }}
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
        {/* TAB 4: PORTFOLIO & PROJECTS MANAGER                       */}
        {/* ========================================================= */}
        {activeTab === 'portfolio' && (
          <div style={{ padding: '32px 36px', display: 'flex', flexDirection: 'column', gap: '22px' }}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
              <div>
                <h2 style={{ margin: '0 0 4px', fontSize: '1.35rem', fontWeight: 800, color: '#0f172a' }}>Portfolio Projects Manager</h2>
                <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>
                  Manage completed decorating projects, before &amp; after photos, locations, and website showcase.
                </p>
              </div>
              <button
                onClick={() => { setEditingPortfolio(null); setShowPortfolioModal(true); }}
                style={{ padding: '10px 20px', borderRadius: '8px', background: '#f59e0b', color: '#ffffff', border: 'none', fontSize: '0.86rem', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 12px rgba(245, 158, 11, 0.25)' }}
              >
                + Add Project
              </button>
            </div>

            {/* Filter pills */}
            <div style={{ display: 'flex', gap: '10px' }}>
              {['All', 'Interior', 'Exterior'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setPortfolioFilter(cat)}
                  style={{
                    padding: '8px 18px',
                    borderRadius: '24px',
                    border: '1px solid',
                    borderColor: portfolioFilter === cat ? '#f59e0b' : '#e2e8f0',
                    background: portfolioFilter === cat ? '#f59e0b' : '#ffffff',
                    color: portfolioFilter === cat ? '#ffffff' : '#475569',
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
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', height: '140px', background: '#0f172a' }}>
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
                        <span style={{ background: '#f1f5f9', color: '#475569', fontSize: '0.72rem', fontWeight: 700, padding: '2px 8px', borderRadius: '4px' }}>
                          {prj.category}
                        </span>
                        <span style={{ fontSize: '0.74rem', color: '#d97706', fontWeight: 700 }}>
                          📍 {prj.location || 'Surrey / London'}
                        </span>
                      </div>
                      <h4 style={{ margin: '4px 0 2px', fontSize: '1rem', fontWeight: 800, color: '#0f172a' }}>{prj.title}</h4>
                      <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b', fontStyle: 'italic' }}>
                        &ldquo;{prj.editorialNote}&rdquo;
                      </p>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '12px', marginTop: '10px' }}>
                        <button
                          onClick={() => handleTogglePortfolio(prj)}
                          style={{ padding: '5px 10px', borderRadius: '6px', background: prj.active ? '#f0fdf4' : '#f1f5f9', color: prj.active ? '#15803d' : '#64748b', border: 'none', fontSize: '0.76rem', fontWeight: 800, cursor: 'pointer' }}
                        >
                          {prj.active ? '● Live' : 'Hidden'}
                        </button>
                        <div style={{ display: 'flex', gap: '6px' }}>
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
          <div style={{ padding: '32px 36px', display: 'flex', flexDirection: 'column', gap: '22px' }}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
              <div>
                <h2 style={{ margin: '0 0 4px', fontSize: '1.35rem', fontWeight: 800, color: '#0f172a' }}>Customer Reviews &amp; Testimonials</h2>
                <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>
                  Manage verified client feedback, ratings, and quotes showcased on the public website.
                </p>
              </div>
              <button
                onClick={() => { setEditingReview(null); setShowReviewModal(true); }}
                style={{ padding: '10px 20px', borderRadius: '8px', background: '#f59e0b', color: '#ffffff', border: 'none', fontSize: '0.86rem', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 12px rgba(245, 158, 11, 0.25)' }}
              >
                + Add Review
              </button>
            </div>

            {/* Reviews List (Matching Video Table/Card Structure) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {reviews.map((rev) => (
                <div
                  key={rev.id || rev._id}
                  style={{
                    background: '#ffffff',
                    borderRadius: '14px',
                    border: '1px solid #e2e8f0',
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
                      <span style={{ color: '#f59e0b', fontSize: '1rem', letterSpacing: '2px' }}>★★★★★</span>
                      <strong style={{ color: '#0f172a', fontSize: '1rem' }}>{rev.n}</strong>
                      <span style={{ fontSize: '0.8rem', color: '#64748b' }}>📍 {rev.l}</span>
                      <span style={{ background: '#f1f5f9', color: '#475569', fontSize: '0.72rem', padding: '2px 8px', borderRadius: '4px', fontWeight: 700 }}>
                        {(rev.t || []).join(', ')}
                      </span>
                      {rev.verified && (
                        <span style={{ background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', fontSize: '0.7rem', padding: '1px 7px', borderRadius: '12px', fontWeight: 800 }}>
                          🛡️ Verified Client
                        </span>
                      )}
                    </div>
                    <p style={{ margin: '12px 0 0', fontSize: '0.88rem', color: '#334155', lineHeight: '1.6' }}>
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
                      onClick={() => { setEditingReview(rev); setShowReviewModal(true); }}
                      style={{ padding: '6px 12px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}
                    >
                      ✏️ Edit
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
          <div style={{ padding: '28px 36px', display: 'flex', flexDirection: 'column', gap: '22px' }}>

            {/* Top Action Ribbon */}
            <div style={{ background: '#ffffff', padding: '16px 24px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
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
              <div style={{ display: 'flex', gap: '10px' }}>
                <a
                  href="/#home"
                  target="_blank"
                  style={{ padding: '9px 16px', borderRadius: '8px', background: '#f8fafc', color: '#334155', border: '1px solid #cbd5e1', fontSize: '0.84rem', fontWeight: 700, textDecoration: 'none' }}
                >
                  Live Site ↗
                </a>
                <button
                  onClick={() => handleSaveSettings('Home Page')}
                  style={{ padding: '9px 20px', borderRadius: '8px', background: '#f59e0b', color: '#ffffff', border: 'none', fontSize: '0.85rem', fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)' }}
                >
                  🌐 Update Live Site
                </button>
              </div>
            </div>

            {/* Sub-Tabs: Filter / Jump between sections */}
            <div style={{ display: 'flex', gap: '8px', background: '#ffffff', padding: '10px 14px', borderRadius: '14px', border: '1px solid #e2e8f0', flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#94a3b8', textTransform: 'uppercase', marginRight: '6px' }}>Filter Section:</span>
              {[
                { id: 'all', label: '🌟 All Sections' },
                { id: 'hero', label: '1️⃣ Hero Headline' },
                { id: 'marquee', label: '2️⃣ Marquee Ticker' },
                { id: 'services', label: '3️⃣ Services' },
                { id: 'limewash', label: '4️⃣ Limewash Spotlight' },
                { id: 'why_process', label: '5️⃣ Why Us & Process' },
                { id: 'testimonials_contact', label: '6️⃣ Testimonials & Contact' },
                { id: 'faqs', label: '7️⃣ Home FAQs' },
              ].map((st) => (
                <button
                  key={st.id}
                  onClick={() => setHomeSubTab(st.id)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    border: 'none',
                    background: homeSubTab === st.id ? '#fef3c7' : 'transparent',
                    color: homeSubTab === st.id ? '#92400e' : '#475569',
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
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.25fr) minmax(0, 1fr)', gap: '24px', alignItems: 'start' }}>

              {/* LEFT SIDE: Section Form Editors */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                {/* 1. HERO SECTION */}
                {(homeSubTab === 'all' || homeSubTab === 'hero') && (
                  <div style={{ background: '#ffffff', padding: '22px 24px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                      <span style={{ fontSize: '1.1rem' }}>🎨</span>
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
                      <span style={{ fontSize: '1.1rem' }}>⚡</span>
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
                              background: '#fef3c7',
                              color: '#92400e',
                              padding: '4px 10px',
                              borderRadius: '14px',
                              fontSize: '0.76rem',
                              fontWeight: 700,
                              border: '1px solid #fde68a',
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
                                color: '#b45309',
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
                      <span style={{ fontSize: '1.1rem' }}>🎨</span>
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
                      <span style={{ fontSize: '1.1rem' }}>🏛️</span>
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
                      <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <label style={{ fontSize: '0.7rem', fontWeight: 800, color: '#d97706' }}>FEATURE 1</label>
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
                      <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <label style={{ fontSize: '0.7rem', fontWeight: 800, color: '#d97706' }}>FEATURE 2</label>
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
                      <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <label style={{ fontSize: '0.7rem', fontWeight: 800, color: '#d97706' }}>FEATURE 3</label>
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
                        <span style={{ fontSize: '1.1rem' }}>🏆</span>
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
                        <span style={{ fontSize: '1.1rem' }}>🔄</span>
                        <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>6. HOW WE WORK (4-STEP PROCESS)</h4>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                          <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#d97706' }}>STEP 1</span>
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
                        <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                          <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#d97706' }}>STEP 2</span>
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
                        <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                          <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#d97706' }}>STEP 3</span>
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
                        <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                          <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#d97706' }}>STEP 4</span>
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
                        <span style={{ fontSize: '1.1rem' }}>⭐</span>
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
                        <span style={{ fontSize: '1.1rem' }}>📬</span>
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
                        <span style={{ fontSize: '1.1rem' }}>❓</span>
                        <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>9. FREQUENTLY ASKED QUESTIONS (FAQs)</h4>
                      </div>
                      <button
                        type="button"
                        onClick={addFaqItem}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '6px',
                          background: '#eff6ff',
                          color: '#2563eb',
                          border: '1px solid #bfdbfe',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                        }}
                      >
                        ➕ Add New Question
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
                            <div style={{ display: 'flex', gap: '6px' }}>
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
                                ⬆️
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
                                ⬇️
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
                                🗑️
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
              <div style={{ position: 'sticky', top: '84px', display: 'flex', flexDirection: 'column', gap: '12px', minWidth: 0 }}>

                {/* Mockup Toolbar Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', display: 'inline-block', boxShadow: '0 0 8px #10b981' }}></span>
                    <span style={{ fontSize: '0.84rem', fontWeight: 800, color: '#0f172a' }}>Real Website Live Preview</span>
                    <span style={{ background: '#dcfce7', color: '#15803d', fontSize: '0.68rem', fontWeight: 800, padding: '2px 8px', borderRadius: '10px' }}>
                      1:1 ASALI PREVIEW
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {/* Device View Toggle */}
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
                        🖥️ Desktop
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
                        📱 Mobile
                      </button>
                    </div>

                    {/* Height Presets Toggle */}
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
                      🔄
                    </button>

                    <a
                      href="/"
                      target="_blank"
                      style={{ fontSize: '0.74rem', background: '#0f172a', color: '#ffffff', padding: '5px 12px', borderRadius: '6px', textDecoration: 'none', fontWeight: 700 }}
                    >
                      ↗ Full Screen
                    </a>
                  </div>
                </div>

                {/* Real Browser Mockup Window */}
                <div style={{ background: '#0f172a', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 16px 48px rgba(0,0,0,0.22)', border: '1px solid #334155', display: 'flex', flexDirection: 'column' }}>
                  {/* Browser Bar */}
                  <div style={{ background: '#1e293b', padding: '10px 16px', display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid #334155' }}>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444', display: 'inline-block' }}></span>
                      <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#f59e0b', display: 'inline-block' }}></span>
                      <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }}></span>
                    </div>
                    <div style={{ flex: 1, background: '#0f172a', borderRadius: '6px', padding: '4px 10px', fontSize: '0.72rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>🔒</span>
                      <span>https://ar-mattandgloss-decorators.com/</span>
                    </div>
                    <span style={{ fontSize: '0.68rem', color: '#94a3b8', fontWeight: 700 }}>
                      {previewDevice === 'desktop' ? 'DESKTOP 1240px' : 'MOBILE 375px'}
                    </span>
                  </div>

                  {/* Browser Viewport Content - Real Asali Website */}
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
                        key={iframeKey}
                        ref={iframeRef}
                        src="/"
                        onLoad={handleIframeLoad}
                        title="Live Website Desktop Preview"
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
                        {/* Notch */}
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
                          key={iframeKey}
                          ref={iframeRef}
                          src="/"
                          onLoad={handleIframeLoad}
                          title="Live Website Mobile Preview"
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

                <button
                  onClick={() => handleSaveSettings('Home Page')}
                  style={{ width: '100%', padding: '12px', borderRadius: '10px', background: '#f59e0b', color: '#ffffff', fontWeight: 800, border: 'none', cursor: 'pointer', fontSize: '0.9rem', boxShadow: '0 4px 12px rgba(245, 158, 11, 0.25)' }}
                >
                  💾 Save &amp; Publish Home Page
                </button>

              </div>

            </div>

          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 8: FOOTER MANAGER (SPLIT SCREEN LIVE PREVIEW)         */}
        {/* ========================================================= */}
        {activeTab === 'footer' && (
          <div style={{ padding: '28px 36px', display: 'flex', flexDirection: 'column', gap: '22px' }}>

            <div style={{ background: '#ffffff', padding: '16px 24px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <button
                  onClick={() => setActiveTab('dashboard')}
                  style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  ← Back to Dashboard
                </button>
                <div style={{ height: '18px', width: '1px', background: '#e2e8f0' }}></div>
                <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: '#0f172a' }}>Dynamic Footer Manager</h3>
              </div>
              <button
                onClick={() => handleSaveSettings('Footer')}
                style={{ padding: '9px 20px', borderRadius: '8px', background: '#f59e0b', color: '#ffffff', border: 'none', fontSize: '0.85rem', fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)' }}
              >
                💾 Save Footer Changes
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.95fr', gap: '24px', alignItems: 'start' }}>

              {/* Left Side: 3 Clean Rows */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

                {/* Row 1: Brand & Logo */}
                <div style={{ background: '#ffffff', padding: '22px 24px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>🏛️ Row 1: Brand Logo &amp; About Text</h4>
                  <div>
                    <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Logo URL</label>
                    <input
                      type="text"
                      value={settings?.footer?.logoUrl || ''}
                      onChange={(e) => updateSettingField('footer', 'logoUrl', e.target.value)}
                      style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>About Text</label>
                    <textarea
                      rows={3}
                      value={settings?.footer?.aboutText || ''}
                      onChange={(e) => updateSettingField('footer', 'aboutText', e.target.value)}
                      style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem', resize: 'vertical' }}
                    />
                  </div>
                </div>

                {/* Row 2: Contact Details */}
                <div style={{ background: '#ffffff', padding: '22px 24px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>📞 Row 2: Contact Us Details</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Mobile</label>
                      <input
                        type="text"
                        value={settings?.footer?.phone1 || ''}
                        onChange={(e) => updateSettingField('footer', 'phone1', e.target.value)}
                        style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Office</label>
                      <input
                        type="text"
                        value={settings?.footer?.phone2 || ''}
                        onChange={(e) => updateSettingField('footer', 'phone2', e.target.value)}
                        style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                      />
                    </div>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Email</label>
                    <input
                      type="email"
                      value={settings?.footer?.email || ''}
                      onChange={(e) => updateSettingField('footer', 'email', e.target.value)}
                      style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Address</label>
                    <input
                      type="text"
                      value={settings?.footer?.address || ''}
                      onChange={(e) => updateSettingField('footer', 'address', e.target.value)}
                      style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                    />
                  </div>
                </div>

                {/* Row 3: Business Hours & Copyright */}
                <div style={{ background: '#ffffff', padding: '22px 24px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>⏰ Row 3: Business Hours &amp; Copyright</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Mon–Fri</label>
                      <input
                        type="text"
                        value={settings?.footer?.hoursWeekday || ''}
                        onChange={(e) => updateSettingField('footer', 'hoursWeekday', e.target.value)}
                        style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.82rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Saturday</label>
                      <input
                        type="text"
                        value={settings?.footer?.hoursSaturday || ''}
                        onChange={(e) => updateSettingField('footer', 'hoursSaturday', e.target.value)}
                        style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.82rem' }}
                      />
                    </div>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Copyright</label>
                    <input
                      type="text"
                      value={settings?.footer?.copyright || ''}
                      onChange={(e) => updateSettingField('footer', 'copyright', e.target.value)}
                      style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                    />
                  </div>
                </div>

              </div>

              {/* Right Side: Dark Luxury Live Preview */}
              <div style={{ position: 'sticky', top: '84px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ background: '#12251F', borderRadius: '16px', padding: '26px 22px', color: '#ffffff', boxShadow: '0 12px 36px rgba(0,0,0,0.2)' }}>
                  <img
                    src={settings?.footer?.logoUrl || 'https://horizons-cdn.hostinger.com/f595585e-4a4f-4dfc-a114-05631f9697b2/1275896739a421cf642ea5e88346c08b.png'}
                    alt="Logo"
                    style={{ height: '32px', marginBottom: '12px', display: 'block' }}
                  />
                  <p style={{ margin: '0 0 16px', color: '#cbd5e1', fontSize: '0.8rem', lineHeight: '1.5' }}>
                    {settings?.footer?.aboutText}
                  </p>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '0.78rem' }}>
                    <div>
                      <h5 style={{ margin: '0 0 8px', color: '#ffffff', fontSize: '0.84rem' }}>Contact us</h5>
                      <div style={{ color: '#c5a880', fontWeight: 700 }}>{settings?.footer?.phone1}</div>
                      <div style={{ color: '#94a3b8' }}>{settings?.footer?.email}</div>
                    </div>
                    <div>
                      <h5 style={{ margin: '0 0 8px', color: '#ffffff', fontSize: '0.84rem' }}>Business hours</h5>
                      <div style={{ color: '#94a3b8' }}>{settings?.footer?.hoursWeekday}</div>
                      <div style={{ color: '#94a3b8' }}>{settings?.footer?.hoursSaturday}</div>
                    </div>
                  </div>

                  <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.08)', fontSize: '0.72rem', color: '#64748b' }}>
                    {settings?.footer?.copyright}
                  </div>
                </div>

                <button
                  onClick={() => handleSaveSettings('Footer')}
                  style={{ width: '100%', padding: '12px', borderRadius: '10px', background: '#f59e0b', color: '#ffffff', fontWeight: 800, border: 'none', cursor: 'pointer', fontSize: '0.9rem' }}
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
          <div style={{ padding: '28px 36px', display: 'flex', flexDirection: 'column', gap: '22px' }}>

            <div style={{ background: '#ffffff', padding: '16px 24px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
              <div>
                <h3 style={{ margin: '0 0 2px', fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>Global Site Settings &amp; Contact</h3>
                <p style={{ margin: 0, fontSize: '0.82rem', color: '#64748b' }}>
                  Manage WhatsApp support numbers, announcement banner, company phone numbers, and official details.
                </p>
              </div>
              <button
                onClick={() => handleSaveSettings('Site Settings')}
                style={{ padding: '9px 20px', borderRadius: '8px', background: '#f59e0b', color: '#ffffff', border: 'none', fontSize: '0.85rem', fontWeight: 800, cursor: 'pointer' }}
              >
                💾 Save All Settings
              </button>
            </div>

            {/* Settings Sections */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.95fr', gap: '24px', alignItems: 'start' }}>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

                {/* Top Announcement Banner */}
                <div style={{ background: '#ffffff', padding: '22px 24px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span>📢</span>
                      <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>TOP ANNOUNCEMENT BANNER</h4>
                    </div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', fontWeight: 700, color: '#475569', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={settings?.announcement?.enabled || false}
                        onChange={(e) => updateSettingField('announcement', 'enabled', e.target.checked)}
                      />
                      Show on Site
                    </label>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Announcement Offer / Message</label>
                    <input
                      type="text"
                      value={settings?.announcement?.text || ''}
                      onChange={(e) => updateSettingField('announcement', 'text', e.target.value)}
                      style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>CTA Link (Optional)</label>
                    <input
                      type="text"
                      value={settings?.announcement?.link || ''}
                      onChange={(e) => updateSettingField('announcement', 'link', e.target.value)}
                      style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                    />
                  </div>
                </div>

                {/* WhatsApp Floating Button */}
                <div style={{ background: '#ffffff', padding: '22px 24px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span>💬</span>
                      <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>WHATSAPP FLOATING BUTTON</h4>
                    </div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', fontWeight: 700, color: '#475569', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={settings?.whatsapp?.enabled ?? true}
                        onChange={(e) => updateSettingField('whatsapp', 'enabled', e.target.checked)}
                      />
                      Enable Button
                    </label>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>WhatsApp Number (with country code, e.g. 447309092376)</label>
                    <input
                      type="text"
                      value={settings?.whatsapp?.phone || ''}
                      onChange={(e) => updateSettingField('whatsapp', 'phone', e.target.value)}
                      style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Default Pre-filled Message</label>
                    <input
                      type="text"
                      value={settings?.whatsapp?.message || ''}
                      onChange={(e) => updateSettingField('whatsapp', 'message', e.target.value)}
                      style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                    />
                  </div>
                </div>

                {/* Company Contact Info */}
                <div style={{ background: '#ffffff', padding: '22px 24px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>📞</span>
                    <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>OFFICIAL CONTACTS &amp; SUPPORT</h4>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Phone 1 (Mobile)</label>
                      <input
                        type="text"
                        value={settings?.company?.phone1 || ''}
                        onChange={(e) => updateSettingField('company', 'phone1', e.target.value)}
                        style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Phone 2 (Office)</label>
                      <input
                        type="text"
                        value={settings?.company?.phone2 || ''}
                        onChange={(e) => updateSettingField('company', 'phone2', e.target.value)}
                        style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                      />
                    </div>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Email</label>
                    <input
                      type="email"
                      value={settings?.company?.email || ''}
                      onChange={(e) => updateSettingField('company', 'email', e.target.value)}
                      style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Office Postal Address</label>
                    <input
                      type="text"
                      value={settings?.company?.address || ''}
                      onChange={(e) => updateSettingField('company', 'address', e.target.value)}
                      style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Service Coverage Area</label>
                    <input
                      type="text"
                      value={settings?.company?.coverage || ''}
                      onChange={(e) => updateSettingField('company', 'coverage', e.target.value)}
                      style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                    />
                  </div>
                </div>

                {/* Cloudinary Media Cloud */}
                <div style={{ background: '#ffffff', padding: '22px 24px', borderRadius: '14px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span>☁️</span>
                      <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>CLOUDINARY MEDIA CLOUD</h4>
                    </div>
                    <span style={{ fontSize: '0.72rem', fontWeight: 800, color: settings?.cloudinary?.cloudName ? '#16a34a' : '#64748b' }}>
                      {settings?.cloudinary?.cloudName ? '● Cloud Connected' : 'Auto / Local Ready'}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.76rem', color: '#64748b', lineHeight: '1.4' }}>
                    Directly upload photos from your phone or device. Add your free Cloudinary account details (from cloudinary.com) for worldwide cloud hosting.
                  </p>
                  <div>
                    <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>Cloud Name</label>
                    <input
                      type="text"
                      placeholder="e.g. armattgloss"
                      value={settings?.cloudinary?.cloudName || ''}
                      onChange={(e) => updateSettingField('cloudinary', 'cloudName', e.target.value)}
                      style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                    />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div>
                      <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>API Key</label>
                      <input
                        type="text"
                        placeholder="e.g. 123456789012345"
                        value={settings?.cloudinary?.apiKey || ''}
                        onChange={(e) => updateSettingField('cloudinary', 'apiKey', e.target.value)}
                        style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b' }}>API Secret</label>
                      <input
                        type="password"
                        placeholder="••••••••••••••••"
                        value={settings?.cloudinary?.apiSecret || ''}
                        onChange={(e) => updateSettingField('cloudinary', 'apiSecret', e.target.value)}
                        style={{ width: '100%', marginTop: '4px', padding: '8px 10px', borderRadius: '6px', background: '#f8fafc', border: '1px solid #cbd5e1', fontSize: '0.84rem' }}
                      />
                    </div>
                  </div>
                </div>

              </div>

              {/* Right Side: Settings Preview Frame */}
              <div style={{ position: 'sticky', top: '84px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ background: '#ffffff', borderRadius: '14px', border: '1px solid #e2e8f0', padding: '24px', boxShadow: '0 4px 14px rgba(0,0,0,0.03)' }}>
                  <h4 style={{ margin: '0 0 12px', fontSize: '0.95rem', fontWeight: 800, color: '#0f172a' }}>
                    🔍 Live Configuration Summary
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.82rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                      <span style={{ color: '#64748b' }}>Announcement:</span>
                      <strong style={{ color: settings?.announcement?.enabled ? '#16a34a' : '#64748b' }}>
                        {settings?.announcement?.enabled ? 'Active on Site' : 'Disabled'}
                      </strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                      <span style={{ color: '#64748b' }}>WhatsApp Floating:</span>
                      <strong style={{ color: settings?.whatsapp?.enabled !== false ? '#16a34a' : '#64748b' }}>
                        {settings?.whatsapp?.enabled !== false ? `Active (${settings?.whatsapp?.phone})` : 'Disabled'}
                      </strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                      <span style={{ color: '#64748b' }}>Primary Phone:</span>
                      <strong style={{ color: '#0f172a' }}>{settings?.company?.phone1}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
                      <span style={{ color: '#64748b' }}>Coverage Area:</span>
                      <strong style={{ color: '#0f172a' }}>{settings?.company?.coverage || 'London & Surrey'}</strong>
                    </div>
                  </div>

                  <button
                    onClick={() => handleSaveSettings('Site Settings')}
                    style={{ width: '100%', padding: '12px', borderRadius: '10px', background: '#f59e0b', color: '#ffffff', fontWeight: 800, border: 'none', cursor: 'pointer', fontSize: '0.9rem', marginTop: '16px' }}
                  >
                    💾 Save &amp; Apply All Settings
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}
      </main>

      {/* ========================================================= */}
      {/* MODAL 1: LEAD DETAIL DRAWER                               */}
      {/* ========================================================= */}
      {selectedLead && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', justifyContent: 'flex-end', backdropFilter: 'blur(2px)' }}>
          <div style={{ width: '480px', maxWidth: '100%', background: '#ffffff', height: '100%', padding: '32px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px', boxShadow: '-8px 0 24px rgba(0,0,0,0.1)' }}>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '16px' }}>
              <div>
                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#f59e0b' }}>{selectedLead.id || selectedLead._id}</span>
                <h3 style={{ margin: '2px 0 0', fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>{selectedLead.name}</h3>
              </div>
              <button
                onClick={() => setSelectedLead(null)}
                style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1px solid #e2e8f0', background: '#f8fafc', cursor: 'pointer', fontWeight: 800 }}
              >
                ✕
              </button>
            </div>

            {/* Quick Actions */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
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
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '8px' }}>
                {['New', 'Contacted', 'Quote Sent', 'Booked'].map((st) => (
                  <button
                    key={st}
                    onClick={() => handleStatusChange(selectedLead.id || selectedLead._id, st)}
                    style={{
                      padding: '8px',
                      borderRadius: '6px',
                      border: '1px solid',
                      borderColor: selectedLead.status === st ? '#f59e0b' : '#cbd5e1',
                      background: selectedLead.status === st ? '#fef3c7' : '#ffffff',
                      color: selectedLead.status === st ? '#92400e' : '#475569',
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
          <div style={{ width: '560px', maxWidth: '100%', background: '#ffffff', borderRadius: '16px', padding: '28px', maxHeight: '90vh', overflowY: 'auto' }}>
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

              <button type="submit" style={{ padding: '12px', borderRadius: '8px', background: '#f59e0b', color: '#ffffff', fontWeight: 800, border: 'none', cursor: 'pointer', marginTop: '10px' }}>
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
          <div style={{ width: '520px', maxWidth: '100%', background: '#ffffff', borderRadius: '16px', padding: '28px', maxHeight: '90vh', overflowY: 'auto' }}>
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

              <button type="submit" style={{ padding: '12px', borderRadius: '8px', background: '#f59e0b', color: '#ffffff', fontWeight: 800, border: 'none', cursor: 'pointer', marginTop: '10px' }}>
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
          <div style={{ width: '520px', maxWidth: '100%', background: '#ffffff', borderRadius: '16px', padding: '28px', maxHeight: '90vh', overflowY: 'auto' }}>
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

              <button type="submit" style={{ padding: '12px', borderRadius: '8px', background: '#f59e0b', color: '#ffffff', fontWeight: 800, border: 'none', cursor: 'pointer', marginTop: '10px' }}>
                Save Review
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
