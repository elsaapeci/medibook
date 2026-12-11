const express = require("express"); /* Koment: Përgatit vlerën express që përdoret më poshtë. */
const router = express.Router(); /* Koment: Përgatit vlerën router që përdoret më poshtë. */

const { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  createAppointment, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  getMyAppointments, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  cancelAppointment, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  getDoctorAppointments, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  doctorRespondToAppointment /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
} = require("../controllers/appointmentController"); /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */

const { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  protect, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  doctorOnly /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
} = require("../middleware/authMiddleware"); /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */

router.post("/", protect, createAppointment); /* Koment: Regjistron endpoint-in ose middleware-in e serverit. */
router.get("/my", protect, getMyAppointments); /* Koment: Regjistron endpoint-in ose middleware-in e serverit. */
router.patch("/:id/cancel", protect, cancelAppointment); /* Koment: Regjistron endpoint-in ose middleware-in e serverit. */

// Rrugët e mjekut
router.get("/doctor/my", protect, doctorOnly, getDoctorAppointments); /* Koment: Regjistron endpoint-in ose middleware-in e serverit. */
router.patch("/:id/doctor-response", protect, doctorOnly, doctorRespondToAppointment); /* Koment: Regjistron endpoint-in ose middleware-in e serverit. */


module.exports = router; /* Koment: Eksporton këtë modul për përdorim në skedarë të tjerë. */
