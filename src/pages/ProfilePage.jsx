import React, { useState } from 'react';
import { Camera, Edit3, Save, X, ShieldCheck } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { maskCitizenId } from '../data/mockData';

export default function ProfilePage() {
  const { currentUser, updateUser, addToast } = useCms();
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState(currentUser);
  const [avatarUrl, setAvatarUrl] = useState(null);

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setAvatarUrl(reader.result);
      addToast('อัปโหลดรูปโปรไฟล์จำลองสำเร็จ', 'success');
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateUser(currentUser.id, form);
    setIsEditing(false);
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-xl border border-[#e0e7eb] overflow-hidden">
        {/* Top Banner */}
        <div className="h-28 bg-gradient-to-r from-[#102631] to-[#08752b] relative" />

        <div className="px-6 pb-6">
          <div className="flex flex-wrap items-end justify-between gap-4 -mt-12 mb-6">
            <div className="flex items-end gap-4">
              <div className="relative">
                <div className="w-24 h-24 rounded-2xl bg-[#08752b] border-4 border-white shadow-md flex items-center justify-center text-white text-3xl font-bold overflow-hidden">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    currentUser.fullName.charAt(0)
                  )}
                </div>
                <label
                  className="absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-full bg-[#ff730f] text-white flex items-center justify-center cursor-pointer shadow hover:bg-orange-600"
                  title="อัปโหลดรูปโปรไฟล์"
                >
                  <Camera className="w-4 h-4" />
                  <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                </label>
              </div>
              <div className="pb-1">
                <h3 className="text-lg font-bold text-slate-800">{currentUser.fullName}</h3>
                <p className="text-xs text-slate-500">{currentUser.position}</p>
              </div>
            </div>

            {!isEditing && (
              <button
                type="button"
                onClick={() => {
                  setForm(currentUser);
                  setIsEditing(true);
                }}
                className="px-4 py-2 rounded-lg bg-[#08752b] hover:bg-[#16a63a] text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Edit3 className="w-3.5 h-3.5" />
                แก้ไขข้อมูลส่วนตัว
              </button>
            )}
          </div>

          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-500 mb-1">ชื่อ-นามสกุล</label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={isEditing ? form.fullName : currentUser.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb] disabled:bg-slate-50 font-medium"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-500 mb-1">ตำแหน่ง</label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={isEditing ? form.position : currentUser.position}
                  onChange={(e) => setForm({ ...form, position: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb] disabled:bg-slate-50"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-500 mb-1">หน่วยงานสังกัด</label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={isEditing ? form.organization : currentUser.organization}
                  onChange={(e) => setForm({ ...form, organization: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb] disabled:bg-slate-50"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-500 mb-1">เลขบัตรประชาชน (PDPA)</label>
                <input
                  type="text"
                  disabled
                  value={maskCitizenId(currentUser.citizenId)}
                  className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb] bg-slate-50 font-mono tabular-nums"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-500 mb-1">อีเมล</label>
                <input
                  type="email"
                  disabled={!isEditing}
                  value={isEditing ? form.email : currentUser.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb] disabled:bg-slate-50"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-500 mb-1">เบอร์โทรศัพท์</label>
                <input
                  type="text"
                  disabled={!isEditing}
                  value={isEditing ? form.phone : currentUser.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb] disabled:bg-slate-50 tabular-nums"
                />
              </div>
            </div>

            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-[#08752b]">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>
                บัญชีนี้ได้รับการยืนยันตัวตนเจ้าหน้าที่กรมสุขภาพจิตแล้ว (เขตสุขภาพที่ {currentUser.regionId})
              </span>
            </div>

            {isEditing && (
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-lg border border-[#e0e7eb] text-slate-600 font-semibold flex items-center gap-1.5"
                >
                  <X className="w-3.5 h-3.5" />
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#08752b] hover:bg-[#16a63a] text-white font-semibold flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  บันทึกข้อมูล
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

