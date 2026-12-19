import React from 'react';
import Link from 'next/link';
import {
  Inbox,
  Activity,
  Stethoscope,
  Settings,
  ArrowRight,
  Clock,
  Phone,
  Calendar,
  Sparkles,
  BookOpen,
  UserCheck,
  HelpCircle,
  Image as ImageIcon,
} from 'lucide-react';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { ConsultationInquiry } from '@/lib/types';

export default async function AdminDashboardOverview() {
  const supabase = await createServerSupabaseClient();

  const [
    { count: totalInquiries },
    { count: newInquiries },
    { count: servicesCount },
    { count: conditionsCount },
    { count: practitionersCount },
    { count: faqsCount },
    { count: galleryCount },
    { data: recentInquiries },
  ] = await Promise.all([
    supabase.from('consultation_inquiries').select('*', { count: 'exact', head: true }),
    supabase.from('consultation_inquiries').select('*', { count: 'exact', head: true }).eq('status', 'new'),
    supabase.from('services').select('*', { count: 'exact', head: true }).eq('is_published', true),
    supabase.from('conditions').select('*', { count: 'exact', head: true }).eq('is_published', true),
    supabase.from('practitioners').select('*', { count: 'exact', head: true }),
    supabase.from('faqs').select('*', { count: 'exact', head: true }),
    supabase.from('gallery_items').select('*', { count: 'exact', head: true }),
    supabase.from('consultation_inquiries').select('*').order('created_at', { ascending: false }).limit(5),
  ]);

  const inquiriesList = (recentInquiries || []) as ConsultationInquiry[];

  const adminSections = [
    {
      title: 'Patient Inquiries',
      href: '/admin/inquiries',
      icon: Inbox,
      badge: `${newInquiries || 0} New`,
      description: 'Review appointment requests, update inquiry status, and record receptionist notes.',
    },
    {
      title: 'Site & Contact Settings',
      href: '/admin/settings',
      icon: Settings,
      badge: 'Global',
      description: 'Update phone numbers, WhatsApp prompts, address, working hours, and CTA labels.',
    },
    {
      title: 'Hero Content',
      href: '/admin/hero',
      icon: Sparkles,
      badge: 'Homepage',
      description: 'Edit homepage headline, CTAs, and desktop & mobile hero banner photos.',
    },
    {
      title: 'About & Process',
      href: '/admin/about',
      icon: BookOpen,
      badge: 'Story',
      description: 'Update clinic story paragraphs and the sequential treatment process steps.',
    },
    {
      title: 'Services CMS',
      href: '/admin/services',
      icon: Activity,
      badge: `${servicesCount || 0} Live`,
      description: 'Create, edit, or update images and descriptions for treatment services.',
    },
    {
      title: 'Conditions CMS',
      href: '/admin/conditions',
      icon: Stethoscope,
      badge: `${conditionsCount || 0} Live`,
      description: 'Manage supported health concerns grouped by category and detail pages.',
    },
    {
      title: 'Practitioners',
      href: '/admin/practitioner',
      icon: UserCheck,
      badge: `${practitionersCount || 0} Profiles`,
      description: 'Manage clinic doctors, qualifications, bios, display order, and portraits.',
    },
    {
      title: 'FAQs CMS',
      href: '/admin/faqs',
      icon: HelpCircle,
      badge: `${faqsCount || 0} Total`,
      description: 'Add, edit, or hide frequently asked patient questions and answers.',
    },
    {
      title: 'Gallery CMS',
      href: '/admin/gallery',
      icon: ImageIcon,
      badge: `${galleryCount || 0}/50 Photos`,
      description: 'Upload and manage up to 50 clinic atmosphere and treatment room photos.',
    },
  ];

  return (
    <div className="space-y-8">
      
      {/* Title */}
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1B3B2B]">
          Dashboard Overview
        </h1>
        <p className="text-xs sm:text-sm text-[#586962] mt-1">
          Welcome to Mantra Acupuncture Clinic Content Management System.
        </p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        
        <div className="bg-[#EEE4D8] p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-[#E6DFD3] space-y-1.5 sm:space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#586962]">New Inquiries</span>
            <Inbox className="w-4 h-4 sm:w-5 sm:h-5 text-[#C5A059] shrink-0" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#1B3B2B]">{newInquiries || 0}</p>
          <span className="text-[10px] sm:text-[11px] text-[#25D366] font-medium block">Requires Attention</span>
        </div>

        <div className="bg-[#EEE4D8] p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-[#E6DFD3] space-y-1.5 sm:space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#586962]">Total Inquiries</span>
            <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-[#1B3B2B] shrink-0" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#1B3B2B]">{totalInquiries || 0}</p>
          <span className="text-[10px] sm:text-[11px] text-[#586962] block">All Enquiries</span>
        </div>

        <div className="bg-[#EEE4D8] p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-[#E6DFD3] space-y-1.5 sm:space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#586962]">Active Services</span>
            <Activity className="w-4 h-4 sm:w-5 sm:h-5 text-[#1B3B2B] shrink-0" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#1B3B2B]">{servicesCount || 0}</p>
          <span className="text-[10px] sm:text-[11px] text-[#586962] block">Live CMS Services</span>
        </div>

        <div className="bg-[#EEE4D8] p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-[#E6DFD3] space-y-1.5 sm:space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#586962]">Gallery Photos</span>
            <ImageIcon className="w-4 h-4 sm:w-5 sm:h-5 text-[#1B3B2B] shrink-0" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-[#1B3B2B]">
            {galleryCount || 0}<span className="text-sm sm:text-base font-normal text-[#586962]">/50</span>
          </p>
          <span className="text-[10px] sm:text-[11px] text-[#586962] block">Uploaded Images</span>
        </div>

      </div>

      {/* All Admin Sections Grid */}
      <div className="space-y-4">
        <div>
          <h2 className="font-serif text-xl font-bold text-[#1B3B2B]">
            All Admin Sections
          </h2>
          <p className="text-xs text-[#586962]">
            Tap any section below to view and update clinic content.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {adminSections.map((section) => {
            const Icon = section.icon;
            return (
              <Link
                key={section.href}
                href={section.href}
                className="p-5 bg-[#EEE4D8] rounded-2xl border border-[#E6DFD3] hover:border-[#C5A059] transition-all space-y-2.5 group flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="p-2 rounded-xl bg-[#FAF2EB] border border-[#E6DFD3] text-[#1B3B2B] group-hover:text-[#C5A059] transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#FAF2EB] border border-[#E6DFD3] text-[#586962]">
                      {section.badge}
                    </span>
                  </div>
                  <h3 className="font-serif font-bold text-base text-[#1B3B2B] group-hover:text-[#C5A059] transition-colors">
                    {section.title}
                  </h3>
                  <p className="text-xs text-[#586962] leading-relaxed">
                    {section.description}
                  </p>
                </div>

                <div className="pt-2 flex items-center text-xs font-semibold text-[#1B3B2B] group-hover:text-[#C5A059] transition-colors">
                  <span>Open Section</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Inquiries Section */}
      <div className="bg-[#EEE4D8] rounded-3xl p-4 sm:p-6 border border-[#E6DFD3] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#1B3B2B]">
              Recent Patient Inquiries
            </h2>
            <p className="text-xs text-[#586962]">Latest appointment requests submitted via consultation form</p>
          </div>
          <Link
            href="/admin/inquiries"
            className="inline-flex items-center text-xs font-bold text-[#1B3B2B] hover:text-[#C5A059] transition-colors self-start sm:self-auto"
          >
            <span>View All Inquiries</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>

        {inquiriesList.length === 0 ? (
          <div className="p-6 sm:p-8 text-center bg-[#FAF2EB] rounded-2xl border border-[#E6DFD3] text-sm text-[#586962]">
            No patient inquiries received yet. Submit test entry via consultation form to verify.
          </div>
        ) : (
          <div className="space-y-3">
            {inquiriesList.map((inq) => (
              <div
                key={inq.id}
                className="bg-[#FAF2EB] p-4 rounded-2xl border border-[#E6DFD3] flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-[#1B3B2B] text-sm sm:text-base">{inq.full_name}</span>
                    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-md ${
                      inq.status === 'new' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {inq.status}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#586962]">
                    <span className="flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 shrink-0" />
                      {inq.phone}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      {new Date(inq.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <Link
                  href="/admin/inquiries"
                  className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[#1B3B2B] text-white text-xs font-medium hover:bg-[#12291E] shrink-0"
                >
                  Manage Inquiry
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
