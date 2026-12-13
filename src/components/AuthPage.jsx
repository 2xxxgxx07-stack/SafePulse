import React, { useState } from 'react';
import {
  ShieldCheck,
  QrCode,
  UserPlus,
  LogIn,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ArrowLeft,
  Building2,
  User,
  Lock,
  X,
  Activity,
} from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { HEALTH_REGIONS } from '../data/mockData';

export default function AuthPage() {
  const { login, loginWithThaID, registerUser, users } = useCms();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('nattapong.mcatt');
  const [password, setPassword] = useState('••••••••••');
  const [showThaIDModal, setShowThaIDModal] = useState(false);

  // Registration Stepper (3 steps)
  const [step, setStep] = useState(1);
  const [regForm, setRegForm] = useState({
    prefix: 'นางสาว',
    firstName: '',
    lastName: '',
    citizenId: '',
    regionId: 12,
    province: 'สงขลา',
    district: 'เมืองสงขลา',
    subdistrict: 'พะวง',
    organization: 'โรงพยาบาลจิตเวชสงขลาราชนครินทร์',
    username: '',
    password: '',
    confirmPassword: '',
    pdpaAccepted: false,
  });

  const isUsernameValid = /^[a-zA-Z0-9._-]{4,}$/.test(regForm.username);
  const isUsernameDuplicate = users.some(
    (u) => u.username.toLowerCase() === regForm.username.trim().toLowerCase()
  );

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    login(username);
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    if (!regForm.pdpaAccepted || isUsernameDuplicate || !isUsernameValid) return;
    registerUser(regForm);
  };

  const updateReg = (field, value) => {
    setRegForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'regionId') {
        const region = HEALTH_REGIONS.find((r) => r.id === Number(value));
        if (region) {
          next.organization = region.hospital;
        }
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#cfd9df]">
      {/* Left Brand Panel */}
      <div className="lg:w-5/12 bg-[#102631] text-white p-8 lg:p-12 flex flex-col justify-between relative overflow-hidden">
        <div
          className="absolute -right-24 -top-24 w-80 h-80 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #16a63a, transparent)' }}
        />
        <div
          className="absolute -left-16 -bottom-16 w-64 h-64 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #ff730f, transparent)' }}
        />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-[#08752b] border border-[#16a63a] flex items-center justify-center shadow-lg">
              <Activity className="w-7 h-7 text-white" />
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-emerald-300 font-semibold">
                Department of Mental Health
              </div>
              <div className="text-xl font-bold tracking-tight">กรมสุขภาพจิต</div>
            </div>
          </div>

          <h1 className="text-3xl lg:text-4xl font-bold leading-snug mb-4">
            SafePulse <span className="text-[#ff730f]">DMH</span>
          </h1>
          <p className="text-slate-300 text-sm lg:text-base leading-relaxed mb-8">
            ระบบติดตามและบริหารจัดการเหตุการณ์สุขภาพจิตในภาวะวิกฤต ครอบคลุมการประเมินทีม MCATT
            3 ระยะ การแจ้งเตือนติดตามเชิงรุก และรองรับการทำงานแบบ Offline Sync สำหรับพื้นที่ประสบภัย
          </p>

          <div className="space-y-3 text-sm">
            {[
              'ติดตามผู้ประสบภัย 3 ระยะ (0–2 สัปดาห์ / 2 สัปดาห์–3 เดือน / 3 เดือน+)',
              'ประเมิน MCATT อัตโนมัติ พร้อมคำนวณระดับความเสี่ยงทันที',
              'รองรับ Offline Queue & Auto-Sync เมื่อกลับสู่พื้นที่ที่มีสัญญาณ',
            ].map((item, idx) => (
              <div key={idx} className="flex items-start gap-2.5 text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-[#16a63a] shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 mt-10 pt-6 border-t border-white/10 text-xs text-slate-400 flex items-center justify-between">
          <span>กองบริหารระบบบริการสุขภาพจิต • เวอร์ชันต้นแบบ 2.5</span>
          <span className="text-[#ff730f] font-medium">PDPA Protected</span>
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-lg bg-white rounded-xl border border-[#e0e7eb] shadow-sm p-6 sm:p-8">
          {/* Mode Switch Tabs */}
          <div className="flex border-b border-[#e0e7eb] mb-6">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition-colors flex items-center justify-center gap-2 ${
                mode === 'login'
                  ? 'border-[#08752b] text-[#08752b]'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              <LogIn className="w-4 h-4" />
              เข้าสู่ระบบ
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setStep(1);
              }}
              className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition-colors flex items-center justify-center gap-2 ${
                mode === 'register'
                  ? 'border-[#08752b] text-[#08752b]'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              สมัครสมาชิก (MCATT)
            </button>
          </div>

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  ชื่อผู้ใช้งาน (Username)
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="กรอกชื่อผู้ใช้งาน"
                    className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-[#e0e7eb] focus:outline-none focus:ring-2 focus:ring-[#08752b]/20 focus:border-[#08752b]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  รหัสผ่าน (Password)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="กรอกรหัสผ่าน"
                    className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-[#e0e7eb] focus:outline-none focus:ring-2 focus:ring-[#08752b]/20 focus:border-[#08752b]"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded text-[#08752b]" />
                  <span>จดจำการเข้าสู่ระบบ</span>
                </label>
                <span className="text-[#08752b] font-medium">บัญชีทดสอบ: nattapong.mcatt</span>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-lg bg-[#08752b] hover:bg-[#16a63a] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <LogIn className="w-4 h-4" />
                เข้าสู่ระบบ SafePulse
              </button>

              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#e0e7eb]" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-2 bg-white text-slate-400">หรือยืนยันตัวตนภาครัฐ</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowThaIDModal(true)}
                className="w-full py-2.5 px-4 rounded-lg bg-[#050b4d] hover:bg-[#0c1468] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2.5 border border-[#0c1468] shadow-sm"
              >
                <img
                  src="./thaid-logo.jpg"
                  alt="ThaID"
                  className="w-6 h-6 rounded object-cover shrink-0"
                />
                เข้าสู่ระบบด้วย ThaID (Digital ID)
              </button>
            </form>
          ) : (
            /* 3-Step Registration Stepper */
            <form onSubmit={handleRegisterSubmit}>
              {/* Stepper Header */}
              <div className="flex items-center justify-between mb-6">
                {[
                  { num: 1, title: 'ข้อมูลส่วนตัว' },
                  { num: 2, title: 'พื้นที่และสังกัด' },
                  { num: 3, title: 'บัญชีผู้ใช้ & PDPA' },
                ].map((s, idx) => (
                  <React.Fragment key={s.num}>
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold tabular-nums ${
                          step === s.num
                            ? 'bg-[#08752b] text-white'
                            : step > s.num
                            ? 'bg-[#16a63a] text-white'
                            : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        {step > s.num ? '✓' : s.num}
                      </div>
                      <span
                        className={`text-xs font-semibold hidden sm:inline ${
                          step >= s.num ? 'text-slate-800' : 'text-slate-400'
                        }`}
                      >
                        {s.title}
                      </span>
                    </div>
                    {idx < 2 && <div className="flex-1 h-0.5 bg-slate-200 mx-2" />}
                  </React.Fragment>
                ))}
              </div>

              {step === 1 && (
                <div className="space-y-3.5">
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">คำนำหน้า</label>
                      <select
                        value={regForm.prefix}
                        onChange={(e) => updateReg('prefix', e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-[#e0e7eb]"
                      >
                        <option>นาย</option>
                        <option>นาง</option>
                        <option>นางสาว</option>
                        <option>นพ.</option>
                        <option>พญ.</option>
                        <option>พว.</option>
                      </select>
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">ชื่อ *</label>
                      <input
                        type="text"
                        value={regForm.firstName}
                        onChange={(e) => updateReg('firstName', e.target.value)}
                        placeholder="เช่น ศิริพร"
                        className="w-full px-3 py-2 text-sm rounded-lg border border-[#e0e7eb]"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">นามสกุล *</label>
                    <input
                      type="text"
                      value={regForm.lastName}
                      onChange={(e) => updateReg('lastName', e.target.value)}
                      placeholder="เช่น วงศ์สุวรรณ"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#e0e7eb]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      เลขบัตรประจำตัวประชาชน 13 หลัก *
                    </label>
                    <input
                      type="text"
                      maxLength={13}
                      value={regForm.citizenId}
                      onChange={(e) => updateReg('citizenId', e.target.value.replace(/\D/g, ''))}
                      placeholder="1xxxxxxxxxxxx"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#e0e7eb] tabular-nums"
                      required
                    />
                  </div>
                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      disabled={!regForm.firstName || !regForm.lastName || regForm.citizenId.length < 13}
                      className="px-4 py-2 rounded-lg bg-[#08752b] hover:bg-[#16a63a] disabled:bg-slate-300 text-white text-sm font-semibold flex items-center gap-1.5"
                    >
                      ถัดไป <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">เขตสุขภาพ</label>
                    <select
                      value={regForm.regionId}
                      onChange={(e) => updateReg('regionId', Number(e.target.value))}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#e0e7eb]"
                    >
                      {HEALTH_REGIONS.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} ({r.area})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">จังหวัด</label>
                      <input
                        type="text"
                        value={regForm.province}
                        onChange={(e) => updateReg('province', e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-[#e0e7eb]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">อำเภอ</label>
                      <input
                        type="text"
                        value={regForm.district}
                        onChange={(e) => updateReg('district', e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-[#e0e7eb]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">ตำบล</label>
                      <input
                        type="text"
                        value={regForm.subdistrict}
                        onChange={(e) => updateReg('subdistrict', e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-[#e0e7eb]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      หน่วยงาน / โรงพยาบาลสังกัด
                    </label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={regForm.organization}
                        onChange={(e) => updateReg('organization', e.target.value)}
                        className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[#e0e7eb]"
                      />
                    </div>
                  </div>
                  <div className="pt-2 flex justify-between">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="px-4 py-2 rounded-lg border border-[#e0e7eb] text-slate-600 text-sm font-semibold flex items-center gap-1.5"
                    >
                      <ArrowLeft className="w-4 h-4" /> ย้อนกลับ
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="px-4 py-2 rounded-lg bg-[#08752b] hover:bg-[#16a63a] text-white text-sm font-semibold flex items-center gap-1.5"
                    >
                      ถัดไป <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Username (ภาษาอังกฤษเท่านั้น 4 ตัวขึ้นไป)
                    </label>
                    <input
                      type="text"
                      value={regForm.username}
                      onChange={(e) => updateReg('username', e.target.value)}
                      placeholder="เช่น siriporn.mcatt"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#e0e7eb]"
                      required
                    />
                    {regForm.username && (
                      <div className="mt-1.5 flex items-center gap-1.5 text-xs">
                        {!isUsernameValid ? (
                          <span className="text-amber-600">ใช้ตัวอักษรภาษาอังกฤษ ตัวเลข หรือ . _ - อย่างน้อย 4 ตัว</span>
                        ) : isUsernameDuplicate ? (
                          <span className="text-[#c91c1c] flex items-center gap-1 font-medium">
                            <XCircle className="w-3.5 h-3.5" /> Username นี้ถูกใช้งานแล้ว
                          </span>
                        ) : (
                          <span className="text-[#12ad49] flex items-center gap-1 font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5" /> สามารถใช้ Username นี้ได้
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">รหัสผ่าน</label>
                      <input
                        type="password"
                        value={regForm.password}
                        onChange={(e) => updateReg('password', e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-[#e0e7eb]"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">ยืนยันรหัสผ่าน</label>
                      <input
                        type="password"
                        value={regForm.confirmPassword}
                        onChange={(e) => updateReg('confirmPassword', e.target.value)}
                        className="w-full px-3 py-2 text-sm rounded-lg border border-[#e0e7eb]"
                        required
                      />
                    </div>
                  </div>

                  <label className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-50 border border-[#e0e7eb] text-xs text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={regForm.pdpaAccepted}
                      onChange={(e) => updateReg('pdpaAccepted', e.target.checked)}
                      className="mt-0.5 rounded text-[#08752b]"
                    />
                    <span>
                      ข้าพเจ้ายินยอมให้กรมสุขภาพจิตเก็บรวบรวมและประมวลผลข้อมูลส่วนบุคคลตาม{' '}
                      <strong className="text-[#08752b]">พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล (PDPA)</strong>{' '}
                      เพื่อการปฏิบัติงานติดตามช่วยเหลือผู้ประสบภาวะวิกฤตสุขภาพจิตเท่านั้น
                    </span>
                  </label>

                  <div className="pt-2 flex justify-between">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="px-4 py-2 rounded-lg border border-[#e0e7eb] text-slate-600 text-sm font-semibold flex items-center gap-1.5"
                    >
                      <ArrowLeft className="w-4 h-4" /> ย้อนกลับ
                    </button>
                    <button
                      type="submit"
                      disabled={!regForm.pdpaAccepted || isUsernameDuplicate || !isUsernameValid}
                      className="px-5 py-2 rounded-lg bg-[#08752b] hover:bg-[#16a63a] disabled:bg-slate-300 text-white text-sm font-semibold flex items-center gap-1.5"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      ยืนยันการสมัคร
                    </button>
                  </div>
                </div>
              )}
            </form>
          )}
        </div>
      </div>

      {/* ThaID QR Modal */}
      {showThaIDModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6 border border-[#e0e7eb] shadow-xl relative text-center">
            <button
              type="button"
              onClick={() => setShowThaIDModal(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src="./thaid-logo.jpg"
              alt="ThaID Logo"
              className="w-14 h-14 rounded-xl object-cover mx-auto mb-3 shadow-sm border border-[#e0e7eb]"
            />
            <h3 className="text-lg font-bold text-slate-800">สแกน QR Code ด้วยแอป ThaID</h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              เปิดแอปพลิเคชัน ThaID บนมือถือเพื่อยืนยันตัวตนเจ้าหน้าที่กรมสุขภาพจิต
            </p>
            <div className="w-44 h-44 mx-auto bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center mb-4">
              <QrCode className="w-28 h-28 text-[#102631]" />
              <span className="text-[11px] text-slate-400 mt-1">Ref: THAID-DMH-2569</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowThaIDModal(false);
                loginWithThaID();
              }}
              className="w-full py-2.5 rounded-lg bg-[#08752b] hover:bg-[#16a63a] text-white text-sm font-semibold transition-colors"
            >
              จำลองสแกนสำเร็จ & เข้าสู่ Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

