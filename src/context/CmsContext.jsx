import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  INITIAL_INCIDENTS,
  INITIAL_VICTIMS,
  INITIAL_USERS,
  DISASTER_TYPES,
  A12_IMPACTS,
  A13_UNABLE_REASONS,
  A20_INTERVENTIONS,
  calculateRiskFromSymptoms,
} from '../data/mockData';

const CmsContext = createContext(null);

const STORAGE_QUEUE_KEY = 'cms_dmh_sync_queue_v1';

export function CmsProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activePage, setActivePage] = useState('dashboard');
  const [currentUser, setCurrentUser] = useState(INITIAL_USERS[0]);

  const [incidents, setIncidents] = useState(INITIAL_INCIDENTS);
  const [victims, setVictims] = useState(INITIAL_VICTIMS);
  const [users, setUsers] = useState(INITIAL_USERS);
  const [selectedIncidentId, setSelectedIncidentId] = useState(INITIAL_INCIDENTS[0].id);

  // Pending user registration requests for Admin approval
  const [pendingUserRequests, setPendingUserRequests] = useState([
    {
      id: 'REQ-2569-01',
      username: 'arunee.korat',
      fullName: 'พว.อรุณี วัฒนา',
      prefix: 'พว.',
      citizenId: '1309900654321',
      position: 'พยาบาลวิชาชีพชำนาญการ (ทีม MCATT)',
      regionId: 9,
      province: 'นครราชสีมา',
      district: 'เมืองนครราชสีมา',
      subdistrict: 'ในเมือง',
      organization: 'โรงพยาบาลจิตเวชนครราชสีมาราชนครินทร์',
      email: 'arunee.w@dmh.mail.go.th',
      phone: '044-233-999',
      requestedAt: '2026-12-12',
    },
    {
      id: 'REQ-2569-02',
      username: 'thanathip.ubon',
      fullName: 'นายธนาธิป พูลเจริญ',
      prefix: 'นาย',
      citizenId: '1349900812345',
      position: 'นักจิตวิทยาคลินิกปฏิบัติการ',
      regionId: 10,
      province: 'อุบลราชธานี',
      district: 'เมืองอุบลราชธานี',
      subdistrict: 'ในเมือง',
      organization: 'โรงพยาบาลพระศรีมหาโพธิ์',
      email: 'thanathip.p@dmh.mail.go.th',
      phone: '045-312-550',
      requestedAt: '2026-12-13',
    },
  ]);

  // Incident audit/activity logs
  const [incidentLogs, setIncidentLogs] = useState({
    'INC-2569-001': [
      { id: 'L-1', at: '28 พ.ย. 2569 08:30', actor: 'นพ.ณัฐพงษ์ วรวัฒน์', action: 'สร้างเหตุการณ์', detail: 'เปิดบันทึกเหตุอุทกภัยฉับพลันและดินโคลนถล่ม อ.หาดใหญ่' },
      { id: 'L-2', at: '28 พ.ย. 2569 14:15', actor: 'ทีม MCATT สงขลา', action: 'เพิ่มผู้ประสบภัย', detail: 'บันทึกข้อมูล นางสาวสุภาพร รัตนไพศาล และประเมินระยะ 0–2 สัปดาห์ (เสี่ยงสูง)' },
      { id: 'L-3', at: '05 ธ.ค. 2569 10:20', actor: 'พว.ศิริลักษณ์ มณีโชติ', action: 'อัปเดตเอกสารแนบ', detail: 'แนบรายงานเบื้องต้น และแบบฟอร์ม MCATT1 / MCATT2 เรียบร้อย' },
    ],
  });

  const appendIncidentLog = useCallback((incidentId, action, detail) => {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const entry = {
      id: `L-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      at: `13 ธ.ค. 2569 ${timeStr}`,
      actor: currentUser?.fullName || 'ผู้ใช้งานระบบ',
      action,
      detail,
    };
    setIncidentLogs((prev) => ({
      ...prev,
      [incidentId]: [entry, ...(prev[incidentId] || [])],
    }));
  }, [currentUser]);

  // Master data state
  const [masterData, setMasterData] = useState({
    disasterTypes: DISASTER_TYPES,
    impacts: A12_IMPACTS,
    unableReasons: A13_UNABLE_REASONS,
    interventions: A20_INTERVENTIONS,
  });

  // Network & Offline Sync Queue state
  const [isOnline, setIsOnline] = useState(true);
  const [autoSync, setAutoSync] = useState(true);
  const [syncQueue, setSyncQueue] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_QUEUE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Simulation time offset (+15 days demo button)
  const [simulatedDaysOffset, setSimulatedDaysOffset] = useState(0);

  // Toast notifications
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_QUEUE_KEY, JSON.stringify(syncQueue));
    } catch {
      // ignore storage quota errors
    }
  }, [syncQueue]);

  // Apply a queued operation to live state
  const applyOperation = useCallback((item) => {
    if (item.action === 'ADD_INCIDENT') {
      setIncidents((prev) => {
        if (prev.some((i) => i.id === item.payload.id)) return prev;
        return [item.payload, ...prev];
      });
    } else if (item.action === 'ADD_VICTIM') {
      setVictims((prev) => {
        if (prev.some((v) => v.id === item.payload.id)) return prev;
        return [item.payload, ...prev];
      });
    } else if (item.action === 'SAVE_ASSESSMENT') {
      const { victimId, phaseKey, assessmentData } = item.payload;
      const computedRisk = calculateRiskFromSymptoms(
        assessmentData.symptoms,
        assessmentData.unableReason
      );
      setVictims((prev) =>
        prev.map((v) => {
          if (v.id !== victimId) return v;
          return {
            ...v,
            [phaseKey]: computedRisk,
            currentRisk: computedRisk === 'unassessed' ? v.currentRisk : computedRisk,
            impacts: assessmentData.impacts,
            symptoms: assessmentData.symptoms,
            interventions: assessmentData.interventions,
            unableReason: assessmentData.unableReason,
            notes: assessmentData.notes,
            daysOverdue: 0,
            lastContactHoursAgo: 0,
          };
        })
      );
    }
  }, []);

  const syncAllQueued = useCallback(() => {
    setSyncQueue((prev) => {
      if (prev.length === 0) return prev;
      prev.forEach((item) => applyOperation(item));
      addToast(`Auto-Sync ข้อมูลสำเร็จ (${prev.length} รายการ)`, 'success');
      return [];
    });
  }, [applyOperation, addToast]);

  // Auto-sync when coming back online
  useEffect(() => {
    if (isOnline && autoSync && syncQueue.length > 0) {
      const timer = setTimeout(() => {
        syncAllQueued();
      }, 650);
      return () => clearTimeout(timer);
    }
  }, [isOnline, autoSync, syncQueue.length, syncAllQueued]);

  const toggleOnline = () => {
    setIsOnline((prev) => {
      const next = !prev;
      addToast(
        next ? 'เชื่อมต่อเครือข่ายแล้ว (Online)' : 'เข้าสู่โหมดออฟไลน์ (Offline) — ข้อมูลใหม่จะถูกเก็บลงคิวรอส่ง',
        next ? 'success' : 'warning'
      );
      return next;
    });
  };

  const toggleAutoSync = () => {
    setAutoSync((prev) => !prev);
  };

  const enqueueOrApply = (action, label, payload) => {
    const entry = {
      queueId: `Q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      action,
      label,
      payload,
    };
    if (isOnline && autoSync) {
      applyOperation(entry);
      addToast(`บันทึกสำเร็จ: ${label}`, 'success');
    } else {
      setSyncQueue((prev) => [entry, ...prev]);
      addToast(`เก็บข้อมูลเข้าคิว Offline Sync แล้ว: ${label}`, 'warning');
    }
  };

  const addIncident = (incidentData) => {
    const newId = `INC-2569-${String(incidents.length + 1).padStart(3, '0')}`;
    const payload = {
      id: newId,
      status: 'active',
      occurredThai: '11 ธ.ค. 2569',
      ...incidentData,
    };
    enqueueOrApply('ADD_INCIDENT', payload.title, payload);
    setSelectedIncidentId(newId);
    return newId;
  };

  const addVictim = (victimData) => {
    const newId = `VIC-${1001 + victims.length + syncQueue.length}`;
    const risk = calculateRiskFromSymptoms(victimData.symptoms || [], victimData.unableReason || '');
    const payload = {
      id: newId,
      lastContactHoursAgo: 0,
      phase1: risk,
      phase2: 'pending',
      phase3: 'pending',
      currentRisk: risk,
      dueDate: '2026-12-25',
      daysOverdue: 0,
      daysUntilDue: 14,
      impacts: victimData.impacts || [],
      symptoms: victimData.symptoms || [],
      interventions: victimData.interventions || [],
      unableReason: victimData.unableReason || '',
      notes: victimData.notes || '',
      ...victimData,
    };
    enqueueOrApply('ADD_VICTIM', `ผู้ประสบภัย ${payload.fullName}`, payload);
    return newId;
  };

  const saveAssessment = (victimId, phaseKey, assessmentData) => {
    const victim = victims.find((v) => v.id === victimId);
    enqueueOrApply('SAVE_ASSESSMENT', `ประเมิน MCATT: ${victim?.fullName || victimId}`, {
      victimId,
      phaseKey,
      assessmentData,
    });
  };

  const updateVictim = (victimId, patch) => {
    const target = victims.find((v) => v.id === victimId);
    setVictims((prev) =>
      prev.map((v) => (v.id === victimId ? { ...v, ...patch } : v))
    );
    if (target?.incidentId) {
      appendIncidentLog(target.incidentId, 'แก้ไขข้อมูลผู้ประสบภัย', `แก้ไขข้อมูล ${patch.fullName || target.fullName}`);
    }
    addToast(`แก้ไขข้อมูลผู้ประสบภัย "${patch.fullName || victimId}" สำเร็จ`, 'success');
  };

  const deleteVictim = (victimId) => {
    const target = victims.find((v) => v.id === victimId);
    setVictims((prev) => prev.filter((v) => v.id !== victimId));
    if (target?.incidentId) {
      appendIncidentLog(target.incidentId, 'ลบรายชื่อผู้ประสบภัย', `ลบรายชื่อ ${target.fullName} (${target.id})`);
    }
    addToast(`ลบรายชื่อ "${target?.fullName || victimId}" เรียบร้อยแล้ว`, 'info');
  };

  const updateIncident = (incidentId, patch) => {
    setIncidents((prev) =>
      prev.map((inc) => (inc.id === incidentId ? { ...inc, ...patch } : inc))
    );
    appendIncidentLog(incidentId, 'แก้ไขเหตุการณ์', `ปรับปรุงข้อมูล "${patch.title || incidentId}"`);
    addToast(`บันทึกการแก้ไขเหตุการณ์ ${incidentId} สำเร็จ`, 'success');
  };

  const deleteIncident = (incidentId) => {
    const target = incidents.find((i) => i.id === incidentId);
    setIncidents((prev) => {
      const remaining = prev.filter((i) => i.id !== incidentId);
      if (selectedIncidentId === incidentId) {
        setSelectedIncidentId(remaining[0]?.id || null);
      }
      return remaining;
    });
    setVictims((prev) => prev.filter((v) => v.incidentId !== incidentId));
    addToast(`ลบเหตุการณ์ "${target?.title || incidentId}" เรียบร้อยแล้ว`, 'info');
  };

  const remindVictim = (victimId) => {
    const victim = victims.find((v) => v.id === victimId);
    setVictims((prev) =>
      prev.map((v) => (v.id === victimId ? { ...v, lastContactHoursAgo: 0 } : v))
    );
    addToast(`ส่งแจ้งเตือนติดตามซ้ำถึง ${victim?.fullName || victimId} via Line OA สำเร็จ`, 'info');
  };

  const simulateHighRiskCase = () => {
    const targetIncident = incidents[0];
    const sampleNames = [
      'นายวีระชัย พิทักษ์กุล',
      'นางสาวพิมพ์ชนก แสงทอง',
      'นายอนุชา ศรีวิชัย',
      'นางเตือนใจ บุญมี',
    ];
    const name = sampleNames[victims.length % sampleNames.length];
    addVictim({
      incidentId: targetIncident.id,
      citizenId: `1909900${Math.floor(100000 + Math.random() * 899999)}`,
      fullName: name,
      age: 39,
      gender: victims.length % 2 === 0 ? 'ชาย' : 'หญิง',
      group: 'adult',
      phone: '089-991-4421',
      impacts: ['สูญเสียบุคคลในครอบครัว / ผู้ใกล้ชิด', 'อยู่ในเหตุการณ์รุนแรง / คุกคามชีวิต'],
      symptoms: [
        'นอนไม่หลับ / ฝันร้ายซ้ำๆ',
        'วิตกกังวลรุนแรง / ตื่นตระหนกง่าย',
        'มีความคิดทำร้ายตนเอง / ฆ่าตัวตาย',
      ],
      interventions: ['ปฐมพยาบาลทางใจ (PFA)', 'ส่งต่อพบจิตแพทย์ / ทีมสหวิชาชีพ'],
      notes: 'เคสจำลองความเสี่ยงสูงจาก Demo Control Panel — ต้องการการติดตามเร่งด่วน',
    });
  };

  const simulateTimeSkip15Days = () => {
    setSimulatedDaysOffset((prev) => prev + 15);
    setVictims((prev) =>
      prev.map((v) => {
        const nextUntil = v.daysUntilDue - 15;
        const nextOverdue = nextUntil < 0 ? Math.abs(nextUntil) : 0;
        const nextContact = v.lastContactHoursAgo + 36;
        let nextPhase2 = v.phase2;
        if (v.phase2 === 'due_soon' || v.phase2 === 'pending') {
          nextPhase2 = nextOverdue > 0 ? 'overdue' : 'due_soon';
        }
        return {
          ...v,
          daysUntilDue: nextUntil,
          daysOverdue: nextOverdue,
          lastContactHoursAgo: nextContact,
          phase2: nextPhase2,
        };
      })
    );
    addToast('จำลองข้ามเวลา +15 วันสำเร็จ — อัปเดตสถานะเคสเกินกำหนดและขาดการติดต่อแล้ว', 'warning');
  };

  const login = (username) => {
    const found = users.find((u) => u.username === username);
    if (found) setCurrentUser(found);
    setIsAuthenticated(true);
    setActivePage('dashboard');
    addToast(`ยินดีต้อนรับ ${(found || currentUser).fullName}`, 'success');
  };

  const loginWithThaID = () => {
    setCurrentUser(INITIAL_USERS[0]);
    setIsAuthenticated(true);
    setActivePage('dashboard');
    addToast('ยืนยันตัวตนผ่าน ThaID สำเร็จ', 'success');
  };

  const logout = () => {
    setIsAuthenticated(false);
  };

  const registerUser = (formData) => {
    const newUser = {
      id: `USR-${String(users.length + 1).padStart(3, '0')}`,
      username: formData.username,
      fullName: `${formData.prefix}${formData.firstName} ${formData.lastName}`,
      prefix: formData.prefix,
      citizenId: formData.citizenId,
      position: 'เจ้าหน้าที่ทีม MCATT (ลงทะเบียนใหม่)',
      regionId: Number(formData.regionId),
      province: formData.province,
      district: formData.district,
      subdistrict: formData.subdistrict,
      organization: formData.organization,
      email: `${formData.username}@dmh.mail.go.th`,
      phone: '080-000-0000',
      createdAt: new Date().toISOString().slice(0, 10),
      active: true,
      verified: true,
      roles: { U: true, A: false, S: false, Line: false },
    };
    setUsers((prev) => [newUser, ...prev]);
    setCurrentUser(newUser);
    setIsAuthenticated(true);
    setActivePage('dashboard');
    addToast('สมัครสมาชิกและเข้าสู่ระบบสำเร็จ', 'success');
  };

  const updateUser = (userId, patch) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, ...patch } : u)));
    if (currentUser.id === userId) {
      setCurrentUser((prev) => ({ ...prev, ...patch }));
    }
    addToast('อัปเดตข้อมูลผู้ใช้งานสำเร็จ', 'success');
  };

  const deleteUser = (userId) => {
    if (currentUser.id === userId) {
      addToast('ไม่สามารถลบบัญชีที่กำลังเข้าสู่ระบบอยู่ได้', 'warning');
      return;
    }
    const target = users.find((u) => u.id === userId);
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    addToast(`ลบผู้ใช้งาน "${target?.fullName || userId}" เรียบร้อยแล้ว`, 'info');
  };

  const approveUserRequest = (reqId) => {
    const req = pendingUserRequests.find((r) => r.id === reqId);
    if (!req) return;
    const newUser = {
      ...req,
      id: `USR-${String(users.length + 1).padStart(3, '0')}`,
      createdAt: req.requestedAt || new Date().toISOString().slice(0, 10),
      active: true,
      verified: true,
      roles: { U: true, A: false, S: false, Line: false },
    };
    setUsers((prev) => [newUser, ...prev]);
    setPendingUserRequests((prev) => prev.filter((r) => r.id !== reqId));
    addToast(`อนุมัติคำขอสมัครสมาชิก "${req.fullName}" และเปิดใช้งานเรียบร้อยแล้ว`, 'success');
  };

  const rejectUserRequest = (reqId) => {
    const req = pendingUserRequests.find((r) => r.id === reqId);
    setPendingUserRequests((prev) => prev.filter((r) => r.id !== reqId));
    addToast(`ปฏิเสธคำขอสมัครสมาชิก "${req?.fullName || reqId}" แล้ว`, 'info');
  };

  const importSyncQueueJson = (jsonItems) => {
    if (!Array.isArray(jsonItems)) {
      addToast('รูปแบบไฟล์ JSON ไม่ถูกต้อง', 'error');
      return;
    }
    setSyncQueue((prev) => [...jsonItems, ...prev]);
    addToast(`นำเข้าข้อมูลคิวรอ Sync จำนวน ${jsonItems.length} รายการสำเร็จ`, 'success');
  };

  const clearSyncQueue = () => {
    setSyncQueue([]);
    addToast('ล้างคิวข้อมูลสำรองเรียบร้อยแล้ว', 'info');
  };

  // Compute alert counts for header badge
  const overdueCount = victims.filter(
    (v) => v.daysOverdue > 0 || v.phase1 === 'overdue' || v.phase2 === 'overdue' || v.phase3 === 'overdue'
  ).length;
  const dueSoonCount = victims.filter(
    (v) =>
      (v.daysUntilDue >= 0 && v.daysUntilDue <= 3) ||
      v.phase1 === 'due_soon' ||
      v.phase2 === 'due_soon' ||
      v.phase3 === 'due_soon'
  ).length;
  const lostContactCount = victims.filter((v) => v.lastContactHoursAgo >= 5).length;

  return (
    <CmsContext.Provider
      value={{
        isAuthenticated,
        activePage,
        setActivePage,
        currentUser,
        incidents,
        victims,
        users,
        selectedIncidentId,
        setSelectedIncidentId,
        masterData,
        setMasterData,
        isOnline,
        autoSync,
        syncQueue,
        simulatedDaysOffset,
        overdueCount,
        dueSoonCount,
        lostContactCount,
        toasts,
        addToast,
        toggleOnline,
        toggleAutoSync,
        syncAllQueued,
        addIncident,
        updateIncident,
        deleteIncident,
        incidentLogs,
        addVictim,
        updateVictim,
        deleteVictim,
        saveAssessment,
        remindVictim,
        simulateHighRiskCase,
        simulateTimeSkip15Days,
        login,
        loginWithThaID,
        logout,
        registerUser,
        updateUser,
        deleteUser,
        pendingUserRequests,
        approveUserRequest,
        rejectUserRequest,
        importSyncQueueJson,
        clearSyncQueue,
      }}
    >
      {children}
    </CmsContext.Provider>
  );
}

export function useCms() {
  const ctx = useContext(CmsContext);
  if (!ctx) throw new Error('useCms must be used within CmsProvider');
  return ctx;
}

