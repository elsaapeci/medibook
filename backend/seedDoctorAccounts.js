require("dotenv").config({ path: require("path").join(__dirname, ".env") }); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */

const mongoose = require("mongoose"); /* Koment: Përgatit vlerën mongoose që përdoret më poshtë. */
const crypto = require("crypto"); /* Koment: Përgatit vlerën crypto që përdoret më poshtë. */
const readline = require("readline/promises"); /* Koment: Përgatit vlerën readline që përdoret më poshtë. */
const { stdin, stdout } = require("process"); /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
const User = require("./models/User"); /* Koment: Përgatit vlerën User që përdoret më poshtë. */
const Doctor = require("./models/Doctor"); /* Koment: Përgatit vlerën Doctor që përdoret më poshtë. */
const connectDB = require("./config/db"); /* Koment: Përgatit vlerën connectDB që përdoret më poshtë. */

const slugify = value => value /* Koment: Përgatit vlerën slugify që përdoret më poshtë. */
  .normalize("NFD") /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  .replace(/[\u0300-\u036f]/g, "") /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  .toLowerCase() /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  .replace(/[^a-z0-9]+/g, ".") /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  .replace(/^\.+|\.+$/g, ""); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */

async function seedDoctorAccounts() { /* Koment: Përgatit llogaritë që përdorin mjekët për kyçje. */
  try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
    await connectDB(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */

    let resetPassword = ""; /* Koment: Përgatit vlerën resetPassword që përdoret më poshtë. */
    if (process.argv.includes("--reset-password")) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      const prompt = readline.createInterface({ input: stdin, output: stdout }); /* Koment: Përgatit vlerën prompt që përdoret më poshtë. */
      try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
        resetPassword = await prompt.question("Fjalëkalimi i ri për llogaritë e mjekëve (min. 8 karaktere): "); /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
      } finally { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        prompt.close(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
      if (resetPassword.length < 8) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
        throw new Error("Fjalëkalimi duhet të ketë së paku 8 karaktere."); /* Koment: Ngre gabim që të kapet nga blloku thirrës. */
      } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    const doctors = await Doctor.find({ isActive: true }).sort({ name: 1 }); /* Koment: Përgatit vlerën doctors që përdoret më poshtë. */

    console.log("\n===== LLOGARITË E MJEKËVE MEDIBOOK =====\n"); /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */

    for (const doctor of doctors) { /* Koment: Përgatit vlerën doctor që përdoret më poshtë. */
      const nameParts = doctor.name.trim().split(/\s+/); /* Koment: Përgatit vlerën nameParts që përdoret më poshtë. */
      const email = `${slugify(nameParts[0])}.${slugify(nameParts[nameParts.length - 1])}@medibook.com`; /* Koment: Përgatit vlerën email që përdoret më poshtë. */
      const legacyEmail = `doctor.${slugify(doctor.name)}@medibook.local`; /* Koment: Përgatit vlerën legacyEmail që përdoret më poshtë. */

      let user = await User.findOne({ email }); /* Koment: Përgatit vlerën user që përdoret më poshtë. */
      const legacyUser = await User.findOne({ email: legacyEmail }); /* Koment: Përgatit vlerën legacyUser që përdoret më poshtë. */

      if (user && user.role !== "doctor") { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
        console.log(`KONFLIKT: ${email} ekziston me rol tjetër. Nuk u ndryshua.\n`); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        continue; /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
      if (user && legacyUser && user._id.toString() !== legacyUser._id.toString()) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
        console.log(`KONFLIKT: Ekzistojnë dy llogari për ${doctor.name}. Nuk u ndryshua.\n`); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        continue; /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
      if (!user) user = legacyUser; /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      if (user && user.role !== "doctor") { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
        console.log(`KONFLIKT: ${user.email} ekziston me rol tjetër. Nuk u ndryshua.\n`); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        continue; /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

      if (!user) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
        const password = resetPassword || crypto.randomBytes(9).toString("base64url"); /* Koment: Përgatit vlerën password që përdoret më poshtë. */

        user = await User.create({ /* Koment: Krijon dokument të ri në MongoDB. */
          name: doctor.name, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
          email, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
          password, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
          role: "doctor" /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

        console.log(`Mjeku: ${doctor.name}`); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        console.log(`Email: ${email}`); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        console.log(`Fjalëkalimi fillestar: ${password}\n`); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      } else { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        if (user.email !== email) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
          user.email = email; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
          await user.save(); /* Koment: Ruan ndryshimet e dokumentit në MongoDB. */
          console.log(`Emaili u përditësua: ${email}`); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
        if (resetPassword) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
          user.password = resetPassword; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
          await user.save(); /* Koment: Ruan ndryshimet e dokumentit në MongoDB. */
          console.log(`Fjalëkalimi u rivendos: ${email}`); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

        if (!resetPassword) console.log(`Llogaria ekziston: ${email}`); /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

      const linkedDoctor = await Doctor.findOne({ user: user._id }); /* Koment: Përgatit vlerën linkedDoctor që përdoret më poshtë. */

      if (linkedDoctor && linkedDoctor._id.toString() !== doctor._id.toString()) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
        console.log(`KONFLIKT: Llogaria është lidhur me profilin ${linkedDoctor.name}.\n`); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        continue; /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

      doctor.user = user._id; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
      await doctor.save(); /* Koment: Ruan ndryshimet e dokumentit në MongoDB. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    console.log("\nPërfundoi kontrollimi i llogarive të mjekëve."); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    console.log("Kyçu nga formulari i zakonshëm i MediBook me emailin dhe fjalëkalimin e mjekut."); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    console.error("Gabim gjatë krijimit të llogarive:", error); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    process.exitCode = 1; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  } finally { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    await mongoose.disconnect(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
} /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

seedDoctorAccounts(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
