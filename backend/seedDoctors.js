require("dotenv").config({ path: require("path").join(__dirname, ".env") }); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */

const mongoose = require("mongoose"); /* Koment: Përgatit vlerën mongoose që përdoret më poshtë. */
const Doctor = require("./models/Doctor"); /* Koment: Përgatit vlerën Doctor që përdoret më poshtë. */
const connectDB = require("./config/db"); /* Koment: Përgatit vlerën connectDB që përdoret më poshtë. */

const doctors = [ /* Koment: Përgatit vlerën doctors që përdoret më poshtë. */
    { name: "Arben Krasniqi", specialization: "Kardiologji", clinic: "MediCare", experience: 15, availableDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], workingHours: { start: "09:00", end: "15:00" } }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    { name: "Liridona Berisha", specialization: "Dermatologji", clinic: "Derma Plus", experience: 10, availableDays: ["Monday", "Tuesday", "Wednesday", "Thursday"], workingHours: { start: "10:00", end: "18:00" } }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    { name: "Besnik Gashi", specialization: "Neurologji", clinic: "NeuroMed", experience: 12, availableDays: ["Monday", "Wednesday", "Friday"], workingHours: { start: "08:00", end: "14:00" } }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    { name: "Vjollca Hoxha", specialization: "Pediatri", clinic: "Family Clinic", experience: 9, availableDays: ["Monday", "Tuesday", "Thursday", "Friday", "Saturday"], workingHours: { start: "09:00", end: "15:00" } }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    { name: "Driton Shala", specialization: "Ortopedi", clinic: "OrtoMed", experience: 14, availableDays: ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], workingHours: { start: "09:00", end: "17:00" } } /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
]; /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */

const seedDoctors = async () => { /* Koment: Përgatit pesë profilet e mjekëve dhe çaktivizon profilet e tjera. */
    try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
        await connectDB(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */

        const activeDoctorIds = []; /* Koment: Përgatit vlerën activeDoctorIds që përdoret më poshtë. */

        for (const doctor of doctors) { /* Koment: Përgatit vlerën doctor që përdoret më poshtë. */
            await Doctor.updateOne( /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
                { name: doctor.name, clinic: doctor.clinic }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
                { /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
                    $set: { isActive: true, availableDays: doctor.availableDays, workingHours: doctor.workingHours, consultationDuration: 30 }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
                    $setOnInsert: { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
                        name: doctor.name, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
                        specialization: doctor.specialization, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
                        clinic: doctor.clinic, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
                        experience: doctor.experience, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
                        description: `Konsultime profesionale në fushën e ${doctor.specialization}.`, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
                    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
                }, /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
                { upsert: true } /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            ); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

            const seededDoctor = await Doctor.findOne({ name: doctor.name, clinic: doctor.clinic }) /* Koment: Përgatit vlerën seededDoctor që përdoret më poshtë. */
                .select("_id"); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            activeDoctorIds.push(seededDoctor._id); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

        const cleanup = await Doctor.updateMany( /* Koment: Përgatit vlerën cleanup që përdoret më poshtë. */
            { _id: { $nin: activeDoctorIds } }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            { $set: { isActive: false } } /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        ); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

        console.log(`U aktivizuan 5 mjekët e MediBook; ${cleanup.modifiedCount} profile të tjera u çaktivizuan.`); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        console.error("Gabim:", error.message); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        process.exitCode = 1; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    } finally { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        await mongoose.disconnect(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

seedDoctors(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
