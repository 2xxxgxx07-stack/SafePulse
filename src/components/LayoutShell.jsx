import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  Bell,
  FileBarChart2,
  Users,
  DatabaseBackup,
  Settings,
  Menu,
  ChevronLeft,
  Wifi,
  WifiOff,
  RefreshCw,
  LogOut,
  UserCircle,
  Activity,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  AlertTriangle,
  Clock,
  CheckCircle2,
  X,
} from 'lucide-react';
import { useCms } from '../context/CmsContext';

const NAV_GROUPS = [
  {
    id: 'operations',
    title: 'ภาพรวม & ปฏิบัติการ',
    items: [
      { id: 'dashboard', label: 'หน้าหลัก (สรุปเหตุการณ์)', icon: LayoutDashboard },
      { id: 'incidents', label: 'บันทึกเหตุการณ์ & MCATT', icon: ClipboardList },
      { id: 'alerts', label: 'การแจ้งเตือนติดตาม', icon: Bell, badgeKey: 'alerts' },
    ],
  },
  {
    id: 'reports',
    title: 'รายงาน & วิเคราะห์',
    items: [
      { id: 'reports', label: 'รายงานกรมสุขภาพจิต', icon: FileBarChart2 },
    ],
  },
  {
    id: 'admin',
    title: 'จัดการระบบ',
    items: [
      { id: 'users', label: 'จัดการข้อมูลผู้ใช้งาน', icon: Users, badgeKey: 'userRequests' },
      { id: 'backup', label: 'นำเข้า / สำรองข้อมูล', icon: DatabaseBackup, badgeKey: 'queue' },
      { id: 'master', label: 'ตั้งค่าข้อมูลหลัก', icon: Settings },
    ],
  },
];

const NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export default function LayoutShell({ children }) {
  const {
    activePage,
    setActivePage,
    currentUser,
    isOnline,
    autoSync,
    syncQueue,
    toggleOnline,
    toggleAutoSync,
    syncAllQueued,
    overdueCount,
    dueSoonCount,
    lostContactCount,
    pendingUserRequests,
    simulatedDaysOffset,
    simulateHighRiskCase,
    simulateTimeSkip15Days,
    logout,
    toasts,
    victims,
  } = useCms();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifDrawer, setShowNotifDrawer] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);

  const totalAlerts = overdueCount + dueSoonCount + lostContactCount;
  const activeNav = NAV_ITEMS.find((n) => n.id === activePage) || {
    label:
      activePage === 'profile'
        ? 'ข้อมูลผู้ใช้ (My Profile)'
        : activePage === 'incident-detail'
        ? 'รายละเอียดเหตุการณ์วิกฤต'
        : 'SafePulse กรมสุขภาพจิต',
  };

  // Close overlays with Escape key (WCAG 2.1.1 Keyboard accessibility)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowNotifDrawer(false);
        setShowProfileMenu(false);
        setMobileMenuOpen(false);
        setDemoOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavClick = (id) => {
    setActivePage(id);
    setMobileMenuOpen(false);
  };

  const renderNavItems = (isMobile = false) => {
    const showText = isMobile || !collapsed;
    return (
      <nav className="flex-1 py-4 px-2.5 overflow-y-auto space-y-5" aria-label="เมนูหลัก">
        {NAV_GROUPS.map((group, groupIdx) => (
          <div key={group.id}>
            {showText ? (
              <div className="px-3 mb-1.5 text-[11px] font-semibold tracking-wide text-slate-400">
                {group.title}
              </div>
            ) : (
              groupIdx > 0 && <div className="border-t border-white/10 my-2.5 mx-2" aria-hidden="true" />
            )}

            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                const badge =
                  item.badgeKey === 'alerts' && totalAlerts > 0
                    ? totalAlerts
                    : item.badgeKey === 'queue' && syncQueue.length > 0
                    ? syncQueue.length
                    : item.badgeKey === 'userRequests' && pendingUserRequests?.length > 0
                    ? pendingUserRequests.length
                    : 0;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full min-h-[42px] flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors relative ${
                      isActive
                        ? 'bg-[#193847] text-white shadow-sm border-l-4 border-[#ff730f]'
                        : 'text-slate-200 hover:bg-white/10 hover:text-white border-l-4 border-transparent'
                    }`}
                    title={!showText ? item.label : undefined}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#ff730f]' : 'text-slate-300'}`}
                        aria-hidden="true"
                      />
                      {showText && <span className="truncate">{item.label}</span>}
                    </div>
                    {showText && badge > 0 && (
                      <span
                        className="text-xs font-bold px-2 py-0.5 rounded-full tabular-nums bg-[#b91c1c] text-white"
                        aria-label={`${badge} รายการ`}
                      >
                        {badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    );
  };

  return (
    <div className="min-h-screen flex bg-[#cfd9df]">
      {/* Skip to Main Content */}
      <a href="#main-content" className="skip-link">
        ข้ามไปยังเนื้อหาหลัก
      </a>

      {/* Mobile Sidebar Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Slide-out Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#102631] text-white flex flex-col transform transition-transform duration-200 lg:hidden ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="เมนูนำทางบนมือถือ"
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#08752b] border border-[#16a63a] flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5 text-white" aria-hidden="true" />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-bold tracking-tight">SafePulse</div>
              <div className="text-xs text-emerald-300">กรมสุขภาพจิต</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="ปิดเมนู"
            className="p-2 rounded-lg hover:bg-white/10 text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {renderNavItems(true)}
      </aside>

      {/* Desktop Collapsible Left Sidebar (#102631) */}
      <aside
        className={`hidden lg:flex ${
          collapsed ? 'w-[76px]' : 'w-64'
        } bg-[#102631] text-white flex-col transition-all duration-200 shrink-0 sticky top-0 h-screen z-30`}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-9 h-9 rounded-lg bg-[#08752b] border border-[#16a63a] flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5 text-white" aria-hidden="true" />
            </div>
            {!collapsed && (
              <div className="leading-tight truncate">
                <div className="text-sm font-bold tracking-tight">SafePulse</div>
                <div className="text-xs text-emerald-300">กรมสุขภาพจิต</div>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="p-2 rounded-lg hover:bg-white/10 text-slate-200"
            aria-label={collapsed ? 'ขยายเมนูด้านซ้าย' : 'ย่อเมนูด้านซ้าย'}
            title={collapsed ? 'ขยายเมนู' : 'ย่อเมนู'}
          >
            {collapsed ? <Menu className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {renderNavItems(false)}

        {/* Sidebar Footer */}
        {!collapsed && (
          <div className="p-4 border-t border-white/10 text-xs text-slate-300 space-y-1">
            <div className="font-medium text-slate-200">ระบบติดตามวิกฤตสุขภาพจิต</div>
            <div className="text-slate-400 tabular-nums">
              เวลาจำลอง: +{simulatedDaysOffset} วัน
            </div>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar with 3px Orange Bottom Border */}
        <header className="h-16 bg-white border-b-[3px] border-[#ff730f] px-4 lg:px-6 flex items-center justify-between sticky top-0 z-20 shadow-sm">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="เปิดเมนูนำทาง"
              className="lg:hidden p-2 rounded-lg border border-[#e0e7eb] text-slate-700 hover:bg-slate-50"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base lg:text-lg font-bold text-slate-900 truncate">
              {activeNav.label}
            </h1>
            {syncQueue.length > 0 && (
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-300 tabular-nums">
                รอ Sync {syncQueue.length} รายการ
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Auto-Sync Switch + Online/Offline Toggle */}
            <div className="flex items-center gap-2 bg-slate-50 border border-[#e0e7eb] rounded-lg px-2.5 py-1.5">
              <label className="hidden md:flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoSync}
                  onChange={toggleAutoSync}
                  className="rounded text-[#08752b]"
                />
                <span>Auto sync</span>
              </label>

              <button
                type="button"
                onClick={toggleOnline}
                aria-label={`สถานะเครือข่ายปัจจุบัน ${isOnline ? 'Online' : 'Offline'} คลิกเพื่อสลับ`}
                className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-md transition-colors ${
                  isOnline
                    ? 'bg-emerald-100 text-[#065f23]'
                    : 'bg-red-100 text-[#991b1b]'
                }`}
                title="คลิกเพื่อจำลองสลับ Online / Offline"
              >
                {isOnline ? (
                  <Wifi className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{isOnline ? 'Online' : 'Offline'}</span>
              </button>

              {syncQueue.length > 0 && isOnline && (
                <button
                  type="button"
                  onClick={syncAllQueued}
                  aria-label="Sync ข้อมูลในคิวทันที"
                  className="p-1.5 rounded bg-[#08752b] text-white hover:bg-[#065f23]"
                  title="Sync คิวทันที"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowProfileMenu(false);
                  setShowNotifDrawer((s) => !s);
                }}
                aria-label={`การแจ้งเตือนด่วน ${totalAlerts} รายการ`}
                aria-expanded={showNotifDrawer}
                className="relative min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-[#e0e7eb] hover:bg-slate-50 text-slate-700"
                title="การแจ้งเตือนด่วน"
              >
                <Bell className="w-4 h-4" aria-hidden="true" />
                {totalAlerts > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#b91c1c] text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
                    {totalAlerts}
                  </span>
                )}
              </button>

              {showNotifDrawer && (
                <div
                  role="dialog"
                  aria-label="กล่องแจ้งเตือนเคสติดตาม"
                  className="absolute right-0 mt-2 w-80 bg-white rounded-xl border border-[#e0e7eb] shadow-xl z-40 p-3"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-[#e0e7eb]">
                    <span className="text-sm font-bold text-slate-900">แจ้งเตือนเคสติดตาม</span>
                    <button
                      type="button"
                      onClick={() => setShowNotifDrawer(false)}
                      aria-label="ปิดหน้าต่างแจ้งเตือน"
                      className="p-1 rounded text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="py-2 space-y-2 max-h-64 overflow-y-auto text-xs">
                    {victims
                      .filter((v) => v.daysOverdue > 0 || v.daysUntilDue <= 3)
                      .slice(0, 5)
                      .map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => {
                            setActivePage('alerts');
                            setShowNotifDrawer(false);
                          }}
                          className="w-full text-left p-2.5 rounded-lg bg-slate-50 hover:bg-orange-50 border border-[#e0e7eb]"
                        >
                          <div className="font-semibold text-slate-900">{v.fullName}</div>
                          <div className="text-slate-600 mt-0.5 tabular-nums">
                            {v.daysOverdue > 0
                              ? `เกินกำหนดประเมิน ${v.daysOverdue} วัน`
                              : `ใกล้ครบกำหนดใน ${v.daysUntilDue} วัน`}
                          </div>
                        </button>
                      ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActivePage('alerts');
                      setShowNotifDrawer(false);
                    }}
                    className="w-full mt-1 py-2 rounded-lg bg-[#08752b] text-white text-xs font-semibold hover:bg-[#065f23]"
                  >
                    ดูการแจ้งเตือนทั้งหมด
                  </button>
                </div>
              )}
            </div>

            {/* User Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowNotifDrawer(false);
                  setShowProfileMenu((s) => !s);
                }}
                aria-expanded={showProfileMenu}
                aria-label="เมนูโปรไฟล์ผู้ใช้"
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 min-h-[40px] rounded-lg border border-[#e0e7eb] hover:bg-slate-50"
              >
                <div className="w-7 h-7 rounded-full bg-[#08752b] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {currentUser.fullName.charAt(0)}
                </div>
                <div className="hidden md:block text-left leading-tight">
                  <div className="text-xs font-semibold text-slate-900 max-w-[140px] truncate">
                    {currentUser.fullName}
                  </div>
                  <div className="text-[11px] text-slate-500 max-w-[140px] truncate">
                    {currentUser.organization}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
              </button>

              {showProfileMenu && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-52 bg-white rounded-xl border border-[#e0e7eb] shadow-xl z-40 py-1.5 text-xs"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setActivePage('profile');
                      setShowProfileMenu(false);
                    }}
                    className="w-full px-3.5 py-2.5 text-left hover:bg-slate-50 flex items-center gap-2 text-slate-800 font-medium"
                  >
                    <UserCircle className="w-4 h-4 text-[#08752b]" aria-hidden="true" />
                    ข้อมูลผู้ใช้ (My Profile)
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setShowProfileMenu(false);
                      logout();
                    }}
                    className="w-full px-3.5 py-2.5 text-left hover:bg-red-50 flex items-center gap-2 text-[#b91c1c] font-medium"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                    ออกจากระบบ
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main id="main-content" className="flex-1 p-4 lg:p-6 pb-20 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Toast Notifications (ARIA live region) */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed top-20 right-4 z-50 space-y-2 max-w-sm w-full pointer-events-none"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto px-4 py-3 rounded-xl shadow-lg border text-xs font-semibold flex items-center gap-2.5 bg-white ${
              t.type === 'success'
                ? 'border-emerald-300 text-[#065f23]'
                : t.type === 'warning'
                ? 'border-amber-300 text-amber-900'
                : t.type === 'error'
                ? 'border-red-300 text-[#991b1b]'
                : 'border-slate-300 text-slate-800'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.message}</span>
          </div>
        ))}
      </div>

      {/* Collapsible Demo Control Panel (Bottom-Right so it never overlaps Sidebar) */}
      <div className="fixed bottom-4 right-4 z-40">
        <div className="bg-[#102631] text-white rounded-xl border border-slate-700 shadow-2xl overflow-hidden w-64">
          <button
            type="button"
            onClick={() => setDemoOpen((o) => !o)}
            aria-expanded={demoOpen}
            className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-bold bg-[#193847] hover:bg-slate-800"
          >
            <span className="flex items-center gap-1.5 text-orange-300">
              <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
              Demo Control Panel
            </span>
            {demoOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>

          {demoOpen && (
            <div className="p-2.5 space-y-2 text-xs">
              <button
                type="button"
                onClick={toggleOnline}
                className="w-full px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-left flex items-center justify-between"
              >
                <span>สลับ Online / Offline</span>
                <span className={isOnline ? 'text-emerald-300 font-bold' : 'text-red-300 font-bold'}>
                  {isOnline ? 'Online' : 'Offline'}
                </span>
              </button>
              <button
                type="button"
                onClick={simulateHighRiskCase}
                className="w-full px-3 py-2 rounded-lg bg-[#b91c1c] hover:bg-red-800 text-white text-left flex items-center gap-2 font-medium"
              >
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                จำลองเพิ่มเคสเสี่ยงสูง 1 ราย
              </button>
              <button
                type="button"
                onClick={simulateTimeSkip15Days}
                className="w-full px-3 py-2 rounded-lg bg-[#c2410c] hover:bg-orange-800 text-white text-left flex items-center gap-2 font-medium"
              >
                <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                จำลองข้ามเวลา +15 วัน
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
