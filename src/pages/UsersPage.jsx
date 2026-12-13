import React, { useState } from 'react';
import {
  Search,
  Check,
  X as XIcon,
  Eye,
  Edit3,
  KeyRound,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
  Bell,
  Users as UsersIcon,
} from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { HEALTH_REGIONS, maskCitizenId } from '../data/mockData';
import MultiSelectDropdown from '../components/MultiSelectDropdown';
import ThaiDatePicker, { formatThaiDate } from '../components/ThaiDatePicker';

export default function UsersPage() {
  const {
    users,
    currentUser,
    updateUser,
    deleteUser,
    pendingUserRequests,
    approveUserRequest,
    rejectUserRequest,
    addToast,
  } = useCms();
  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'requests'
  const [query, setQuery] = useState('');
  const [regionFilters, setRegionFilters] = useState([]);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [modalUser, setModalUser] = useState(null);
  const [modalMode, setModalMode] = useState('view'); // 'view' | 'edit'
  const [editDraft, setEditDraft] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const regionOptions = HEALTH_REGIONS.map((r) => ({ value: r.id, label: r.name }));

  const filteredUsers = users.filter((u) => {
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      u.fullName.toLowerCase().includes(q) ||
      u.id.toLowerCase().includes(q) ||
      u.username.toLowerCase().includes(q) ||
      String(u.regionId).includes(q) ||
      u.province.toLowerCase().includes(q);
    const matchRegion =
      regionFilters.length === 0 ||
      regionFilters.length === HEALTH_REGIONS.length ||
      regionFilters.includes(u.regionId);
    const matchFrom = !dateFrom || !u.createdAt || u.createdAt >= dateFrom;
    const matchTo = !dateTo || !u.createdAt || u.createdAt <= dateTo;
    return matchQuery && matchRegion && matchFrom && matchTo;
  });

  const openModal = (user, mode) => {
    setModalUser(user);
    setModalMode(mode);
    setEditDraft(JSON.parse(JSON.stringify(user)));
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!editDraft) return;
    updateUser(editDraft.id, editDraft);
    setModalUser(null);
  };

  return (
    <div className="space-y-5">
      {/* Top Tabs: Users List vs Registration Request Notifications */}
      <div className="bg-white rounded-xl border border-[#e0e7eb] p-2 inline-flex flex-wrap gap-1.5 shadow-sm">
        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors ${
            activeTab === 'users'
              ? 'bg-[#08752b] text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <UsersIcon className="w-4 h-4" aria-hidden="true" />
          รายชื่อผู้ใช้งานทั้งหมด
          <span
            className={`px-1.5 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
              activeTab === 'users' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
            }`}
          >
            {users.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('requests')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors ${
            activeTab === 'requests'
              ? 'bg-[#c2410c] text-white shadow-sm'
              : 'text-slate-700 hover:bg-orange-50'
          }`}
        >
          <Bell className="w-4 h-4" aria-hidden="true" />
          การแจ้งเตือนคำขอสมัครสมาชิก
          {pendingUserRequests.length > 0 && (
            <span
              className={`px-1.5 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                activeTab === 'requests'
                  ? 'bg-white text-[#c2410c]'
                  : 'bg-[#b91c1c] text-white'
              }`}
            >
              {pendingUserRequests.length}
            </span>
          )}
        </button>
      </div>

      {activeTab === 'requests' ? (
        <div className="bg-white rounded-xl border border-[#e0e7eb] overflow-hidden shadow-sm">
          <div className="p-4 border-b border-[#e0e7eb] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                คำขอสมัครสมาชิกใหม่ที่รอการยืนยัน ({pendingUserRequests.length} รายการ)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                ตรวจสอบข้อมูลสังกัดและเขตสุขภาพก่อนอนุมัติเปิดใช้งานบัญชีเข้าสู่ระบบ SafePulse
              </p>
            </div>
          </div>

          {pendingUserRequests.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400">
              ไม่มีคำขอสมัครสมาชิกที่รอการยืนยันในขณะนี้
            </div>
          ) : (
            <div className="divide-y divide-[#e0e7eb]">
              {pendingUserRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/70"
                >
                  <div className="space-y-1.5 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-mono font-semibold text-[#9a3412] bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-full">
                        {req.id}
                      </span>
                      <span className="text-sm font-bold text-slate-900">{req.fullName}</span>
                      <span className="font-mono text-slate-500">@{req.username}</span>
                    </div>
                    <div className="text-slate-600">
                      {req.position} • <strong className="text-slate-800">{req.organization}</strong>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500 tabular-nums">
                      <span>เขตสุขภาพที่ {req.regionId} (จ.{req.province})</span>
                      <span>บัตร ปชช.: {maskCitizenId(req.citizenId)}</span>
                      <span>วันที่ยื่นคำขอ: {formatThaiDate(req.requestedAt)}</span>
                      <span>โทร: {req.phone}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => approveUserRequest(req.id)}
                      className="px-3.5 py-2 rounded-lg bg-[#08752b] hover:bg-[#065f23] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm"
                    >
                      <UserCheck className="w-4 h-4" aria-hidden="true" />
                      อนุมัติเปิดใช้งาน
                    </button>
                    <button
                      type="button"
                      onClick={() => rejectUserRequest(req.id)}
                      className="px-3.5 py-2 rounded-lg border border-red-200 hover:bg-red-50 text-[#b91c1c] text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <UserX className="w-4 h-4" aria-hidden="true" />
                      ปฏิเสธคำขอ
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
      {/* Filter Bar */}
      <div className="bg-white rounded-xl border border-[#e0e7eb] p-4 space-y-3">
        <div className="flex flex-wrap items-end gap-2.5">
          <div className="relative flex-1 min-w-[210px] max-w-xs">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              ค้นหาผู้ใช้งาน
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ชื่อ / รหัสผู้ใช้ / จังหวัด..."
                className="w-full min-h-[36px] pl-9 pr-3 py-1.5 text-xs rounded-lg border border-[#e0e7eb]"
              />
            </div>
          </div>

          <MultiSelectDropdown
            label="เขตสุขภาพ (เลือกได้มากกว่า 1)"
            options={regionOptions}
            value={regionFilters}
            onChange={setRegionFilters}
            allLabel="ทุกเขตสุขภาพ"
            unitLabel="เขต"
            className="w-48"
          />

          <ThaiDatePicker
            label="ตั้งแต่วันที่ (พ.ศ.)"
            value={dateFrom}
            onChange={setDateFrom}
            max={dateTo || undefined}
            className="w-40"
          />

          <ThaiDatePicker
            label="ถึงวันที่ (พ.ศ.)"
            value={dateTo}
            onChange={setDateTo}
            min={dateFrom || undefined}
            className="w-40"
          />

          {(dateFrom || dateTo || regionFilters.length > 0) && (
            <button
              type="button"
              onClick={() => {
                setDateFrom('');
                setDateTo('');
                setRegionFilters([]);
              }}
              className="min-h-[36px] px-3 py-1.5 rounded-lg border border-[#e0e7eb] hover:bg-slate-50 text-xs font-medium text-slate-600 flex items-center gap-1"
            >
              <XIcon className="w-3.5 h-3.5" />
              ล้างตัวกรอง
            </button>
          )}
        </div>

        <div className="text-xs text-slate-500 pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div>
            สิทธิ์ย่อ: <strong className="text-slate-700">U</strong> = ผู้ใช้งาน,{' '}
            <strong className="text-slate-700">A</strong> = ผู้ดูแลระบบ,{' '}
            <strong className="text-slate-700">S</strong> = ผู้ดูแลสูงสุด,{' '}
            <strong className="text-slate-700">Line</strong> = แจ้งเตือน Line OA
          </div>
          <span className="tabular-nums font-medium text-slate-600">
            แสดง {filteredUsers.length} จาก {users.length} ราย
          </span>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl border border-[#e0e7eb] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 border-b border-[#e0e7eb]">
              <tr>
                <th className="py-3 px-4 font-semibold">รหัส</th>
                <th className="py-3 px-4 font-semibold">ชื่อ-นามสกุล / หน่วยงาน</th>
                <th className="py-3 px-4 font-semibold">เขตพื้นที่</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">วันที่ลงทะเบียน</th>
                <th className="py-3 px-2 font-semibold text-center">U</th>
                <th className="py-3 px-2 font-semibold text-center">A</th>
                <th className="py-3 px-2 font-semibold text-center">S</th>
                <th className="py-3 px-2 font-semibold text-center">Line</th>
                <th className="py-3 px-4 font-semibold text-center">สถานะ</th>
                <th className="py-3 px-4 font-semibold text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e0e7eb]">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-mono text-slate-500 tabular-nums">{u.id}</td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-800">{u.fullName}</div>
                    <div className="text-[11px] text-slate-500">{u.organization}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-medium text-slate-700">เขตสุขภาพที่ {u.regionId}</div>
                    <div className="text-[11px] text-slate-500">จ.{u.province}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-600 tabular-nums whitespace-nowrap">
                    {u.createdAt ? formatThaiDate(u.createdAt) : '-'}
                  </td>
                  {['U', 'A', 'S', 'Line'].map((roleKey) => (
                    <td key={roleKey} className="py-3 px-2 text-center">
                      {u.roles[roleKey] ? (
                        <Check className="w-4 h-4 text-[#12ad49] mx-auto" />
                      ) : (
                        <XIcon className="w-4 h-4 text-slate-300 mx-auto" />
                      )}
                    </td>
                  ))}
                  <td className="py-3 px-4 text-center">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={u.active}
                        aria-label={`${u.active ? 'ปิด' : 'เปิด'}การใช้งานบัญชี ${u.fullName}`}
                        onClick={() => updateUser(u.id, { active: !u.active })}
                        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none ${
                          u.active ? 'bg-[#08752b]' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${
                            u.active ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </button>
                      <span
                        className={`text-[11px] font-semibold w-10 text-left ${
                          u.active ? 'text-[#08752b]' : 'text-slate-500'
                        }`}
                      >
                        {u.active ? 'ใช้งาน' : 'ระงับ'}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openModal(u, 'view')}
                        className="px-2.5 py-1.5 rounded-md border border-[#e0e7eb] hover:bg-slate-50 text-slate-700 font-semibold inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        ดูรายละเอียด
                      </button>
                      <button
                        type="button"
                        onClick={() => openModal(u, 'edit')}
                        className="px-2.5 py-1.5 rounded-md bg-[#08752b] hover:bg-[#065f23] text-white font-semibold inline-flex items-center gap-1"
                      >
                        <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                        แก้ไขข้อมูล
                      </button>
                      <button
                        type="button"
                        disabled={currentUser?.id === u.id}
                        onClick={() => setDeleteTarget(u)}
                        title={
                          currentUser?.id === u.id
                            ? 'ไม่สามารถลบบัญชีที่กำลังใช้งานอยู่ได้'
                            : 'ลบผู้ใช้งาน'
                        }
                        aria-label={`ลบผู้ใช้งาน ${u.fullName}`}
                        className="p-1.5 rounded-md border border-red-200 hover:bg-red-50 text-[#b91c1c] disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
        </>
      )}

      {/* Delete User Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="ยืนยันการลบผู้ใช้งาน"
        >
          <div className="bg-white rounded-xl max-w-sm w-full p-6 border border-[#e0e7eb] shadow-xl">
            <h3 className="text-base font-bold text-slate-900">ยืนยันการลบผู้ใช้งาน</h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              ต้องการลบผู้ใช้งาน <strong>{deleteTarget.fullName}</strong> ({deleteTarget.id}) ออกจากระบบใช่หรือไม่?
            </p>
            <div className="mt-5 flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-[#e0e7eb] text-slate-600 font-semibold"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteUser(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 rounded-lg bg-[#b91c1c] hover:bg-red-800 text-white font-semibold"
              >
                ยืนยันลบผู้ใช้
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View / Edit Modal */}
      {modalUser && editDraft && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 border border-[#e0e7eb] shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#e0e7eb]">
              <h3 className="text-base font-bold text-slate-800">
                {modalMode === 'view' ? 'รายละเอียดผู้ใช้งาน' : 'แก้ไขข้อมูลและสิทธิ์ผู้ใช้งาน'}
              </h3>
              <button type="button" onClick={() => setModalUser(null)}>
                <XIcon className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-4 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-lg border border-[#e0e7eb]">
                <div>
                  <div className="text-slate-400">ชื่อ-นามสกุล</div>
                  <div className="font-bold text-slate-800">{editDraft.fullName}</div>
                </div>
                <div>
                  <div className="text-slate-400">Username</div>
                  <div className="font-mono font-semibold text-slate-700">{editDraft.username}</div>
                </div>
                <div className="col-span-2">
                  <div className="text-slate-400">หน่วยงานสังกัด</div>
                  <div className="font-medium text-slate-700">{editDraft.organization}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">เขตพื้นที่รับผิดชอบ</label>
                  <select
                    disabled={modalMode === 'view'}
                    value={editDraft.regionId}
                    onChange={(e) =>
                      setEditDraft({ ...editDraft, regionId: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb] disabled:bg-slate-50"
                  >
                    {HEALTH_REGIONS.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">จังหวัด</label>
                  <input
                    type="text"
                    disabled={modalMode === 'view'}
                    value={editDraft.province}
                    onChange={(e) => setEditDraft({ ...editDraft, province: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#e0e7eb] disabled:bg-slate-50"
                  />
                </div>
              </div>

              {/* Toggles */}
              <div className="grid grid-cols-2 gap-3">
                <label className="flex items-center justify-between p-3 rounded-lg border border-[#e0e7eb] cursor-pointer">
                  <span className="font-semibold text-slate-700">เปิดใช้งานบัญชี</span>
                  <input
                    type="checkbox"
                    disabled={modalMode === 'view'}
                    checked={editDraft.active}
                    onChange={(e) => setEditDraft({ ...editDraft, active: e.target.checked })}
                    className="rounded text-[#08752b]"
                  />
                </label>

                <label className="flex items-center justify-between p-3 rounded-lg border border-[#e0e7eb] cursor-pointer">
                  <span className="font-semibold text-slate-700 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#08752b]" />
                    ยืนยันสิทธิ์แล้ว
                  </span>
                  <input
                    type="checkbox"
                    disabled={modalMode === 'view'}
                    checked={editDraft.verified}
                    onChange={(e) => setEditDraft({ ...editDraft, verified: e.target.checked })}
                    className="rounded text-[#08752b]"
                  />
                </label>
              </div>

              {/* Role Checkboxes */}
              <div>
                <div className="font-semibold text-slate-700 mb-2">สิทธิ์การใช้งานระบบ</div>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { k: 'U', label: 'U (User)' },
                    { k: 'A', label: 'A (Admin)' },
                    { k: 'S', label: 'S (Super)' },
                    { k: 'Line', label: 'Line OA' },
                  ].map((r) => (
                    <label
                      key={r.k}
                      className="flex items-center gap-1.5 p-2 rounded-lg border border-[#e0e7eb] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        disabled={modalMode === 'view'}
                        checked={editDraft.roles[r.k]}
                        onChange={(e) =>
                          setEditDraft({
                            ...editDraft,
                            roles: { ...editDraft.roles, [r.k]: e.target.checked },
                          })
                        }
                        className="rounded text-[#08752b]"
                      />
                      <span>{r.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#e0e7eb] flex items-center justify-between">
                {modalMode === 'edit' ? (
                  <button
                    type="button"
                    onClick={() =>
                      addToast(`ส่งลิงก์รีเซ็ตรหัสผ่านไปยัง ${editDraft.email} เรียบร้อยแล้ว`, 'info')
                    }
                    className="px-3 py-2 rounded-lg border border-[#ff730f] text-[#ff730f] hover:bg-orange-50 font-semibold flex items-center gap-1.5"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    รีเซ็ตรหัสผ่าน
                  </button>
                ) : (
                  <div />
                )}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setModalUser(null)}
                    className="px-4 py-2 rounded-lg border border-[#e0e7eb] text-slate-600 font-semibold"
                  >
                    ปิด
                  </button>
                  {modalMode === 'edit' && (
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-[#08752b] hover:bg-[#16a63a] text-white font-semibold"
                    >
                      บันทึกการเปลี่ยนแปลง
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

