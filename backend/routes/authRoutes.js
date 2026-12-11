const express = require("express"); /* Koment: Përgatit vlerën express që përdoret më poshtë. */
const router = express.Router(); /* Koment: Përgatit vlerën router që përdoret më poshtë. */

const { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    register, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    login, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    getMe, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    updateMe /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
} = require("../controllers/authController"); /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */

const { protect } = require("../middleware/authMiddleware"); /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */

router.post("/register", register); /* Koment: Regjistron endpoint-in ose middleware-in e serverit. */
router.post("/login", login); /* Koment: Regjistron endpoint-in ose middleware-in e serverit. */
router.get("/me", protect, getMe); /* Koment: Regjistron endpoint-in ose middleware-in e serverit. */
router.patch("/me", protect, updateMe); /* Koment: Regjistron endpoint-in ose middleware-in e serverit. */

module.exports = router; /* Koment: Eksporton këtë modul për përdorim në skedarë të tjerë. */
