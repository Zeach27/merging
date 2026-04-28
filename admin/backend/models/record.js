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

const RecordSchema = new mongoose.Schema({
  patientId: { type: String, required: true, unique: true },
  patientName: String,
  patientAvatar: String,
  age: Number,
  sex: String,
  bloodType: String,
  address: String,
  contact: String,
  category: { type: String, default: 'OPD' },
  lastVisit: String,
  knownConditions: String,
  allergies: String,
  cases: { type: [mongoose.Schema.Types.Mixed], default: [] },
  consultations: [ConsultationSchema],
  prescriptions: [PrescriptionSchema],
  labResults: [LabResultSchema],
  immunizations: [ImmunizationSchema],
  referrals: [ReferralSchema]
}, { timestamps: true });

module.exports = mongoose.model("MedicalRecord", RecordSchema);
