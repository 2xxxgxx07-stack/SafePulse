import React from 'react';
import {
  Download,
  Upload,
  RefreshCw,
  Trash2,
  Database,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useCms } from '../context/CmsContext';

export default function BackupSyncPage() {
  const {
    syncQueue,
    isOnline,
    syncAllQueued,
    importSyncQueueJson,
    clearSyncQueue,
    addToast,
  } = useCms();

  const handleDownloadJson = () => {
    const dataStr = JSON.stringify(syncQueue, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `safepulse-syncQueue-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('ดาวน์โหลดไฟล์สำรองข้อมูล syncQueue.json สำเร็จ', 'success');
  };

  const handleUploadJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        importSyncQueueJson(parsed);
      } catch {
        addToast('ไม่สามารถอ่านไฟล์ JSON ได้ กรุณาตรวจสอบรูปแบบไฟล์', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      {/* Status & Actions */}
      <div className="bg-white rounded-xl border border-[#e0e7eb] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center text-[#102631]">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">
              คิวข้อมูลรอส่ง (Local Storage / IndexedDB syncQueue)
            </h3>
            <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
              {isOnline ? (
                <>
                  <Wifi className="w-3.5 h-3.5 text-[#12ad49]" />
                  <span>เชื่อมต่อเซิร์ฟเวอร์พร้อมส่งข้อมูล</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-[#c91c1c]" />
                  <span>ออฟไลน์ — ข้อมูลจะถูกสำรองไว้ในเครื่องอัตโนมัติ</span>
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!isOnline || syncQueue.length === 0}
            onClick={syncAllQueued}
            className="px-3.5 py-2 rounded-lg bg-[#08752b] hover:bg-[#16a63a] disabled:bg-slate-300 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Sync ข้อมูลทันที ({syncQueue.length})
          </button>

          <button
            type="button"
            onClick={handleDownloadJson}
            className="px-3.5 py-2 rounded-lg bg-[#102631] hover:bg-[#193847] text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-[#ff730f]" />
            ดาวน์โหลด JSON
          </button>

          {syncQueue.length > 0 && (
            <button
              type="button"
              onClick={clearSyncQueue}
              className="px-3 py-2 rounded-lg border border-red-200 text-[#c91c1c] hover:bg-red-50 text-xs font-semibold flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              ล้างคิว
            </button>
          )}
        </div>
      </div>

      {/* Upload Box */}
      <label className="block bg-white rounded-xl border-2 border-dashed border-[#e0e7eb] hover:border-[#08752b] p-8 text-center cursor-pointer transition-colors">
        <Upload className="w-8 h-8 text-[#08752b] mx-auto mb-2" />
        <div className="text-sm font-bold text-slate-800">
          อัปโหลดไฟล์ Backup (.json) กลับเข้าสู่ระบบ
        </div>
        <div className="text-xs text-slate-500 mt-1">
          รองรับไฟล์ JSON ที่ส่งออกจากระบบ SafePulse เพื่อนำเข้าคิวรอ Sync
        </div>
        <input type="file" accept=".json,application/json" onChange={handleUploadJson} className="hidden" />
      </label>

      {/* Queue Table */}
      <div className="bg-white rounded-xl border border-[#e0e7eb] overflow-hidden">
        <div className="p-4 border-b border-[#e0e7eb] text-sm font-bold text-slate-800">
          รายการในคิว ({syncQueue.length} รายการ)
        </div>
        {syncQueue.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            ไม่มีข้อมูลค้างในคิว — ข้อมูลทั้งหมดซิงค์กับเซิร์ฟเวอร์เรียบร้อยแล้ว (ลองสลับเป็นโหมด Offline แล้วบันทึกเคสใหม่เพื่อทดสอบ)
          </div>
        ) : (
          <div className="divide-y divide-[#e0e7eb] text-xs">
            {syncQueue.map((item) => (
              <div key={item.queueId} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <div className="font-bold text-slate-800">{item.label}</div>
                  <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                    {item.action} • {item.queueId}
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-semibold">
                  รอการ Sync
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

