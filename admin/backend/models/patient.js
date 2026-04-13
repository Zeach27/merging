const mongoose = require("mongoose");

const MedicalConditionSchema = new mongoose.Schema({
    condition: { type: String },
    diagnosedDate: Date,
    notes: String,
    status: { type: String, enum: ['Active', 'Resolved', 'Ongoing'], default: 'Active' }
}, { _id: true });

const AllergySchema = new mongoose.Schema({
    allergen: { type: String },
    reaction: String,
    severity: { type: String, enum: ['Mild', 'Moderate', 'Severe'], default: 'Moderate' }
}, { _id: true });

const SurgerySchema = new mongoose.Schema({
    procedure: { type: String },
    date: Date,
    hospital: String,
    notes: String
}, { _id: true });

const MedicationSchema = new mongoose.Schema({
    name: { type: String },
    dosage: String,
    frequency: String,
    startDate: Date,
    endDate: Date,
    prescribedBy: String,
    status: { type: String, enum: ['Active', 'Discontinued'], default: 'Active' }
}, { _id: true });

const PatientSchema = new mongoose.Schema({
    patientId: { type: String, unique: true },
    name: { type: String, required: true },
    birthdate: Date,
    age: Number,
    gender: { type: String, enum: ['Male', 'Female', 'Other'] },
    civilStatus: { type: String, enum: ['Single', 'Married', 'Widowed', 'Separated'], default: 'Single' },
    address: String,
    barangay: String,
    purok: String,
    contact: String,
    category: String,
    bp: String,
    bloodSugar: String,
    weight: String,
    height: String,
    lastVisit: Date,
    emergencyContact: {
        name: String,
        relation: String,
        phone: String
    },
    bloodType: { type: String, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'], default: 'Unknown' },
    medicalHistory: [MedicalConditionSchema],
    allergies: [AllergySchema],
    surgeries: [SurgerySchema],
    medications: [MedicationSchema],
    status: { type: String, enum: ['Active', 'Inactive', 'Transferred', 'Deceased'], default: 'Active' }
}, { timestamps: true });

module.exports = mongoose.model("Patient", PatientSchema);