const MedicalRecord = require("../models/record");
const Patient = require("../models/patient");

const normalizeCaseId = (rawId) => {
  const value = (rawId || "opd").toString().trim().toLowerCase();
  if (value === "tb dots" || value === "tb-dots" || value === "tuberculosis") return "tb";
  if (value === "pediatric" || value === "child care") return "childcare";
  if (value === "immunization") return "vaccination";
  if (value === "family planning") return "familyplanning";
  if (value === "general" || value === "general opd") return "opd";
  return value;
};

const isCaseEmpty = (caseItem) => {
  const records = caseItem?.records || {};
  return Object.values(records).every((value) => !Array.isArray(value) || value.length === 0);
};

const findCaseIndexById = (cases = [], caseId) => {
  const normalizedTarget = normalizeCaseId(caseId);
  return cases.findIndex((c) => normalizeCaseId(c.id) === normalizedTarget);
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

exports.createInitialRecord = async (req, res) => {
  try {
    const { patientId, patientName, age, sex, category, address, contact, bloodType, lastVisit } = req.body;

    if (!patientId) {
      return res.status(400).json({ message: "patientId is required" });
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

    console.log("Creating initial record for:", resolvedPatientName || patientId, "Category:", mappedCase.category);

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

      if (changed) {
        await existing.save();
      }

      return res.status(200).json(existing);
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

    const savedRecord = await newRecord.save();
    console.log("Successfully created record for:", savedRecord.patientName || savedRecord.patientId);
    res.status(201).json(savedRecord);
  } catch (err) {
    console.error("Error in createInitialRecord:", err);
    res.status(400).json({ message: err.message });
  }
};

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
    res.json(records);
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
    res.json(record);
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
      { new: true, runValidators: true }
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
    
    if (!record.cases) {
      record.cases = [];
    }
    
    const existingCaseIndex = record.cases.findIndex(c => c.id === cases.id);
    if (existingCaseIndex >= 0) {
      record.cases[existingCaseIndex] = cases;
    } else {
      record.cases.push(cases);
    }
    
    await record.save();
    res.json(record);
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
    
    const consultation = {
      id: `CON-${Date.now()}`,
      ...consultationData
    };
    
    // Ensure cases array exists
    if (!record.cases) record.cases = [];
    
    const effectiveCaseType = normalizeCaseId(caseType || 'opd');
    let caseIndex = findCaseIndexById(record.cases, effectiveCaseType);
    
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
