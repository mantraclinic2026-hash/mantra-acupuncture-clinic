'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Inbox,
  Settings,
  Sparkles,
  Stethoscope,
  Activity,
  HelpCircle,
  UserCheck,
  LogOut,
  Image as ImageIcon,
  BookOpen,
  Menu,
  X,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

const NAV_ITEMS = [
  { label: 'Overview', shortLabel: 'Overview', href: '/admin', icon: LayoutDashboard },
  { label: 'Patient Inquiries', shortLabel: 'Inquiries', href: '/admin/inquiries', icon: Inbox },
  { label: 'Site Settings', shortLabel: 'Settings', href: '/admin/settings', icon: Settings },
  { label: 'Hero Content', shortLabel: 'Hero', href: '/admin/hero', icon: Sparkles },
  { label: 'About & Process', shortLabel: 'About', href: '/admin/about', icon: BookOpen },
  { label: 'Services CMS', shortLabel: 'Services', href: '/admin/services', icon: Activity },
  { label: 'Conditions CMS', shortLabel: 'Conditions', href: '/admin/conditions', icon: Stethoscope },
  { label: 'Practitioners', shortLabel: 'Doctors', href: '/admin/practitioner', icon: UserCheck },
  { label: 'FAQs CMS', shortLabel: 'FAQs', href: '/admin/faqs', icon: HelpCircle },
  { label: 'Gallery CMS', shortLabel: 'Gallery', href: '/admin/gallery', icon: ImageIcon },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const sliderRef = useRef<HTMLElement>(null);
  const activeTabRef = useRef<HTMLAnchorElement>(null);
  const dragStateRef = useRef({
    isPointerDown: false,
    startX: 0,
    startScrollLeft: 0,
    hasDragged: false,
  });

  const activeItem = NAV_ITEMS.find((item) => item.href === pathname) || NAV_ITEMS[0];

  const updateScrollIndicators = useCallback(() => {
    const el = sliderRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  // Auto-slide active tab into view when route changes
  useEffect(() => {
    if (activeTabRef.current) {
      activeTabRef.current.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
    const timer = setTimeout(updateScrollIndicators, 250);
    return () => clearTimeout(timer);
  }, [pathname, updateScrollIndicators]);

  // Keep scroll indicators updated on resize
  useEffect(() => {
    updateScrollIndicators();
    window.addEventListener('resize', updateScrollIndicators);
    return () => window.removeEventListener('resize', updateScrollIndicators);
  }, [updateScrollIndicators]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const slideBy = (direction: 'left' | 'right') => {
    const el = sliderRef.current;
    if (!el) return;
    const distance = Math.max(180, Math.round(el.clientWidth * 0.65));
    el.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLElement>) => {
    const el = sliderRef.current;
    if (!el) return;
    dragStateRef.current = {
      isPointerDown: true,
      startX: e.pageX,
      startScrollLeft: el.scrollLeft,
      hasDragged: false,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = sliderRef.current;
    const state = dragStateRef.current;
    if (!el || !state.isPointerDown) return;
    const delta = e.pageX - state.startX;
    if (Math.abs(delta) > 5) {
      state.hasDragged = true;
      e.preventDefault();
      el.scrollLeft = state.startScrollLeft - delta;
    }
  };

  const handleMouseUpOrLeave = () => {
    dragStateRef.current.isPointerDown = false;
  };

  const handleSignOut = async () => {
    setMobileMenuOpen(false);
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/admin/login');
    router.refresh();
  };

  return (
    <>
      {/* ─── MOBILE TOP HEADER + SLIDABLE SECTION BAR (< md) ─── */}
      <header className="md:hidden sticky top-0 z-40 w-full max-w-full overflow-hidden bg-[#12291E] text-[#EBF2EE] shadow-md">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#C5A059]/20">
          <Link href="/admin" className="flex items-center gap-2.5 min-w-0">
            <div className="min-w-0">
              <span className="font-serif text-lg font-bold text-white block leading-tight">
                Mantra CMS
              </span>
              <span className="text-[10px] uppercase tracking-widest text-[#C5A059] block font-medium truncate">
                {activeItem.label}
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1B3B2B] border border-[#C5A059]/30 text-xs font-semibold text-white hover:bg-[#234B37] transition-colors shrink-0"
            aria-label="Open admin sections menu"
          >
            <Menu className="w-4 h-4 text-[#C5A059]" />
            <span>Sections</span>
          </button>
        </div>

        {/* Slidable Horizontal Section Switcher */}
        <div className="relative bg-[#0E2017] w-full max-w-full">
          {/* Left Fade & Slide Button */}
          {canScrollLeft && (
            <button
              type="button"
              onClick={() => slideBy('left')}
              aria-label="Slide sections left"
              className="absolute left-0 top-0 bottom-0 z-10 flex items-center pl-1 pr-3 bg-gradient-to-r from-[#0E2017] via-[#0E2017]/90 to-transparent text-[#C5A059] active:scale-95 transition-transform"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}

          <nav
            ref={sliderRef}
            aria-label="Admin sections"
            onScroll={updateScrollIndicators}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUpOrLeave}
            onMouseLeave={handleMouseUpOrLeave}
            className="flex items-center gap-2 overflow-x-auto scroll-smooth snap-x snap-proximity touch-pan-x overscroll-x-contain px-3 py-2.5 no-scrollbar select-none cursor-grab active:cursor-grabbing"
            style={{ WebkitOverflowScrolling: 'touch' }}
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  ref={isActive ? activeTabRef : undefined}
                  href={item.href}
                  draggable={false}
                  onClick={(e) => {
                    if (dragStateRef.current.hasDragged) {
                      e.preventDefault();
                      dragStateRef.current.hasDragged = false;
                    }
                  }}
                  className={`snap-center inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-all ${
                    isActive
                      ? 'bg-[#C5A059] text-white font-semibold shadow-sm'
                      : 'bg-[#1B3B2B]/80 text-[#EBF2EE]/85 hover:bg-[#1B3B2B] hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.shortLabel}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Fade & Slide Button */}
          {canScrollRight && (
            <button
              type="button"
              onClick={() => slideBy('right')}
              aria-label="Slide sections right"
              className="absolute right-0 top-0 bottom-0 z-10 flex items-center pr-1 pl-3 bg-gradient-to-l from-[#0E2017] via-[#0E2017]/90 to-transparent text-[#C5A059] active:scale-95 transition-transform"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* ─── MOBILE SLIDE-OVER DRAWER (< md) ─── */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer Panel */}
          <div className="relative z-10 w-72 max-w-[85vw] bg-[#12291E] text-[#EBF2EE] flex flex-col justify-between h-full shadow-2xl overflow-y-auto">
            <div className="p-5 space-y-6">
              <div className="flex items-center justify-between border-b border-[#C5A059]/20 pb-4">
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block"
                >
                  <span className="font-serif text-xl font-bold text-white block">
                    Mantra CMS
                  </span>
                  <span className="text-[10px] uppercase tracking-widest text-[#C5A059] block font-medium">
                    All Admin Sections
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-xl bg-[#1B3B2B] text-[#EBF2EE] hover:text-white transition-colors"
                  aria-label="Close admin sections menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <nav className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                        isActive
                          ? 'bg-[#C5A059] text-white font-semibold'
                          : 'text-[#EBF2EE]/85 hover:bg-[#1B3B2B] hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="p-5 border-t border-[#C5A059]/20 space-y-2">
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium text-[#EBF2EE]/80 hover:text-white hover:bg-[#1B3B2B] transition-colors"
              >
                <ExternalLink className="w-4 h-4 text-[#C5A059]" />
                <span>View Live Website</span>
              </a>
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-950/30 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out Admin</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── DESKTOP SIDEBAR (>= md) ─── */}
      <aside className="hidden md:flex w-64 bg-[#12291E] text-[#EBF2EE] flex-col justify-between p-6 shrink-0 sticky top-0 h-screen overflow-y-auto">
        <div className="space-y-8">
          {/* Brand */}
          <div>
            <Link href="/admin" className="block">
              <span className="font-serif text-xl font-bold text-white block">
                Mantra CMS
              </span>
              <span className="text-[10px] uppercase tracking-widest text-[#C5A059] block font-medium">
                Admin Portal
              </span>
            </Link>
          </div>

          {/* Links */}
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[#C5A059] text-white font-semibold'
                      : 'text-[#EBF2EE]/80 hover:bg-[#1B3B2B] hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer Controls */}
        <div className="pt-6 border-t border-[#C5A059]/20 space-y-2">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-[#EBF2EE]/80 hover:text-white hover:bg-[#1B3B2B] transition-colors"
          >
            <ExternalLink className="w-4 h-4 text-[#C5A059]" />
            <span>View Live Website</span>
          </a>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-950/30 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out Admin</span>
          </button>
        </div>
      </aside>
    </>
  );
}
