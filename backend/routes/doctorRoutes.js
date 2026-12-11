const express = require("express"); /* Koment: Përgatit vlerën express që përdoret më poshtë. */
const router = express.Router(); /* Koment: Përgatit vlerën router që përdoret më poshtë. */

const { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    getDoctors, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    getDoctor, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    getMyProfile, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    updateMyProfile, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    getDoctorAvailability /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
} = require("../controllers/doctorController"); /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */

const { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    protect, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    doctorOnly /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
} = require("../middleware/authMiddleware"); /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */

router.get("/", getDoctors); /* Koment: Regjistron endpoint-in ose middleware-in e serverit. */
router.get("/me/profile", protect, doctorOnly, getMyProfile); /* Koment: Regjistron endpoint-in ose middleware-in e serverit. */
router.patch("/me/profile", protect, doctorOnly, updateMyProfile); /* Koment: Regjistron endpoint-in ose middleware-in e serverit. */
router.get("/:id/availability", getDoctorAvailability); /* Koment: Regjistron endpoint-in ose middleware-in e serverit. */
router.get("/:id", getDoctor); /* Koment: Regjistron endpoint-in ose middleware-in e serverit. */


module.exports = router; /* Koment: Eksporton këtë modul për përdorim në skedarë të tjerë. */
