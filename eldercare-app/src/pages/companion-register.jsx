import { useState } from "react";

const steps = [
  { id: 1, label: "ข้อมูลส่วนตัว", icon: "👤" },
  { id: 2, label: "เอกสาร & ยานพาหนะ", icon: "📄" },
  { id: 3, label: "ประวัติอาชญากรรม", icon: "🔍" },
  { id: 4, label: "ความสามารถ", icon: "💪" },
  { id: 5, label: "ยืนยัน", icon: "✅" },
];

const initialForm = {
  // Personal
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  idCard: "",
  birthDate: "",
  gender: "",
  address: "",
  province: "",
  profilePhoto: null,
  idCardPhoto: null,

  // Vehicle & Docs
  vehicleType: "",
  vehiclePlate: "",
  vehicleBrand: "",
  vehicleYear: "",
  driverLicense: "",
  licenseExpiry: "",
  vehiclePhoto: null,
  criminalCheck: null,

  // Criminal Background
  hasCriminalRecord: "",        // "no" | "yes"
  criminalCases: [],            // array of case objects
  criminalRecordDoc: null,      // หนังสือรับรองความประพฤติ
  criminalConsentSigned: false, // ยินยอมตรวจสอบ

  // Skills
  services: [],
  elderCareExp: "",
  medicalKnowledge: false,
  firstAid: false,
  languages: [],
  availability: [],
  bankName: "",
  bankAccount: "",
  bankAccountName: "",
};

const serviceOptions = [
  { id: "hospital", label: "พาไปโรงพยาบาล", icon: "🏥" },
  { id: "pharmacy", label: "รับยา/ซื้อยา", icon: "💊" },
  { id: "activity", label: "พากิจกรรม/ท่องเที่ยว", icon: "🎭" },
  { id: "shopping", label: "ช้อปปิ้ง/ธุระ", icon: "🛍️" },
  { id: "exercise", label: "ออกกำลังกาย/เดินเล่น", icon: "🚶" },
  { id: "social", label: "งานสังคม/ธุรกิจ", icon: "🤝" },
];

const dayOptions = ["จ", "อ", "พ", "พฤ", "ศ", "ส", "อา"];
const languageOptions = ["ไทย", "อังกฤษ", "จีน", "ญี่ปุ่น", "เกาหลี"];

export default function CompanionRegister() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(initialForm);
  const [submitted, setSubmitted] = useState(false);

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const toggleArray = (field, val) => {
    setForm((f) => ({
      ...f,
      [field]: f[field].includes(val)
        ? f[field].filter((v) => v !== val)
        : [...f[field], val],
    }));
  };

  const handleFileChange = (field, e) => {
    const file = e.target.files[0];
    if (file) update(field, file.name);
  };

  const next = () => setStep((s) => Math.min(s + 1, 5));
  const prev = () => setStep((s) => Math.max(s - 1, 1));

  if (submitted) {
    return (
      <div style={styles.successWrap}>
        <div style={styles.successCard}>
          <div style={styles.successIcon}>🎉</div>
          <h2 style={styles.successTitle}>ส่งใบสมัครเรียบร้อย!</h2>
          <p style={styles.successSub}>
            ทีมงานจะตรวจสอบข้อมูลและติดต่อกลับภายใน <strong>2-3 วันทำการ</strong>
          </p>
          <div style={styles.successInfo}>
            <div style={styles.infoRow}><span>ชื่อ</span><span>{form.firstName} {form.lastName}</span></div>
            <div style={styles.infoRow}><span>เบอร์โทร</span><span>{form.phone}</span></div>
            <div style={styles.infoRow}><span>บริการที่เลือก</span><span>{form.services.length} บริการ</span></div>
          </div>
          <button style={styles.btnPrimary} onClick={() => { setSubmitted(false); setStep(1); setForm(initialForm); }}>
            กลับหน้าแรก
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.logo}>
          <span style={styles.logoIcon}>🌸</span>
          <span style={styles.logoText}>ElderCare</span>
          <span style={styles.logoBadge}>Companion</span>
        </div>
        <p style={styles.headerSub}>สมัครเป็นเพื่อนดูแลผู้สูงอายุ</p>
      </div>

      {/* Steps */}
      <div style={styles.stepsWrap}>
        {steps.map((s, i) => (
          <div key={s.id} style={styles.stepItem}>
            <div style={{
              ...styles.stepDot,
              background: step >= s.id ? "#FF6B35" : step === s.id ? "#FF6B35" : "#e2e8f0",
              color: step >= s.id ? "#fff" : "#94a3b8",
              boxShadow: step === s.id ? "0 0 0 4px rgba(255,107,53,0.2)" : "none",
            }}>
              {step > s.id ? "✓" : s.icon}
            </div>
            <span style={{ ...styles.stepLabel, color: step >= s.id ? "#FF6B35" : "#94a3b8" }}>
              {s.label}
            </span>
            {i < steps.length - 1 && (
              <div style={{ ...styles.stepLine, background: step > s.id ? "#FF6B35" : "#e2e8f0" }} />
            )}
          </div>
        ))}
      </div>

      {/* Form Card */}
      <div style={styles.card}>

        {/* STEP 1: Personal Info */}
        {step === 1 && (
          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>👤 ข้อมูลส่วนตัว</h2>

            <div style={styles.photoUploadArea}>
              <div style={styles.photoCircle}>📷</div>
              <div>
                <p style={styles.photoLabel}>รูปโปรไฟล์</p>
                <label style={styles.uploadBtn}>
                  เลือกรูป
                  <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => handleFileChange("profilePhoto", e)} />
                </label>
                {form.profilePhoto && <p style={styles.fileName}>✓ {form.profilePhoto}</p>}
              </div>
            </div>

            <div style={styles.grid2}>
              <Field label="ชื่อ *" value={form.firstName} onChange={(v) => update("firstName", v)} placeholder="สมชาย" />
              <Field label="นามสกุล *" value={form.lastName} onChange={(v) => update("lastName", v)} placeholder="ใจดี" />
            </div>
            <div style={styles.grid2}>
              <Field label="เบอร์โทรศัพท์ *" value={form.phone} onChange={(v) => update("phone", v)} placeholder="08X-XXX-XXXX" type="tel" />
              <Field label="อีเมล" value={form.email} onChange={(v) => update("email", v)} placeholder="example@mail.com" type="email" />
            </div>
            <Field label="เลขบัตรประชาชน *" value={form.idCard} onChange={(v) => update("idCard", v)} placeholder="X XXXX XXXXX XX X" />
            <div style={styles.grid2}>
              <Field label="วันเกิด *" value={form.birthDate} onChange={(v) => update("birthDate", v)} type="date" />
              <div style={styles.fieldWrap}>
                <label style={styles.label}>เพศ *</label>
                <select style={styles.select} value={form.gender} onChange={(e) => update("gender", e.target.value)}>
                  <option value="">เลือกเพศ</option>
                  <option value="male">ชาย</option>
                  <option value="female">หญิง</option>
                  <option value="other">อื่นๆ</option>
                </select>
              </div>
            </div>
            <Field label="ที่อยู่ปัจจุบัน *" value={form.address} onChange={(v) => update("address", v)} placeholder="บ้านเลขที่ ถนน แขวง/ตำบล" />
            <div style={styles.fieldWrap}>
              <label style={styles.label}>จังหวัด *</label>
              <select style={styles.select} value={form.province} onChange={(e) => update("province", e.target.value)}>
                <option value="">เลือกจังหวัด</option>
                {["กรุงเทพมหานคร","เชียงใหม่","ภูเก็ต","ขอนแก่น","นครราชสีมา","พิษณุโลก","สงขลา","อุดรธานี"].map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            <div style={styles.uploadCard}>
              <span style={styles.uploadCardIcon}>🪪</span>
              <div>
                <p style={styles.uploadCardLabel}>รูปบัตรประชาชน *</p>
                <p style={styles.uploadCardSub}>ถ่ายรูปหน้าบัตรให้ชัดเจน</p>
              </div>
              <label style={styles.uploadBtn}>
                อัปโหลด
                <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => handleFileChange("idCardPhoto", e)} />
              </label>
            </div>
            {form.idCardPhoto && <p style={styles.fileName}>✓ {form.idCardPhoto}</p>}
          </div>
        )}

        {/* STEP 2: Documents & Vehicle */}
        {step === 2 && (
          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>📄 เอกสาร & ยานพาหนะ</h2>

            <div style={styles.subTitle}>🚗 ข้อมูลยานพาหนะ</div>
            <div style={styles.fieldWrap}>
              <label style={styles.label}>ประเภทยานพาหนะ *</label>
              <div style={styles.vehicleGrid}>
                {[
                  { id: "car", label: "รถยนต์", icon: "🚗" },
                  { id: "van", label: "รถตู้", icon: "🚐" },
                  { id: "motorcycle", label: "รถจักรยานยนต์", icon: "🏍️" },
                  { id: "none", label: "ไม่มียานพาหนะ", icon: "🚶" },
                ].map((v) => (
                  <div
                    key={v.id}
                    style={{
                      ...styles.vehicleCard,
                      borderColor: form.vehicleType === v.id ? "#FF6B35" : "#e2e8f0",
                      background: form.vehicleType === v.id ? "#fff5f0" : "#fff",
                    }}
                    onClick={() => update("vehicleType", v.id)}
                  >
                    <span style={{ fontSize: 28 }}>{v.icon}</span>
                    <span style={{ fontSize: 13, color: form.vehicleType === v.id ? "#FF6B35" : "#64748b" }}>{v.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {form.vehicleType && form.vehicleType !== "none" && (
              <>
                <div style={styles.grid2}>
                  <Field label="ยี่ห้อรถ" value={form.vehicleBrand} onChange={(v) => update("vehicleBrand", v)} placeholder="Toyota, Honda..." />
                  <Field label="ปีรถ" value={form.vehicleYear} onChange={(v) => update("vehicleYear", v)} placeholder="2563" />
                </div>
                <Field label="ทะเบียนรถ *" value={form.vehiclePlate} onChange={(v) => update("vehiclePlate", v)} placeholder="กข 1234 กรุงเทพมหานคร" />
                <div style={styles.uploadCard}>
                  <span style={styles.uploadCardIcon}>📸</span>
                  <div>
                    <p style={styles.uploadCardLabel}>รูปรถยนต์ *</p>
                    <p style={styles.uploadCardSub}>ถ่ายให้เห็นทะเบียนและตัวรถ</p>
                  </div>
                  <label style={styles.uploadBtn}>
                    อัปโหลด
                    <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => handleFileChange("vehiclePhoto", e)} />
                  </label>
                </div>
              </>
            )}

            <div style={styles.subTitle}>📋 ใบขับขี่ & เอกสาร</div>
            <div style={styles.grid2}>
              <Field label="เลขใบขับขี่" value={form.driverLicense} onChange={(v) => update("driverLicense", v)} placeholder="XX-XXXXXXXX" />
              <Field label="วันหมดอายุใบขับขี่" value={form.licenseExpiry} onChange={(v) => update("licenseExpiry", v)} type="date" />
            </div>

            <div style={styles.uploadCard}>
              <span style={styles.uploadCardIcon}>📑</span>
              <div>
                <p style={styles.uploadCardLabel}>หนังสือรับรองความประพฤติ *</p>
                <p style={styles.uploadCardSub}>จากสถานีตำรวจ ไม่เกิน 3 เดือน</p>
              </div>
              <label style={styles.uploadBtn}>
                อัปโหลด
                <input type="file" accept="image/*,application/pdf" style={{ display: "none" }} onChange={(e) => handleFileChange("criminalCheck", e)} />
              </label>
            </div>
            {form.criminalCheck && <p style={styles.fileName}>✓ {form.criminalCheck}</p>}

            <div style={styles.subTitle}>🏦 บัญชีรับเงิน</div>
            <div style={styles.fieldWrap}>
              <label style={styles.label}>ธนาคาร *</label>
              <select style={styles.select} value={form.bankName} onChange={(e) => update("bankName", e.target.value)}>
                <option value="">เลือกธนาคาร</option>
                {["กสิกรไทย (KBANK)","ไทยพาณิชย์ (SCB)","กรุงเทพ (BBL)","กรุงไทย (KTB)","ทหารไทย (TTB)","ออมสิน"].map(b => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
            <Field label="เลขที่บัญชี *" value={form.bankAccount} onChange={(v) => update("bankAccount", v)} placeholder="XXX-X-XXXXX-X" />
            <Field label="ชื่อบัญชี *" value={form.bankAccountName} onChange={(v) => update("bankAccountName", v)} placeholder="ชื่อ-นามสกุล ตามหน้าสมุดบัญชี" />
          </div>
        )}

        {/* STEP 3: Criminal Background */}
        {step === 3 && (
          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>🔍 ประวัติอาชญากรรม</h2>

            {/* Warning Banner */}
            <div style={styles.warningBanner}>
              <span style={{ fontSize: 20 }}>⚠️</span>
              <div>
                <p style={styles.warningTitle}>ข้อมูลสำคัญ — กรุณาตอบตามความจริง</p>
                <p style={styles.warningText}>
                  การให้ข้อมูลเท็จถือเป็นเหตุให้ยกเลิกการสมัครทันที ElderCare จะทำการตรวจสอบกับฐานข้อมูลตำรวจทุกราย
                </p>
              </div>
            </div>

            <div style={styles.subTitle}>📋 ประวัติคดีความ</div>
            <div style={styles.fieldWrap}>
              <label style={styles.label}>ท่านเคยมีประวัติคดีความหรือถูกดำเนินคดีอาญาหรือไม่? *</label>
              <div style={styles.radioGroup}>
                {[
                  { val: "no", label: "ไม่เคย", icon: "✅", desc: "ไม่มีประวัติคดีความใดๆ" },
                  { val: "yes", label: "เคย", icon: "⚠️", desc: "มีประวัติ (กรุณาระบุรายละเอียด)" },
                ].map((opt) => (
                  <div
                    key={opt.val}
                    style={{
                      ...styles.radioCard,
                      borderColor: form.hasCriminalRecord === opt.val
                        ? (opt.val === "no" ? "#22c55e" : "#f59e0b")
                        : "#e2e8f0",
                      background: form.hasCriminalRecord === opt.val
                        ? (opt.val === "no" ? "#f0fdf4" : "#fffbeb")
                        : "#fafafa",
                    }}
                    onClick={() => update("hasCriminalRecord", opt.val)}
                  >
                    <span style={{ fontSize: 28 }}>{opt.icon}</span>
                    <div>
                      <p style={{ margin: 0, fontWeight: 700, fontSize: 15, color: "#1e293b" }}>{opt.label}</p>
                      <p style={{ margin: 0, fontSize: 12, color: "#64748b" }}>{opt.desc}</p>
                    </div>
                    <div style={{
                      ...styles.radioCircle,
                      borderColor: form.hasCriminalRecord === opt.val ? (opt.val === "no" ? "#22c55e" : "#f59e0b") : "#cbd5e1",
                      background: form.hasCriminalRecord === opt.val ? (opt.val === "no" ? "#22c55e" : "#f59e0b") : "#fff",
                    }} />
                  </div>
                ))}
              </div>
            </div>

            {/* If has criminal record - show detail form */}
            {form.hasCriminalRecord === "yes" && (
              <div style={styles.criminalDetailBox}>
                <p style={styles.criminalDetailTitle}>📝 กรุณาระบุรายละเอียดคดี</p>
                <p style={styles.criminalDetailSub}>ข้อมูลนี้จะถูกพิจารณาเป็นรายกรณี ไม่ได้หมายความว่าจะถูกปฏิเสธทุกราย</p>

                {form.criminalCases.length === 0 && (
                  <p style={{ color: "#94a3b8", fontSize: 13, textAlign: "center", padding: "16px 0" }}>ยังไม่มีคดีที่เพิ่ม</p>
                )}

                {form.criminalCases.map((c, idx) => (
                  <div key={idx} style={styles.caseCard}>
                    <div style={styles.caseHeader}>
                      <span style={styles.caseNum}>คดีที่ {idx + 1}</span>
                      <button
                        style={styles.removeCaseBtn}
                        onClick={() => update("criminalCases", form.criminalCases.filter((_, i) => i !== idx))}
                      >✕ ลบ</button>
                    </div>
                    <div style={styles.grid2}>
                      <div style={styles.fieldWrap}>
                        <label style={styles.label}>ประเภทคดี *</label>
                        <select style={styles.select} value={c.caseType} onChange={(e) => {
                          const updated = [...form.criminalCases];
                          updated[idx] = { ...c, caseType: e.target.value };
                          update("criminalCases", updated);
                        }}>
                          <option value="">เลือกประเภท</option>
                          <option value="traffic">คดีจราจร (เช่น ขับรถประมาท)</option>
                          <option value="theft">คดีทรัพย์สิน</option>
                          <option value="assault">คดีทำร้ายร่างกาย</option>
                          <option value="fraud">คดีฉ้อโกง</option>
                          <option value="drug">คดียาเสพติด</option>
                          <option value="other">อื่นๆ</option>
                        </select>
                      </div>
                      <div style={styles.fieldWrap}>
                        <label style={styles.label}>ปีที่เกิดเหตุ *</label>
                        <input
                          type="number"
                          style={styles.input}
                          placeholder="เช่น 2562"
                          value={c.year}
                          onChange={(e) => {
                            const updated = [...form.criminalCases];
                            updated[idx] = { ...c, year: e.target.value };
                            update("criminalCases", updated);
                          }}
                        />
                      </div>
                    </div>
                    <div style={styles.fieldWrap}>
                      <label style={styles.label}>ผลคดี / คำพิพากษา *</label>
                      <select style={styles.select} value={c.outcome} onChange={(e) => {
                        const updated = [...form.criminalCases];
                        updated[idx] = { ...c, outcome: e.target.value };
                        update("criminalCases", updated);
                      }}>
                        <option value="">เลือกผล</option>
                        <option value="acquitted">ยกฟ้อง / พ้นผิด</option>
                        <option value="probation">รอลงอาญา</option>
                        <option value="fine">ปรับเงิน</option>
                        <option value="served">รับโทษครบแล้ว</option>
                        <option value="pending">อยู่ระหว่างดำเนินคดี</option>
                      </select>
                    </div>
                    <div style={styles.fieldWrap}>
                      <label style={styles.label}>รายละเอียดเพิ่มเติม</label>
                      <textarea
                        style={{ ...styles.input, height: 72, resize: "vertical", fontSize: 14 }}
                        placeholder="อธิบายสั้นๆ เกี่ยวกับสถานการณ์..."
                        value={c.detail}
                        onChange={(e) => {
                          const updated = [...form.criminalCases];
                          updated[idx] = { ...c, detail: e.target.value };
                          update("criminalCases", updated);
                        }}
                      />
                    </div>
                  </div>
                ))}

                <button
                  style={styles.addCaseBtn}
                  onClick={() => update("criminalCases", [...form.criminalCases, { caseType: "", year: "", outcome: "", detail: "" }])}
                >
                  + เพิ่มคดี
                </button>
              </div>
            )}

            <div style={styles.subTitle}>📄 หนังสือรับรองความประพฤติ</div>
            <div style={styles.infoBox}>
              <p style={styles.infoBoxTitle}>📌 วิธีขอหนังสือรับรองความประพฤติ</p>
              <p style={styles.infoBoxText}>ยื่นคำขอได้ที่ <strong>สถานีตำรวจในพื้นที่</strong> หรือ <strong>กองทะเบียนประวัติอาชญากร (สำนักงานตำรวจแห่งชาติ)</strong> ค่าธรรมเนียม 100 บาท ใช้เวลา 1-3 วันทำการ เอกสารที่ต้องใช้: บัตรประชาชนตัวจริง + สำเนา</p>
            </div>
            <div style={styles.uploadCard}>
              <span style={styles.uploadCardIcon}>📑</span>
              <div style={{ flex: 1 }}>
                <p style={styles.uploadCardLabel}>หนังสือรับรองความประพฤติ *</p>
                <p style={styles.uploadCardSub}>จากสถานีตำรวจ อายุไม่เกิน 3 เดือน (PDF หรือรูปภาพ)</p>
              </div>
              <label style={styles.uploadBtn}>
                อัปโหลด
                <input type="file" accept="image/*,application/pdf" style={{ display: "none" }} onChange={(e) => handleFileChange("criminalRecordDoc", e)} />
              </label>
            </div>
            {form.criminalRecordDoc && <p style={styles.fileName}>✓ {form.criminalRecordDoc}</p>}

            <div style={styles.subTitle}>✍️ ยินยอมตรวจสอบประวัติ</div>
            <div style={styles.consentCriminalBox}>
              <label style={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={form.criminalConsentSigned}
                  onChange={(e) => update("criminalConsentSigned", e.target.checked)}
                  style={styles.checkbox}
                />
                <span style={{ fontSize: 13, lineHeight: 1.6, color: "#374151" }}>
                  ข้าพเจ้า <strong>{form.firstName || "..."} {form.lastName || "..."}</strong> ยินยอมให้ <strong>ElderCare</strong> ทำการตรวจสอบประวัติอาชญากรรมกับฐานข้อมูลของสำนักงานตำรวจแห่งชาติ และรับทราบว่าข้อมูลที่ได้จะถูกใช้เพื่อประเมินความเหมาะสมในการให้บริการดูแลผู้สูงอายุเท่านั้น
                </span>
              </label>
            </div>

            {/* Criminal DB Schema */}
            <div style={{ ...styles.schemaCard, margin: "20px 0 0", borderRadius: 12 }}>
              <h3 style={styles.schemaTitle}>🗄️ criminal_records Table</h3>
              <pre style={styles.schemaCode}>{`CREATE TABLE criminal_records (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  companion_id    UUID REFERENCES companions(id) ON DELETE CASCADE,
  
  has_record      BOOLEAN NOT NULL DEFAULT FALSE,
  -- ไม่มีประวัติ = false
  
  -- กรณีมีประวัติ (เก็บเป็น JSON array)
  cases           JSONB DEFAULT '[]',
  -- [{ caseType, year, outcome, detail }, ...]
  
  -- เอกสาร
  doc_url         TEXT,     -- Supabase Storage URL
  doc_issued_date DATE,     -- วันที่ออกเอกสาร
  doc_expires_at  DATE,     -- วันหมดอายุ (3 เดือน)
  
  -- สถานะการตรวจสอบโดยแอดมิน
  verified_status VARCHAR(20) DEFAULT 'pending',
  -- pending | cleared | flagged | rejected
  verified_by     UUID,     -- admin user id
  verified_at     TIMESTAMP,
  admin_notes     TEXT,
  
  -- ยินยอม
  consent_signed  BOOLEAN DEFAULT FALSE,
  consent_at      TIMESTAMP,
  
  created_at      TIMESTAMP DEFAULT NOW(),
  updated_at      TIMESTAMP DEFAULT NOW()
);

-- Index สำหรับ query เร็ว
CREATE INDEX idx_criminal_companion ON criminal_records(companion_id);
CREATE INDEX idx_criminal_status ON criminal_records(verified_status);`}</pre>
            </div>
          </div>
        )}

        {/* STEP 4: Skills & Availability */}
        {step === 4 && (
          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>💪 ความสามารถ & เวลาว่าง</h2>

            <div style={styles.subTitle}>🎯 บริการที่ต้องการให้ *</div>
            <div style={styles.serviceGrid}>
              {serviceOptions.map((s) => (
                <div
                  key={s.id}
                  style={{
                    ...styles.serviceCard,
                    borderColor: form.services.includes(s.id) ? "#FF6B35" : "#e2e8f0",
                    background: form.services.includes(s.id) ? "#fff5f0" : "#fafafa",
                  }}
                  onClick={() => toggleArray("services", s.id)}
                >
                  <span style={{ fontSize: 24 }}>{s.icon}</span>
                  <span style={{ fontSize: 13, color: "#374151", textAlign: "center" }}>{s.label}</span>
                  {form.services.includes(s.id) && <span style={styles.checkBadge}>✓</span>}
                </div>
              ))}
            </div>

            <div style={styles.subTitle}>🏥 ประสบการณ์ดูแลผู้สูงอายุ</div>
            <div style={styles.fieldWrap}>
              <label style={styles.label}>ระยะเวลาประสบการณ์</label>
              <select style={styles.select} value={form.elderCareExp} onChange={(e) => update("elderCareExp", e.target.value)}>
                <option value="">เลือก</option>
                <option value="none">ไม่มีประสบการณ์ (แต่ใจรัก)</option>
                <option value="lt1">น้อยกว่า 1 ปี</option>
                <option value="1-3">1-3 ปี</option>
                <option value="3-5">3-5 ปี</option>
                <option value="5+">มากกว่า 5 ปี</option>
              </select>
            </div>

            <div style={styles.checkboxRow}>
              <label style={styles.checkboxLabel}>
                <input type="checkbox" checked={form.firstAid} onChange={(e) => update("firstAid", e.target.checked)} style={styles.checkbox} />
                🚑 มีความรู้ปฐมพยาบาลเบื้องต้น (First Aid)
              </label>
              <label style={styles.checkboxLabel}>
                <input type="checkbox" checked={form.medicalKnowledge} onChange={(e) => update("medicalKnowledge", e.target.checked)} style={styles.checkbox} />
                💉 มีความรู้ด้านการแพทย์/ดูแลสุขภาพ
              </label>
            </div>

            <div style={styles.subTitle}>🗣️ ภาษาที่ใช้ได้</div>
            <div style={styles.tagWrap}>
              {languageOptions.map((lang) => (
                <span
                  key={lang}
                  style={{
                    ...styles.tag,
                    background: form.languages.includes(lang) ? "#FF6B35" : "#f1f5f9",
                    color: form.languages.includes(lang) ? "#fff" : "#374151",
                  }}
                  onClick={() => toggleArray("languages", lang)}
                >
                  {lang}
                </span>
              ))}
            </div>

            <div style={styles.subTitle}>📅 วันที่ว่าง</div>
            <div style={styles.tagWrap}>
              {dayOptions.map((day) => (
                <span
                  key={day}
                  style={{
                    ...styles.tag,
                    background: form.availability.includes(day) ? "#FF6B35" : "#f1f5f9",
                    color: form.availability.includes(day) ? "#fff" : "#374151",
                    minWidth: 44,
                    textAlign: "center",
                  }}
                  onClick={() => toggleArray("availability", day)}
                >
                  {day}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* STEP 5: Review */}
        {step === 5 && (
          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>✅ ตรวจสอบข้อมูล</h2>

            <ReviewSection title="ข้อมูลส่วนตัว">
              <ReviewRow label="ชื่อ-นามสกุล" value={`${form.firstName} ${form.lastName}`} />
              <ReviewRow label="เบอร์โทร" value={form.phone} />
              <ReviewRow label="อีเมล" value={form.email} />
              <ReviewRow label="บัตรประชาชน" value={form.idCard} />
              <ReviewRow label="จังหวัด" value={form.province} />
            </ReviewSection>

            <ReviewSection title="ยานพาหนะ & เอกสาร">
              <ReviewRow label="ยานพาหนะ" value={form.vehicleType || "-"} />
              <ReviewRow label="ทะเบียน" value={form.vehiclePlate || "-"} />
              <ReviewRow label="ธนาคาร" value={form.bankName || "-"} />
              <ReviewRow label="เลขบัญชี" value={form.bankAccount || "-"} />
            </ReviewSection>

            <ReviewSection title="🔍 ประวัติอาชญากรรม">
              <ReviewRow label="มีประวัติ" value={form.hasCriminalRecord === "no" ? "ไม่มี ✅" : form.hasCriminalRecord === "yes" ? `มี (${form.criminalCases.length} คดี) ⚠️` : "-"} />
              <ReviewRow label="หนังสือรับรอง" value={form.criminalRecordDoc ? "✓ อัปโหลดแล้ว" : "ยังไม่อัปโหลด"} />
              <ReviewRow label="ยินยอมตรวจสอบ" value={form.criminalConsentSigned ? "ยินยอม ✅" : "ยังไม่ยินยอม ❌"} />
            </ReviewSection>

            <ReviewSection title="ความสามารถ">
              <ReviewRow label="บริการ" value={form.services.join(", ") || "-"} />
              <ReviewRow label="ประสบการณ์" value={form.elderCareExp || "-"} />
              <ReviewRow label="ภาษา" value={form.languages.join(", ") || "-"} />
              <ReviewRow label="วันว่าง" value={form.availability.join(", ") || "-"} />
            </ReviewSection>

            <div style={styles.consentBox}>
              <p style={styles.consentText}>
                ✅ ข้าพเจ้าขอรับรองว่าข้อมูลทั้งหมดเป็นความจริง และยินยอมให้ ElderCare ตรวจสอบประวัติอาชญากรรม
                รวมถึงยอมรับ <span style={{ color: "#FF6B35", textDecoration: "underline" }}>เงื่อนไขการให้บริการ</span> และ
                <span style={{ color: "#FF6B35", textDecoration: "underline" }}> นโยบายความเป็นส่วนตัว</span>
              </p>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div style={styles.btnRow}>
          {step > 1 && (
            <button style={styles.btnSecondary} onClick={prev}>← ย้อนกลับ</button>
          )}
          {step < 5 ? (
            <button style={styles.btnPrimary} onClick={next}>ถัดไป →</button>
          ) : (
            <button style={{ ...styles.btnPrimary, background: "#22c55e" }} onClick={() => setSubmitted(true)}>
              🎉 ส่งใบสมัคร
            </button>
          )}
        </div>
      </div>

      {/* DB Schema Info */}
      <div style={styles.schemaCard}>
        <h3 style={styles.schemaTitle}>🗄️ Database Schema (PostgreSQL / Supabase)</h3>
        <pre style={styles.schemaCode}>{`-- Companions Table
CREATE TABLE companions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name  VARCHAR(100) NOT NULL,
  last_name   VARCHAR(100) NOT NULL,
  phone       VARCHAR(20) UNIQUE NOT NULL,
  email       VARCHAR(255),
  id_card     VARCHAR(13) UNIQUE NOT NULL,
  birth_date  DATE NOT NULL,
  gender      VARCHAR(10),
  address     TEXT,
  province    VARCHAR(100),
  
  -- Vehicle
  vehicle_type   VARCHAR(20),
  vehicle_plate  VARCHAR(20),
  vehicle_brand  VARCHAR(100),
  vehicle_year   INT,
  
  -- Documents
  driver_license    VARCHAR(50),
  license_expiry    DATE,
  criminal_check_url TEXT,  -- Supabase Storage URL
  profile_photo_url  TEXT,
  id_card_photo_url  TEXT,
  vehicle_photo_url  TEXT,
  
  -- Bank
  bank_name         VARCHAR(100),
  bank_account      VARCHAR(20),
  bank_account_name VARCHAR(200),
  
  -- Skills
  elder_care_exp    VARCHAR(20),
  has_first_aid     BOOLEAN DEFAULT FALSE,
  has_medical_knowledge BOOLEAN DEFAULT FALSE,
  languages         TEXT[],  -- Array
  availability      TEXT[],  -- Days array
  services          TEXT[],  -- Service types
  
  -- Status
  status      VARCHAR(20) DEFAULT 'pending',
  -- pending | approved | rejected | suspended
  rating      DECIMAL(2,1) DEFAULT 0.0,
  total_jobs  INT DEFAULT 0,
  created_at  TIMESTAMP DEFAULT NOW(),
  updated_at  TIMESTAMP DEFAULT NOW()
);

-- Bookings Table
CREATE TABLE bookings (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  elder_id      UUID REFERENCES users(id),
  companion_id  UUID REFERENCES companions(id),
  service_type  VARCHAR(50) NOT NULL,
  scheduled_at  TIMESTAMP NOT NULL,
  duration_hrs  INT DEFAULT 2,
  destination   TEXT,
  notes         TEXT,
  status        VARCHAR(20) DEFAULT 'pending',
  total_price   DECIMAL(10,2),
  created_at    TIMESTAMP DEFAULT NOW()
);`}</pre>
      </div>
    </div>
  );
}

// Helper Components
function Field({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <div style={styles.fieldWrap}>
      <label style={styles.label}>{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={styles.input}
      />
    </div>
  );
}

function ReviewSection({ title, children }) {
  return (
    <div style={styles.reviewSection}>
      <div style={styles.reviewTitle}>{title}</div>
      {children}
    </div>
  );
}

function ReviewRow({ label, value }) {
  return (
    <div style={styles.reviewRow}>
      <span style={styles.reviewLabel}>{label}</span>
      <span style={styles.reviewValue}>{value || "-"}</span>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", background: "#f8fafc", fontFamily: "'Sarabun', 'Prompt', sans-serif", paddingBottom: 40 },
  header: { background: "linear-gradient(135deg, #FF6B35 0%, #FF8C61 100%)", padding: "32px 24px 24px", textAlign: "center", color: "#fff" },
  logo: { display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 6 },
  logoIcon: { fontSize: 28 },
  logoText: { fontSize: 26, fontWeight: 800, letterSpacing: "-0.5px" },
  logoBadge: { background: "rgba(255,255,255,0.25)", borderRadius: 20, padding: "2px 10px", fontSize: 13, fontWeight: 600 },
  headerSub: { margin: 0, opacity: 0.9, fontSize: 15 },

  stepsWrap: { display: "flex", alignItems: "flex-start", justifyContent: "center", padding: "20px 16px 0", gap: 0, position: "relative" },
  stepItem: { display: "flex", flexDirection: "column", alignItems: "center", gap: 6, position: "relative", flex: 1 },
  stepDot: { width: 44, height: 44, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 700, transition: "all 0.3s", zIndex: 1 },
  stepLabel: { fontSize: 11, fontWeight: 600, textAlign: "center", transition: "color 0.3s" },
  stepLine: { position: "absolute", top: 22, left: "50%", width: "100%", height: 2, zIndex: 0, transition: "background 0.3s" },

  card: { margin: "16px", background: "#fff", borderRadius: 20, boxShadow: "0 2px 20px rgba(0,0,0,0.08)", overflow: "hidden" },
  section: { padding: "24px 20px 8px" },
  sectionTitle: { fontSize: 20, fontWeight: 800, color: "#1e293b", marginBottom: 20, marginTop: 0 },
  subTitle: { fontSize: 15, fontWeight: 700, color: "#374151", marginTop: 20, marginBottom: 12, paddingBottom: 8, borderBottom: "2px solid #f1f5f9" },

  grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 },
  fieldWrap: { marginBottom: 14 },
  label: { display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 },
  input: { width: "100%", padding: "11px 14px", border: "1.5px solid #e2e8f0", borderRadius: 10, fontSize: 15, outline: "none", boxSizing: "border-box", transition: "border 0.2s", fontFamily: "inherit" },
  select: { width: "100%", padding: "11px 14px", border: "1.5px solid #e2e8f0", borderRadius: 10, fontSize: 15, outline: "none", background: "#fff", fontFamily: "inherit" },

  photoUploadArea: { display: "flex", alignItems: "center", gap: 16, padding: "16px", background: "#f8fafc", borderRadius: 12, marginBottom: 20 },
  photoCircle: { width: 64, height: 64, borderRadius: "50%", background: "#e2e8f0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 },
  photoLabel: { fontSize: 14, fontWeight: 600, color: "#374151", marginBottom: 6, marginTop: 0 },
  uploadBtn: { display: "inline-block", padding: "7px 16px", background: "#FF6B35", color: "#fff", borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer" },
  fileName: { fontSize: 12, color: "#22c55e", marginTop: 4 },

  uploadCard: { display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", border: "1.5px dashed #e2e8f0", borderRadius: 12, marginBottom: 8, background: "#fafafa" },
  uploadCardIcon: { fontSize: 28 },
  uploadCardLabel: { fontSize: 14, fontWeight: 600, color: "#374151", margin: 0 },
  uploadCardSub: { fontSize: 12, color: "#94a3b8", margin: "2px 0 0" },

  vehicleGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 4 },
  vehicleCard: { border: "2px solid", borderRadius: 12, padding: "14px 10px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6, cursor: "pointer", transition: "all 0.2s" },

  serviceGrid: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 8 },
  serviceCard: { border: "2px solid", borderRadius: 12, padding: "14px 8px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6, cursor: "pointer", position: "relative", transition: "all 0.2s" },
  checkBadge: { position: "absolute", top: -8, right: -8, background: "#FF6B35", color: "#fff", borderRadius: "50%", width: 20, height: 20, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700 },

  checkboxRow: { display: "flex", flexDirection: "column", gap: 10, marginBottom: 8 },
  checkboxLabel: { display: "flex", alignItems: "center", gap: 10, fontSize: 14, color: "#374151", cursor: "pointer" },
  checkbox: { width: 18, height: 18, accentColor: "#FF6B35" },

  tagWrap: { display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 8 },
  tag: { padding: "8px 16px", borderRadius: 20, fontSize: 14, fontWeight: 600, cursor: "pointer", transition: "all 0.2s" },

  reviewSection: { background: "#f8fafc", borderRadius: 12, padding: "14px 16px", marginBottom: 12 },
  reviewTitle: { fontSize: 14, fontWeight: 700, color: "#FF6B35", marginBottom: 10 },
  reviewRow: { display: "flex", justifyContent: "space-between", paddingBottom: 8, borderBottom: "1px solid #e2e8f0", marginBottom: 8, gap: 8 },
  reviewLabel: { fontSize: 13, color: "#64748b", flexShrink: 0 },
  reviewValue: { fontSize: 13, fontWeight: 600, color: "#1e293b", textAlign: "right" },

  consentBox: { background: "#f0fdf4", border: "1.5px solid #bbf7d0", borderRadius: 12, padding: "14px 16px", marginTop: 12 },
  consentText: { fontSize: 13, color: "#374151", lineHeight: 1.6, margin: 0 },

  btnRow: { display: "flex", gap: 12, padding: "16px 20px 20px", justifyContent: "flex-end" },
  btnPrimary: { padding: "13px 28px", background: "#FF6B35", color: "#fff", border: "none", borderRadius: 12, fontSize: 16, fontWeight: 700, cursor: "pointer", flex: 1 },
  btnSecondary: { padding: "13px 20px", background: "#f1f5f9", color: "#374151", border: "none", borderRadius: 12, fontSize: 15, fontWeight: 600, cursor: "pointer" },

  schemaCard: { margin: "0 16px", background: "#1e293b", borderRadius: 16, padding: "20px", overflow: "hidden" },
  schemaTitle: { color: "#94a3b8", fontSize: 14, fontWeight: 700, marginTop: 0, marginBottom: 12 },
  schemaCode: { color: "#7dd3fc", fontSize: 11, lineHeight: 1.6, overflow: "auto", margin: 0, fontFamily: "monospace" },

  successWrap: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f8fafc", padding: 20 },
  successCard: { background: "#fff", borderRadius: 24, padding: "40px 28px", textAlign: "center", boxShadow: "0 4px 30px rgba(0,0,0,0.1)", maxWidth: 360, width: "100%" },
  successIcon: { fontSize: 60, marginBottom: 16 },
  successTitle: { fontSize: 24, fontWeight: 800, color: "#1e293b", marginBottom: 8, marginTop: 0 },
  successSub: { fontSize: 15, color: "#64748b", marginBottom: 24, lineHeight: 1.6 },
  successInfo: { background: "#f8fafc", borderRadius: 12, padding: "16px", marginBottom: 24, textAlign: "left" },
  infoRow: { display: "flex", justifyContent: "space-between", padding: "6px 0", fontSize: 14, borderBottom: "1px solid #e2e8f0" },

  // Criminal styles
  warningBanner: { display: "flex", gap: 12, alignItems: "flex-start", background: "#fffbeb", border: "1.5px solid #fcd34d", borderRadius: 12, padding: "14px 16px", marginBottom: 20 },
  warningTitle: { fontSize: 14, fontWeight: 700, color: "#92400e", margin: "0 0 4px" },
  warningText: { fontSize: 12, color: "#b45309", margin: 0, lineHeight: 1.5 },
  radioGroup: { display: "flex", flexDirection: "column", gap: 10 },
  radioCard: { display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", border: "2px solid", borderRadius: 12, cursor: "pointer", transition: "all 0.2s" },
  radioCircle: { width: 20, height: 20, borderRadius: "50%", border: "2px solid", marginLeft: "auto", flexShrink: 0, transition: "all 0.2s" },
  criminalDetailBox: { background: "#fff9f0", border: "1.5px solid #fed7aa", borderRadius: 12, padding: "16px", marginBottom: 16, marginTop: 4 },
  criminalDetailTitle: { fontSize: 14, fontWeight: 700, color: "#c2410c", margin: "0 0 4px" },
  criminalDetailSub: { fontSize: 12, color: "#9a3412", margin: "0 0 14px" },
  caseCard: { background: "#fff", border: "1.5px solid #e2e8f0", borderRadius: 10, padding: "14px", marginBottom: 10 },
  caseHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  caseNum: { fontSize: 13, fontWeight: 700, color: "#374151" },
  removeCaseBtn: { padding: "4px 10px", background: "#fee2e2", color: "#dc2626", border: "none", borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: "pointer" },
  addCaseBtn: { width: "100%", padding: "10px", background: "#fff", border: "2px dashed #fb923c", color: "#ea580c", borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: "pointer", marginTop: 6 },
  infoBox: { background: "#eff6ff", border: "1.5px solid #bfdbfe", borderRadius: 10, padding: "12px 14px", marginBottom: 12 },
  infoBoxTitle: { fontSize: 13, fontWeight: 700, color: "#1d4ed8", margin: "0 0 4px" },
  infoBoxText: { fontSize: 12, color: "#1e40af", margin: 0, lineHeight: 1.6 },
  consentCriminalBox: { background: "#f0fdf4", border: "1.5px solid #bbf7d0", borderRadius: 12, padding: "16px", marginTop: 8 },
};