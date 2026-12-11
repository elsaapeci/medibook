const mongoose = require("mongoose"); /* Koment: Përgatit vlerën mongoose që përdoret më poshtë. */
const bcrypt = require("bcryptjs"); /* Koment: Përgatit vlerën bcrypt që përdoret më poshtë. */

const userSchema = new mongoose.Schema({ /* Koment: Përgatit vlerën userSchema që përdoret më poshtë. */
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  email: { type: String, required: true, unique: true, lowercase: true, trim: true }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  password: { type: String, required: true, minlength: 3, select: false }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  role: { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    type: String, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    enum: ["patient", "doctor"], /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    default: "patient" /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  }, /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
  isActive: { type: Boolean, default: true } /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
}, { timestamps: true }); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */

userSchema.pre("save", async function () { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  if (!this.isModified("password")) return; /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
  this.password = await bcrypt.hash(this.password, 12); /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
}); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

userSchema.methods.comparePassword = async function (password) { /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  return bcrypt.compare(password, this.password); /* Koment: Kthen rezultatin e llogaritur nga funksioni. */
}; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

module.exports = mongoose.model("User", userSchema); /* Koment: Eksporton këtë modul për përdorim në skedarë të tjerë. */
