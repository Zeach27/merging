const express = require("express");
const router = express.Router();
const recordController = require("../controllers/recordController");

router.get("/", recordController.getRecords);
router.get("/:patientId", recordController.getRecordByPatientId);
router.post("/add", recordController.addRecord);
router.put("/:patientId", recordController.updateRecord);

// Case management
router.post("/:patientId/cases", recordController.addCase);
router.put("/:patientId/cases/:caseId", recordController.updateCase);
router.delete("/:patientId/cases/:caseId", recordController.deleteCase);

// Records per case (specify caseId in body)
router.post("/:patientId/consultations", recordController.addConsultation);
router.post("/:patientId/prescriptions", recordController.addPrescription);
router.post("/:patientId/lab-results", recordController.addLabResult);
router.post("/:patientId/immunizations", recordController.addImmunization);
router.post("/:patientId/referrals", recordController.addReferral);

// Records for specific case
router.post("/:patientId/cases/:caseId/consultations", recordController.addConsultationToCase);
router.post("/:patientId/cases/:caseId/prescriptions", recordController.addPrescriptionToCase);
router.post("/:patientId/cases/:caseId/lab-results", recordController.addLabResultToCase);
router.post("/:patientId/cases/:caseId/immunizations", recordController.addImmunizationToCase);

router.delete("/:patientId/consultations/:consultationId", recordController.deleteConsultation);
router.delete("/:patientId/prescriptions/:prescriptionId", recordController.deletePrescription);
router.delete("/:patientId/lab-results/:labResultId", recordController.deleteLabResult);
router.delete("/:patientId/immunizations/:immunizationId", recordController.deleteImmunization);

router.delete("/:patientId", recordController.deleteRecord);

module.exports = router;
