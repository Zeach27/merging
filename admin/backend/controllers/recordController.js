const MedicalRecord = require("../models/record");
const Patient = require("../models/patient");

const CASE_RECORD_KEYS = [
  "consultations",
  "prescriptions",
  "labResults",
  "immunizations",
  "referrals",
  "sputum",
  "xray",
  "adherence",
  "treatment",
  "followup",
  "ultrasound",
  "trimester",
  "maternal",
  "bpMonitoring",
  "medication",
  "glucose",
  "complications",
  "growth",
  "development",
];

const normalizeCaseId = (rawId) => {
  const value = (rawId || "opd").toString().trim().toLowerCase();
  if (value === "tb dots" || value === "tb-dots" || value === "tuberculosis") return "tb";
  if (value === "pediatric" || value === "child care") return "childcare";
  if (value === "immunization") return "vaccination";
  if (value === "family planning") return "familyplanning";
  if (value === "general" || value === "general opd") return "opd";
  return value;
};

const buildEmptyCaseRecords = () => {
  return CASE_RECORD_KEYS.reduce((acc, key) => {
    acc[key] = [];
    return acc;
  }, {});
};

const normalizeCaseRecords = (records = {}) => {
  const normalized = buildEmptyCaseRecords();

  if (!records || typeof records !== "object") {
    return normalized;
  }

  for (const key of CASE_RECORD_KEYS) {
    if (Array.isArray(records[key])) {
      normalized[key] = records[key];
    }
  }

  return normalized;
};

const resolveCaseMeta = (caseItem = {}) => {
  const source = caseItem.category || caseItem.label || caseItem.name || caseItem.id;
  const mapped = normalizeCategoryToCase(source);

  return {
    id: normalizeCaseId(caseItem.id || mapped.id),
    label: caseItem.label || mapped.label,
    name: caseItem.name || mapped.name,
    category: caseItem.category || mapped.category,
  };
};

const resolveVisibleCaseLabel = (caseItem = {}, meta = resolveCaseMeta(caseItem)) => {
  const label = (caseItem.label || "").toString().trim();

  if (!label || label.toLowerCase() === "previous" || label.toLowerCase() === "active") {
    return meta.label || meta.name || meta.id;
  }

  return label;
};

const normalizeCaseEntry = (caseItem = {}, { active = false } = {}) => {
  const meta = resolveCaseMeta(caseItem);
  const originalLabel = caseItem.originalLabel || resolveVisibleCaseLabel(caseItem, meta);

  return {
    ...caseItem,
    id: meta.id,
    category: meta.category,
    name: meta.name,
    originalLabel,
    label: originalLabel,
    status: active ? "Active" : "Previous",
    isDefault: active,
    records: normalizeCaseRecords(caseItem.records),
  };
};

const normalizeCaseCollection = (cases = [], preferredActiveCaseId = null) => {
  if (!Array.isArray(cases) || cases.length === 0) {
    return [];
  }

  const deduped = [];
  const seen = new Set();

  for (const caseItem of cases) {
    if (!caseItem) continue;

    const normalizedId = normalizeCaseId(caseItem.id);
    if (seen.has(normalizedId)) continue;

    seen.add(normalizedId);
    deduped.push({ ...caseItem, id: normalizedId });
  }

  if (deduped.length === 0) {
    return [];
  }

  let activeIndex = -1;
  if (preferredActiveCaseId) {
    activeIndex = deduped.findIndex((caseItem) => normalizeCaseId(caseItem.id) === normalizeCaseId(preferredActiveCaseId));
  }

  if (activeIndex < 0) {
    activeIndex = deduped.findIndex((caseItem) => caseItem.status === "Active" || caseItem.isDefault);
  }

  if (activeIndex < 0) {
    activeIndex = 0;
  }

  const ordered = [deduped[activeIndex], ...deduped.filter((_, index) => index !== activeIndex)];
  return ordered.map((caseItem, index) => normalizeCaseEntry(caseItem, { active: index === 0 }));
};

const sanitizeRecord = (recordDoc) => {
  const record = recordDoc?.toObject ? recordDoc.toObject() : { ...recordDoc };
  const cases = normalizeCaseCollection(record.cases);
  record.cases = cases;

  if (cases[0]?.category) {
    record.category = cases[0].category;
  }

  return record;
};

const isCaseEmpty = (caseItem) => {
  const records = caseItem?.records || {};
  return Object.values(records).every((value) => !Array.isArray(value) || value.length === 0);
};

const findCaseIndexById = (cases = [], caseId) => {
  const normalizedTarget = normalizeCaseId(caseId);
  return cases.findIndex((c) => normalizeCaseId(c.id) === normalizedTarget);
};

const safeString = (value, fallback = '') => {
  if (value === null || value === undefined) return fallback;
  return typeof value === 'string' ? value : String(value);
};

const buildConsultation = (consultationData = {}) => {
  const today = new Date().toISOString().split('T')[0];

  return {
    id: `CON-${Date.now()}`,
    date: safeString(consultationData.date, today),
    chiefComplaint: safeString(consultationData.chiefComplaint),
    diagnosis: safeString(consultationData.diagnosis),
    treatment: safeString(consultationData.treatment),
    notes: safeString(consultationData.notes),
    bloodPressure: safeString(consultationData.bloodPressure),
    temperature: safeString(consultationData.temperature),
    weight: safeString(consultationData.weight),
  };
};

const normalizeCategoryToCase = (rawCategory) => {
  const value = (rawCategory || "OPD").toString().trim().toLowerCase();

  if (value === "prenatal") {
    return { category: "Prenatal", id: "prenatal", label: "Prenatal", name: "Prenatal Care" };
  }
  if (value === "tb" || value === "tb dots" || value === "tuberculosis" || value === "tb-dots") {
    return { category: "TB DOTS", id: "tb", label: "TB DOTS", name: "TB DOTS Program" };
  }
  if (value === "pediatric" || value === "child care" || value === "childcare") {
    return { category: "Pediatric", id: "childcare", label: "Child Care", name: "Child Care" };
  }
  if (value === "immunization" || value === "vaccination") {
    return { category: "Immunization", id: "vaccination", label: "Immunization", name: "Vaccination" };
  }
  if (value === "ncd") {
    return { category: "NCD", id: "ncd", label: "NCD", name: "Non-Communicable Disease" };
  }
  if (value === "dental") {
    return { category: "Dental", id: "dental", label: "Dental", name: "Dental Care" };
  }
  if (value === "family planning" || value === "familyplanning") {
    return { category: "Family Planning", id: "familyplanning", label: "Family Planning", name: "Family Planning" };
  }
  if (value === "senior") {
    return { category: "Senior", id: "senior", label: "Senior", name: "Senior Care" };
  }

  return { category: "OPD", id: "opd", label: "OPD", name: "General OPD" };
};

const buildInitialRecordPayload = async (input = {}) => {
  const {
    patientId,
    patientName,
    age,
    sex,
    category,
    address,
    contact,
    bloodType,
    lastVisit
  } = input;

  if (!patientId) {
    throw new Error("patientId is required");
  }

  const patient = await Patient.findOne({ patientId });

  const resolvedPatientName = patientName || patient?.name || "";
  const resolvedCategory = category || patient?.category || "OPD";
  const resolvedAge = age ?? patient?.age ?? 0;
  const resolvedSex = sex || patient?.gender || "Unknown";
  const resolvedAddress = address || patient?.address || "";
  const resolvedContact = contact || patient?.contact || "";
  const resolvedBloodType = bloodType || patient?.bloodType || "Unknown";
  const resolvedLastVisit =
    lastVisit ||
    (patient?.lastVisit ? new Date(patient.lastVisit).toISOString().split("T")[0] : null) ||
    new Date().toISOString().split("T")[0];

  const mappedCase = normalizeCategoryToCase(resolvedCategory);

  return {
    patientId,
    resolvedPatientName,
    resolvedCategory,
    resolvedAge,
    resolvedSex,
    resolvedAddress,
    resolvedContact,
    resolvedBloodType,
    resolvedLastVisit,
    mappedCase,
  };
};

const ensureInitialRecord = async (input = {}) => {
  const {
    patientId,
    resolvedPatientName,
    resolvedCategory,
    resolvedAge,
    resolvedSex,
    resolvedAddress,
    resolvedContact,
    resolvedBloodType,
    resolvedLastVisit,
    mappedCase,
  } = await buildInitialRecordPayload(input);

  const existing = await MedicalRecord.findOne({ patientId });
  if (existing) {
    let changed = false;

    if (!existing.patientName && resolvedPatientName) {
      existing.patientName = resolvedPatientName;
      changed = true;
    }
    if ((!existing.category || existing.category === "OPD") && mappedCase.category !== "OPD") {
      existing.category = mappedCase.category;
      changed = true;
    }
    if (!existing.sex && resolvedSex) {
      existing.sex = resolvedSex;
      changed = true;
    }
    if ((!existing.age || existing.age === 0) && typeof resolvedAge === "number") {
      existing.age = resolvedAge;
      changed = true;
    }
    if (!existing.address && resolvedAddress) {
      existing.address = resolvedAddress;
      changed = true;
    }
    if (!existing.contact && resolvedContact) {
      existing.contact = resolvedContact;
      changed = true;
    }
    if (!existing.bloodType && resolvedBloodType) {
      existing.bloodType = resolvedBloodType;
      changed = true;
    }

    if (!Array.isArray(existing.cases)) {
      existing.cases = [];
      changed = true;
    }

    const seen = new Set();
    existing.cases = existing.cases
      .map((c) => ({ ...c, id: normalizeCaseId(c.id) }))
      .filter((c) => {
        if (seen.has(c.id)) {
          changed = true;
          return false;
        }
        seen.add(c.id);
        return true;
      });

    const hasMappedCase = existing.cases.some((c) => c.id === mappedCase.id);
    if (!hasMappedCase) {
      const emptyOpdIndex = existing.cases.findIndex((c) => c.id === "opd" && isCaseEmpty(c));
      if (mappedCase.id !== "opd" && emptyOpdIndex >= 0) {
        existing.cases[emptyOpdIndex] = {
          ...existing.cases[emptyOpdIndex],
          id: mappedCase.id,
          label: mappedCase.label,
          name: mappedCase.name,
          isDefault: true,
        };
        changed = true;
      } else {
        existing.cases.push({
          id: mappedCase.id,
          label: mappedCase.label,
          name: mappedCase.name,
          isDefault: existing.cases.length === 0,
          records: {
            consultations: [], prescriptions: [], labResults: [], immunizations: [], referrals: [],
            sputum: [], xray: [], adherence: [], treatment: [], followup: [],
            ultrasound: [], trimester: [], maternal: [], bpMonitoring: [],
            medication: [], glucose: [], complications: [], growth: [], development: []
          }
        });
        changed = true;
      }
    }

    // Ensure the mapped case becomes the active/current case for the record
    try {
      existing.cases = normalizeCaseCollection(existing.cases, mappedCase.id);
      if (existing.category !== mappedCase.category) {
        existing.category = mappedCase.category;
        changed = true;
      }
    } catch (e) {
      // Non-fatal: keep previous state and log
      console.error('Failed to reorder/normalize cases for record sync:', e);
    }

    // If the patient has prenatal data and mapped case is prenatal, copy into case records
    try {
      const patientDoc = await Patient.findOne({ patientId });
      if (patientDoc && mappedCase.id === 'prenatal' && patientDoc.prenatalData) {
        const caseIndex = existing.cases.findIndex((c) => c.id === 'prenatal');
        if (caseIndex >= 0) {
          const prenatal = patientDoc.prenatalData;
          if (!existing.cases[caseIndex].records) existing.cases[caseIndex].records = {};
          // store full prenatal object in 'maternal' and also keep trimester metadata
          existing.cases[caseIndex].records.maternal = existing.cases[caseIndex].records.maternal || [];
          existing.cases[caseIndex].records.maternal.unshift(prenatal);
          if (prenatal.trimester) {
            existing.cases[caseIndex].records.trimester = existing.cases[caseIndex].records.trimester || [];
            existing.cases[caseIndex].records.trimester.unshift(prenatal.trimester);
          }
          existing.markModified && existing.markModified('cases');
          changed = true;
        }
      }
    } catch (e) {
      console.error('Failed to merge prenatal data into medical record cases:', e);
    }

    if (changed) {
      await existing.save();
    }

    return existing;
  }

  const newRecord = new MedicalRecord({
    patientId,
    patientName: resolvedPatientName,
    age: resolvedAge,
    sex: resolvedSex,
    category: mappedCase.category,
    address: resolvedAddress,
    contact: resolvedContact,
    bloodType: resolvedBloodType,
    lastVisit: resolvedLastVisit,
    cases: [{
      id: mappedCase.id,
      label: mappedCase.label,
      name: mappedCase.name,
      isDefault: true,
      records: {
        consultations: [], prescriptions: [], labResults: [], immunizations: [], referrals: [],
        sputum: [], xray: [], adherence: [], treatment: [], followup: [],
        ultrasound: [], trimester: [], maternal: [], bpMonitoring: [],
        medication: [], glucose: [], complications: [], growth: [], development: []
      }
    }]
  });

  // If patient prenatal data is available and mapped case is prenatal, seed the new case with that data
  try {
    const patientDoc = await Patient.findOne({ patientId });
    if (patientDoc && mappedCase.id === 'prenatal' && patientDoc.prenatalData) {
      const prenatal = patientDoc.prenatalData;
      if (Array.isArray(newRecord.cases) && newRecord.cases[0]) {
        newRecord.cases[0].records.maternal = [prenatal];
        if (prenatal.trimester) {
          newRecord.cases[0].records.trimester = [prenatal.trimester];
        }
        newRecord.category = mappedCase.category;
      }
    }
  } catch (e) {
    console.error('Failed to seed prenatal data into new medical record:', e);
  }

  return newRecord.save();
};

exports.createInitialRecord = async (req, res) => {
  try {
    const savedRecord = await ensureInitialRecord(req.body);

    console.log("Successfully created record for:", savedRecord.patientName || savedRecord.patientId);
    res.status(201).json(savedRecord);
  } catch (err) {
    console.error("Error in createInitialRecord:", err);
    res.status(400).json({ message: err.message });
  }
};

exports.ensureInitialRecord = ensureInitialRecord;

exports.getRecords = async (req, res) => {
  try {
    const { search, category, dateFrom, dateTo } = req.query;
    
    let query = {};
    
    if (search) {
      query.$or = [
        { patientName: { $regex: search, $options: 'i' } },
        { patientId: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (category && category !== 'All') {
      query.category = category;
    }
    
    if (dateFrom || dateTo) {
      query.lastVisit = {};
      if (dateFrom) query.lastVisit.$gte = dateFrom;
      if (dateTo) query.lastVisit.$lte = dateTo;
    }
    
    const records = await MedicalRecord.find(query).sort({ lastVisit: -1 });
    res.json(records.map((record) => sanitizeRecord(record)));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getRecordByPatientId = async (req, res) => {
  try {
    const record = await MedicalRecord.findOne({ patientId: req.params.patientId });
    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }
    res.json(sanitizeRecord(record));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.addRecord = async (req, res) => {
  try {
    const { patientId } = req.body;
    
    // Check if record already exists
    const existingRecord = await MedicalRecord.findOne({ patientId });
    if (existingRecord) {
      return res.status(200).json(existingRecord);
    }

    const newRecord = new MedicalRecord(req.body);
    await newRecord.save();
    res.status(201).json(newRecord);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.updateRecord = async (req, res) => {
  try {
    const updated = await MedicalRecord.findOneAndUpdate(
      { patientId: req.params.patientId },
      req.body,
      { returnDocument: 'after', runValidators: true }
    );
    if (!updated) {
      return res.status(404).json({ message: "Record not found" });
    }
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.updateCases = async (req, res) => {
  try {
    const { cases } = req.body;
    const record = await MedicalRecord.findOne({ patientId: req.params.patientId });
    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }

    const incomingCases = Array.isArray(cases) ? cases.filter(Boolean) : [cases].filter(Boolean);
    if (incomingCases.length === 0) {
      return res.status(400).json({ message: "Case data is required" });
    }

    const activeCaseInput = incomingCases[0];
    const activeCaseId = normalizeCaseId(activeCaseInput.id || activeCaseInput.label || activeCaseInput.category);

    const existingCases = Array.isArray(record.cases) ? record.cases : [];
    const existingCaseIndex = existingCases.findIndex((caseItem) => normalizeCaseId(caseItem.id) === activeCaseId);
    const existingCase = existingCaseIndex >= 0 ? existingCases[existingCaseIndex] : null;

    const mergedActiveCase = normalizeCaseEntry(
      {
        ...existingCase,
        ...activeCaseInput,
        records: Object.keys(activeCaseInput.records || {}).length > 0
          ? { ...(existingCase?.records || {}), ...activeCaseInput.records }
          : existingCase?.records,
      },
      { active: true }
    );

    const remainingCases = existingCases.filter((caseItem) => normalizeCaseId(caseItem.id) !== activeCaseId);
    record.cases = normalizeCaseCollection([mergedActiveCase, ...remainingCases], activeCaseId);
    record.category = record.cases[0]?.category || record.category;
    record.markModified("cases");

    await record.save();

    if (record.category) {
      await Patient.findOneAndUpdate(
        { patientId: req.params.patientId },
        { category: record.category },
        { returnDocument: 'before' }
      );
    }

    res.json(sanitizeRecord(record));
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.addConsultation = async (req, res) => {
  try {
    const { caseType, ...consultationData } = req.body;
    
    const record = await MedicalRecord.findOne({ patientId: req.params.patientId });
    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }
    
    const consultation = buildConsultation(consultationData);
    
    // Ensure cases array exists
    if (!record.cases) record.cases = [];
    
    const effectiveCaseType = normalizeCaseId(caseType || 'opd');
    let caseIndex = findCaseIndexById(record.cases, effectiveCaseType);
    
    if (caseIndex === -1 && effectiveCaseType !== 'opd') {
      record.cases.push({
        id: effectiveCaseType,
        label: effectiveCaseType === 'childcare' ? 'Child Care' : effectiveCaseType.toUpperCase(),
        name: effectiveCaseType === 'childcare' ? 'Child Care' : effectiveCaseType.toUpperCase(),
        isDefault: false,
        records: {
          consultations: [],
          prescriptions: [],
          labResults: [],
          immunizations: [],
          referrals: [],
          sputum: [],
          xray: [],
          adherence: [],
          treatment: [],
          followup: [],
          ultrasound: [],
          trimester: [],
          maternal: [],
          bpMonitoring: [],
          medication: [],
          glucose: [],
          complications: [],
          growth: [],
          development: []
        }
      });
      caseIndex = record.cases.length - 1;
    }

    // If case doesn't exist and we're using 'opd' (or no type specified), create it
    if (caseIndex === -1 && (effectiveCaseType === 'opd' || !caseType)) {
      record.cases.push({
        id: 'opd',
        label: 'OPD',
        name: 'General OPD',
        isDefault: true,
        records: {
          consultations: [],
          prescriptions: [],
          labResults: [],
          immunizations: [],
          referrals: []
        }
      });
      caseIndex = record.cases.length - 1;
    }

    if (caseIndex >= 0) {
      if (!record.cases[caseIndex].records) record.cases[caseIndex].records = {};
      if (!record.cases[caseIndex].records.consultations) {
        record.cases[caseIndex].records.consultations = [];
      }
      record.cases[caseIndex].records.consultations.unshift(consultation);
      record.markModified('cases');
    } else {
      // Fallback to top-level only if we can't find/create a case
      if (!record.consultations) record.consultations = [];
      record.consultations.unshift(consultation);
    }
    
    record.lastVisit = consultationData.date || new Date().toISOString().split('T')[0];
    await record.save();
    
    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.addPrescription = async (req, res) => {
  try {
    const { caseType, ...prescriptionData } = req.body;
    const record = await MedicalRecord.findOne({ patientId: req.params.patientId });
    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }
    
    const prescription = {
      id: `PRE-${Date.now()}`,
      ...prescriptionData
    };
    
    if (!record.cases) record.cases = [];
    
    const effectiveCaseType = normalizeCaseId(caseType || 'opd');
    let caseIndex = findCaseIndexById(record.cases, effectiveCaseType);
    
    if (caseIndex === -1 && (effectiveCaseType === 'opd' || !caseType)) {
      record.cases.push({
        id: 'opd',
        label: 'OPD',
        name: 'General OPD',
        isDefault: true,
        records: { consultations: [], prescriptions: [], labResults: [], immunizations: [], referrals: [] }
      });
      caseIndex = record.cases.length - 1;
    }

    if (caseIndex >= 0) {
      if (!record.cases[caseIndex].records) record.cases[caseIndex].records = {};
      if (!record.cases[caseIndex].records.prescriptions) {
        record.cases[caseIndex].records.prescriptions = [];
      }
      record.cases[caseIndex].records.prescriptions.unshift(prescription);
      record.markModified('cases');
    } else {
      if (!record.prescriptions) record.prescriptions = [];
      record.prescriptions.unshift(prescription);
    }
    
    await record.save();
    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.addLabResult = async (req, res) => {
  try {
    const { caseType, ...labData } = req.body;
    const record = await MedicalRecord.findOne({ patientId: req.params.patientId });
    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }
    
    const labResult = {
      id: `LAB-${Date.now()}`,
      ...labData
    };
    
    if (!record.cases) record.cases = [];
    
    const effectiveCaseType = normalizeCaseId(caseType || 'opd');
    let caseIndex = findCaseIndexById(record.cases, effectiveCaseType);
    
    if (caseIndex === -1 && (effectiveCaseType === 'opd' || !caseType)) {
      record.cases.push({
        id: 'opd',
        label: 'OPD',
        name: 'General OPD',
        isDefault: true,
        records: { consultations: [], prescriptions: [], labResults: [], immunizations: [], referrals: [] }
      });
      caseIndex = record.cases.length - 1;
    }

    if (caseIndex >= 0) {
      if (!record.cases[caseIndex].records) record.cases[caseIndex].records = {};
      if (!record.cases[caseIndex].records.labResults) {
        record.cases[caseIndex].records.labResults = [];
      }
      record.cases[caseIndex].records.labResults.unshift(labResult);
      record.markModified('cases');
    } else {
      if (!record.labResults) record.labResults = [];
      record.labResults.unshift(labResult);
    }
    
    await record.save();
    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.addImmunization = async (req, res) => {
  try {
    const { caseType, ...immunizationData } = req.body;
    const record = await MedicalRecord.findOne({ patientId: req.params.patientId });
    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }
    
    const immunization = {
      id: `IMM-${Date.now()}`,
      ...immunizationData
    };
    
    if (!record.cases) record.cases = [];
    
    const effectiveCaseType = normalizeCaseId(caseType || 'opd');
    let caseIndex = findCaseIndexById(record.cases, effectiveCaseType);
    
    if (caseIndex === -1 && (effectiveCaseType === 'opd' || !caseType)) {
      record.cases.push({
        id: 'opd',
        label: 'OPD',
        name: 'General OPD',
        isDefault: true,
        records: { consultations: [], prescriptions: [], labResults: [], immunizations: [], referrals: [] }
      });
      caseIndex = record.cases.length - 1;
    }

    if (caseIndex >= 0) {
      if (!record.cases[caseIndex].records) record.cases[caseIndex].records = {};
      if (!record.cases[caseIndex].records.immunizations) {
        record.cases[caseIndex].records.immunizations = [];
      }
      record.cases[caseIndex].records.immunizations.unshift(immunization);
      record.markModified('cases');
    } else {
      if (!record.immunizations) record.immunizations = [];
      record.immunizations.unshift(immunization);
    }
    
    await record.save();
    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.addReferral = async (req, res) => {
  try {
    const { caseType, ...referralData } = req.body;
    const record = await MedicalRecord.findOne({ patientId: req.params.patientId });
    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }
    
    // Create new referral object excluding any existing id from body
    const referral = {
      id: `REF-${Date.now()}`,
      date: referralData.date,
      referredTo: referralData.referredTo,
      reason: referralData.reason,
      status: referralData.status || 'Pending',
      notes: referralData.notes || ''
    };
    
    if (!record.cases) record.cases = [];
    
    const effectiveCaseType = normalizeCaseId(caseType || 'opd');
    let caseIndex = findCaseIndexById(record.cases, effectiveCaseType);
    
    if (caseIndex === -1 && (effectiveCaseType === 'opd' || !caseType)) {
      record.cases.push({
        id: 'opd',
        label: 'OPD',
        name: 'General OPD',
        isDefault: true,
        records: { consultations: [], prescriptions: [], labResults: [], immunizations: [], referrals: [] }
      });
      caseIndex = record.cases.length - 1;
    }

    if (caseIndex >= 0) {
      if (!record.cases[caseIndex].records) record.cases[caseIndex].records = {};
      if (!record.cases[caseIndex].records.referrals) {
        record.cases[caseIndex].records.referrals = [];
      }
      record.cases[caseIndex].records.referrals.unshift(referral);
      record.markModified('cases');
    } else {
      if (!record.referrals) record.referrals = [];
      record.referrals.unshift(referral);
    }
    
    await record.save();
    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteConsultation = async (req, res) => {
  try {
    const record = await MedicalRecord.findOne({ patientId: req.params.patientId });
    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }
    
    // Delete from top-level
    if (record.consultations) {
      record.consultations = record.consultations.filter(c => c.id !== req.params.consultationId && c._id?.toString() !== req.params.consultationId);
    }

    // Delete from all cases
    if (record.cases && Array.isArray(record.cases)) {
      record.cases.forEach(c => {
        if (c.records && c.records.consultations) {
          c.records.consultations = c.records.consultations.filter(con => con.id !== req.params.consultationId && con._id?.toString() !== req.params.consultationId);
        }
      });
      record.markModified('cases');
    }

    await record.save();
    res.json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deletePrescription = async (req, res) => {
  try {
    const record = await MedicalRecord.findOne({ patientId: req.params.patientId });
    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }
    
    if (record.prescriptions) {
      record.prescriptions = record.prescriptions.filter(p => p.id !== req.params.prescriptionId && p._id?.toString() !== req.params.prescriptionId);
    }

    if (record.cases && Array.isArray(record.cases)) {
      record.cases.forEach(c => {
        if (c.records && c.records.prescriptions) {
          c.records.prescriptions = c.records.prescriptions.filter(p => p.id !== req.params.prescriptionId && p._id?.toString() !== req.params.prescriptionId);
        }
      });
      record.markModified('cases');
    }

    await record.save();
    res.json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteLabResult = async (req, res) => {
  try {
    const record = await MedicalRecord.findOne({ patientId: req.params.patientId });
    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }
    
    if (record.labResults) {
      record.labResults = record.labResults.filter(l => l.id !== req.params.labResultId && l._id?.toString() !== req.params.labResultId);
    }

    if (record.cases && Array.isArray(record.cases)) {
      record.cases.forEach(c => {
        if (c.records && c.records.labResults) {
          c.records.labResults = c.records.labResults.filter(l => l.id !== req.params.labResultId && l._id?.toString() !== req.params.labResultId);
        }
      });
      record.markModified('cases');
    }

    await record.save();
    res.json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteImmunization = async (req, res) => {
  try {
    const record = await MedicalRecord.findOne({ patientId: req.params.patientId });
    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }
    
    if (record.immunizations) {
      record.immunizations = record.immunizations.filter(i => i.id !== req.params.immunizationId && i._id?.toString() !== req.params.immunizationId);
    }

    if (record.cases && Array.isArray(record.cases)) {
      record.cases.forEach(c => {
        if (c.records && c.records.immunizations) {
          c.records.immunizations = c.records.immunizations.filter(i => i.id !== req.params.immunizationId && i._id?.toString() !== req.params.immunizationId);
        }
      });
      record.markModified('cases');
    }

    await record.save();
    res.json(record);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteRecord = async (req, res) => {
  try {
    const deleted = await MedicalRecord.findOneAndDelete({ patientId: req.params.patientId });
    if (!deleted) {
      return res.status(404).json({ message: "Record not found" });
    }
    res.json({ message: "Record deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
