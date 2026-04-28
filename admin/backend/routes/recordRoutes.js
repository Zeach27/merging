const express = require("express");
const router = express.Router();
const recordController = require("../controllers/recordController");

router.get("/", recordController.getRecords);
router.post("/create-initial", recordController.createInitialRecord);
router.get("/:patientId", recordController.getRecordByPatientId);
router.post("/add", recordController.addRecord);
router.put("/:patientId", recordController.updateRecord);
router.put("/:patientId/cases", recordController.updateCases);

router.post("/:patientId/consultations", recordController.addConsultation);
router.post("/:patientId/prescriptions", recordController.addPrescription);
router.post("/:patientId/lab-results", recordController.addLabResult);
router.post("/:patientId/immunizations", recordController.addImmunization);
router.post("/:patientId/referrals", recordController.addReferral);

router.delete("/:patientId/consultations/:consultationId", recordController.deleteConsultation);
router.delete("/:patientId/prescriptions/:prescriptionId", recordController.deletePrescription);
router.delete("/:patientId/lab-results/:labResultId", recordController.deleteLabResult);
router.delete("/:patientId/immunizations/:immunizationId", recordController.deleteImmunization);

router.delete("/:patientId", recordController.deleteRecord);

module.exports = router;
