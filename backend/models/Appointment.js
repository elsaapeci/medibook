const mongoose = require("mongoose"); /* Koment: Përgatit vlerën mongoose që përdoret më poshtë. */

const appointmentSchema = new mongoose.Schema({ /* Koment: Përgatit vlerën appointmentSchema që përdoret më poshtë. */
  patient: { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    type: mongoose.Schema.Types.ObjectId, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    ref: "User", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    required: true /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  }, /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
  doctor: { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    type: mongoose.Schema.Types.ObjectId, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    ref: "Doctor", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    required: true /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  }, /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
  date: { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    type: String, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    required: true, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    match: /^\d{4}-\d{2}-\d{2}$/ /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  }, /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
  time: { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    type: String, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    required: true, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    match: /^([01]\d|2[0-3]):[0-5]\d$/ /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  }, /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
  status: { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    type: String, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    enum: ["pending", "confirmed", "cancelled", "rejected", "completed"], /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    default: "pending" /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  }, /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
  rejectionReason: { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    type: String, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    default: "" /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}, { timestamps: true }); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */

appointmentSchema.index( /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  { doctor: 1, date: 1, time: 1 }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  { /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    unique: true, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    partialFilterExpression: { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      status: { $in: ["pending", "confirmed"] } /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

module.exports = mongoose.model("Appointment", appointmentSchema); /* Koment: Eksporton këtë modul për përdorim në skedarë të tjerë. */
