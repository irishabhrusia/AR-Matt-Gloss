'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { PaintTransition } from './PaintTransition';
import { ScrollToTopAndHash } from './ScrollToTopAndHash';
import { SvgDefs } from './SvgDefs';
import { ScrollProgress } from './ScrollProgress';
import { Header } from './Header';
import { MobileMenu } from './MobileMenu';
import { MobileBottomBar } from './MobileBottomBar';
import { Footer } from './Footer';
import { WhatsAppButton } from './WhatsAppButton';
import { PageStyleManager } from './PageStyleManager';

export default function ClientLayoutWrapper({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownClosed, setDropdownClosed] = useState(false);
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  const closeDropdown = useCallback(() => {
    setDropdownClosed(true);
  }, []);

  const resetDropdown = useCallback(() => {
    setDropdownClosed(false);
  }, []);

  const handleNavigate = useCallback(() => {
    setMenuOpen(false);
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setDropdownClosed(false);
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, [pathname]);

  return (
    <>
      <PageStyleManager />
      {isAdmin ? (
        <div style={{ minHeight: '100vh', background: '#F9F9F9' }}>{children}</div>
      ) : (
        <PaintTransition onNavigate={handleNavigate}>
          <ScrollToTopAndHash />
          <SvgDefs />
          <ScrollProgress />

          <Header
            menuOpen={menuOpen}
            setMenuOpen={setMenuOpen}
            dropdownClosed={dropdownClosed}
            onCloseDropdown={closeDropdown}
            onResetDropdown={resetDropdown}
          />
          <MobileMenu isOpen={menuOpen} onClose={closeMenu} />

          {children}

          <WhatsAppButton />
          <Footer />
          <MobileBottomBar />
        </PaintTransition>
      )}
    </>
  );
}
