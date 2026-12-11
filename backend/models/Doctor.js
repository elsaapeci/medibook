const mongoose = require("mongoose"); /* Koment: Përgatit vlerën mongoose që përdoret më poshtë. */

const doctorSchema = new mongoose.Schema({ /* Koment: Përgatit vlerën doctorSchema që përdoret më poshtë. */
  name: { type: String, required: true, trim: true }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  specialization: { type: String, required: true, trim: true }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  clinic: { type: String, required: true, trim: true }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  description: { type: String, default: "" }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  experience: { type: Number, default: 0, min: 0 }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  availableDays: { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    type: [String], /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    default: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  }, /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
  workingHours: { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    start: { type: String, default: "09:00" }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    end: { type: String, default: "17:00" } /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  }, /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
  consultationDuration: { type: Number, enum: [15, 30, 45, 60], default: 30 }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  blockedSlots: { type: [new mongoose.Schema({ /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    date: { type: String, required: true }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    time: { type: String, required: true } /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  }, { _id: false })], default: [] }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  imageUrl: { type: String, default: "" }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  isActive: { type: Boolean, default: true }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  user: { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    type: mongoose.Schema.Types.ObjectId, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    ref: "User", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    unique: true, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    sparse: true /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}, { timestamps: true }); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */

module.exports = mongoose.model("Doctor", doctorSchema); /* Koment: Eksporton këtë modul për përdorim në skedarë të tjerë. */
