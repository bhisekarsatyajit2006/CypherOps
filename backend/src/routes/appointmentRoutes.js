const express = require("express");
const router = express.Router();

const {
  bookAppointment,
  getDoctorAppointments,
  completeAppointment,
  allocateBed,
} = require("../controllers/appointmentController");

/**
 * @route   POST /api/appointment/book
 * @desc    Book new appointment
 */
router.post("/book", bookAppointment);

/**
 * @route   GET /api/appointment/doctor/:doctorId
 * @desc    Get all waiting appointments for a doctor
 */
router.get("/doctor/:doctorId", getDoctorAppointments);

/**
 * @route   POST /api/appointment/complete
 * @desc    Mark appointment as completed (used for moving average logic)
 */
router.post("/complete", completeAppointment);

/**
 * @route   POST /api/appointment/allocate-bed
 * @desc    Allocate hospital bed using AI priority scoring
 */
router.post("/allocate-bed", allocateBed);

module.exports = router;