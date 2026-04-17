const mongoose = require("mongoose");

const ConsultationSchema = new mongoose.Schema({
  date: String,
  chiefComplaint: String,
  diagnosis: String,
  treatment: String,
  notes: String,
  bloodPressure: String,
  temperature: String,
  weight: String
});

const PrescriptionSchema = new mongoose.Schema({
  medicine: String,
  dosage: String,
  frequency: String,
  duration: String,
  datePrescribed: String,
  notes: String
});

const LabResultSchema = new mongoose.Schema({
  testName: String,
  result: String,
  normalRange: String,
  dateOfTest: String,
  remarks: String,
  notes: String
});

const ImmunizationSchema = new mongoose.Schema({
  vaccineName: String,
  dateGiven: String,
  nextDueDate: String,
  notes: String
});

const ReferralSchema = new mongoose.Schema({
  referredTo: String,
  reason: String,
  date: String,
  status: String
});

const CaseRecordsSchema = new mongoose.Schema({
  consultations: [ConsultationSchema],
  prescriptions: [PrescriptionSchema],
  labResults: [LabResultSchema],
  immunizations: [ImmunizationSchema],
  referrals: [ReferralSchema],
  sputum: [mongoose.Schema.Types.Mixed],
  xray: [mongoose.Schema.Types.Mixed],
  adherence: [mongoose.Schema.Types.Mixed],
  treatment: [mongoose.Schema.Types.Mixed],
  followup: [mongoose.Schema.Types.Mixed],
  ultrasound: [mongoose.Schema.Types.Mixed],
  trimester: [mongoose.Schema.Types.Mixed],
  maternal: [mongoose.Schema.Types.Mixed],
  bpMonitoring: [mongoose.Schema.Types.Mixed],
  medication: [mongoose.Schema.Types.Mixed],
  glucose: [mongoose.Schema.Types.Mixed],
  complications: [mongoose.Schema.Types.Mixed],
  growth: [mongoose.Schema.Types.Mixed],
  development: [mongoose.Schema.Types.Mixed]
}, { _id: false });

const CaseSchema = new mongoose.Schema({
  id: { type: String, required: true },
  label: String,
  name: String,
  isDefault: { type: Boolean, default: false },
  dateCreated: String,
  records: CaseRecordsSchema
}, { _id: false });

const RecordSchema = new mongoose.Schema({
  patientId: { type: String, required: true },
  patientName: String,
  patientAvatar: String,
  age: Number,
  sex: String,
  bloodType: String,
  address: String,
  contact: String,
  category: { type: String, enum: ['OPD', 'Prenatal', 'Pediatric', 'Senior', 'Emergency'], default: 'OPD' },
  lastVisit: String,
  knownConditions: String,
  allergies: String,
  consultations: [ConsultationSchema],
  prescriptions: [PrescriptionSchema],
  labResults: [LabResultSchema],
  immunizations: [ImmunizationSchema],
  referrals: [ReferralSchema],
  cases: [CaseSchema]
}, { timestamps: true });

module.exports = mongoose.model("MedicalRecord", RecordSchema);
