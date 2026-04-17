const MedicalRecord = require("../models/record");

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

// Case management
exports.addCase = async (req, res) => {
  try {
    console.log("Adding case - patientId:", req.params.patientId, "body:", req.body);
    
    let record = await MedicalRecord.findOne({ patientId: req.params.patientId });
    
    if (!record) {
      console.log("Record not found, creating new one");
      record = new MedicalRecord({
        patientId: req.params.patientId,
        patientName: req.body.patientName || 'Unknown',
        cases: []
      });
    }
    
    const newCase = {
      id: req.body.id,
      label: req.body.label,
      name: req.body.name,
      isDefault: req.body.isDefault || false,
      dateCreated: new Date().toISOString(),
      records: {
        consultations: [],
        prescriptions: [],
        labResults: [],
        immunizations: [],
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
    };
    
    console.log("New case to add:", newCase);
    
    if (!record.cases) {
      record.cases = [];
    }
    
    record.cases.push(newCase);
    await record.save();
    
    console.log("Case added successfully");
    res.json(record);
  } catch (err) {
    console.error("Error adding case:", err);
    res.status(400).json({ message: err.message, stack: err.stack });
  }
};

exports.updateCase = async (req, res) => {
  try {
    const record = await MedicalRecord.findOne({ patientId: req.params.patientId });
    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }
    
    const caseIndex = record.cases.findIndex(c => c.id === req.params.caseId);
    if (caseIndex === -1) {
      return res.status(404).json({ message: "Case not found" });
    }
    
    record.cases[caseIndex] = { ...record.cases[caseIndex], ...req.body };
    await record.save();
    res.json(record);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.deleteCase = async (req, res) => {
  try {
    const record = await MedicalRecord.findOne({ patientId: req.params.patientId });
    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }
    
    record.cases = record.cases.filter(c => c.id !== req.params.caseId);
    await record.save();
    res.json(record);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.addConsultation = async (req, res) => {
  try {
    const record = await MedicalRecord.findOne({ patientId: req.params.patientId });
    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }
    
    const consultation = {
      id: `CON-${Date.now()}`,
      ...req.body
    };
    
    record.consultations.unshift(consultation);
    record.lastVisit = req.body.date || new Date().toISOString().split('T')[0];
    await record.save();
    
    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Add consultation to specific case
exports.addConsultationToCase = async (req, res) => {
  try {
    const record = await MedicalRecord.findOne({ patientId: req.params.patientId });
    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }
    
    const caseItem = record.cases.find(c => c.id === req.params.caseId);
    if (!caseItem) {
      return res.status(404).json({ message: "Case not found" });
    }
    
    const consultation = {
      id: `CON-${Date.now()}`,
      ...req.body
    };
    
    if (!caseItem.records) caseItem.records = {};
    if (!caseItem.records.consultations) caseItem.records.consultations = [];
    caseItem.records.consultations.unshift(consultation);
    
    record.lastVisit = req.body.date || new Date().toISOString().split('T')[0];
    await record.save();
    
    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Add prescription to specific case
exports.addPrescriptionToCase = async (req, res) => {
  try {
    const record = await MedicalRecord.findOne({ patientId: req.params.patientId });
    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }
    
    const caseItem = record.cases.find(c => c.id === req.params.caseId);
    if (!caseItem) {
      return res.status(404).json({ message: "Case not found" });
    }
    
    const prescription = {
      id: `PRE-${Date.now()}`,
      ...req.body
    };
    
    if (!caseItem.records) caseItem.records = {};
    if (!caseItem.records.prescriptions) caseItem.records.prescriptions = [];
    caseItem.records.prescriptions.unshift(prescription);
    
    await record.save();
    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Add lab result to specific case
exports.addLabResultToCase = async (req, res) => {
  try {
    const record = await MedicalRecord.findOne({ patientId: req.params.patientId });
    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }
    
    const caseItem = record.cases.find(c => c.id === req.params.caseId);
    if (!caseItem) {
      return res.status(404).json({ message: "Case not found" });
    }
    
    const labResult = {
      id: `LAB-${Date.now()}`,
      ...req.body
    };
    
    if (!caseItem.records) caseItem.records = {};
    if (!caseItem.records.labResults) caseItem.records.labResults = [];
    caseItem.records.labResults.unshift(labResult);
    
    await record.save();
    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Add immunization to specific case
exports.addImmunizationToCase = async (req, res) => {
  try {
    const record = await MedicalRecord.findOne({ patientId: req.params.patientId });
    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }
    
    const caseItem = record.cases.find(c => c.id === req.params.caseId);
    if (!caseItem) {
      return res.status(404).json({ message: "Case not found" });
    }
    
    const immunization = {
      id: `IMM-${Date.now()}`,
      ...req.body
    };
    
    if (!caseItem.records) caseItem.records = {};
    if (!caseItem.records.immunizations) caseItem.records.immunizations = [];
    caseItem.records.immunizations.unshift(immunization);
    
    await record.save();
    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.addPrescription = async (req, res) => {
  try {
    const record = await MedicalRecord.findOne({ patientId: req.params.patientId });
    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }
    
    const prescription = {
      id: `PRE-${Date.now()}`,
      ...req.body
    };
    
    record.prescriptions.unshift(prescription);
    await record.save();
    
    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.addLabResult = async (req, res) => {
  try {
    const record = await MedicalRecord.findOne({ patientId: req.params.patientId });
    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }
    
    const labResult = {
      id: `LAB-${Date.now()}`,
      ...req.body
    };
    
    record.labResults.unshift(labResult);
    await record.save();
    
    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.addImmunization = async (req, res) => {
  try {
    const record = await MedicalRecord.findOne({ patientId: req.params.patientId });
    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }
    
    const immunization = {
      id: `IMM-${Date.now()}`,
      ...req.body
    };
    
    record.immunizations.unshift(immunization);
    await record.save();
    
    res.status(201).json(record);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.addReferral = async (req, res) => {
  try {
    const record = await MedicalRecord.findOne({ patientId: req.params.patientId });
    if (!record) {
      return res.status(404).json({ message: "Record not found" });
    }
    
    const referral = {
      id: `REF-${Date.now()}`,
      ...req.body
    };
    
    record.referrals.unshift(referral);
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
    
    record.consultations = record.consultations.filter(c => c.id !== req.params.consultationId);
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
    
    record.prescriptions = record.prescriptions.filter(p => p.id !== req.params.prescriptionId);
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
    
    record.labResults = record.labResults.filter(l => l.id !== req.params.labResultId);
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
    
    record.immunizations = record.immunizations.filter(i => i.id !== req.params.immunizationId);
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
