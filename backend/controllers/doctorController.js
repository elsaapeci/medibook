
const Doctor = require("../models/Doctor"); /* Koment: Përgatit vlerën Doctor që përdoret më poshtë. */
const Appointment = require("../models/Appointment"); /* Koment: Përgatit vlerën Appointment që përdoret më poshtë. */
const User = require("../models/User"); /* Koment: Përgatit vlerën User që përdoret më poshtë. */

const canonicalDay = value => { /* Koment: Përgatit vlerën canonicalDay që përdoret më poshtë. */
    const normalized = String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); /* Koment: Përgatit vlerën normalized që përdoret më poshtë. */
    const days = { /* Koment: Përgatit vlerën days që përdoret më poshtë. */
        monday: "Monday", "e hene": "Monday", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        tuesday: "Tuesday", "e marte": "Tuesday", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        wednesday: "Wednesday", "e merkure": "Wednesday", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        thursday: "Thursday", "e enjte": "Thursday", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        friday: "Friday", "e premte": "Friday", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        saturday: "Saturday", "e shtune": "Saturday", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        sunday: "Sunday", "e diel": "Sunday" /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    }; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    return days[normalized] || ""; /* Koment: Kthen rezultatin e llogaritur nga funksioni. */
}; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

const timeToMinutes = value => { /* Koment: Përgatit vlerën timeToMinutes që përdoret më poshtë. */
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value || "")) return null; /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
    const [hours, minutes] = value.split(":").map(Number); /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    return hours * 60 + minutes; /* Koment: Kthen rezultatin e llogaritur nga funksioni. */
}; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

exports.getDoctors = async (req, res) => { /* Koment: Ekspozon këtë funksion nga kontrolluesi. */
    try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
        const { specialization, search } = req.query; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */

        const filter = { isActive: true }; /* Koment: Përgatit vlerën filter që përdoret më poshtë. */

        if (specialization) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
            filter.specialization = specialization; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
        } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

        if (search) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
            filter.$or = [ /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
                { name: { $regex: search, $options: "i" } }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
                { specialization: { $regex: search, $options: "i" } }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
                { clinic: { $regex: search, $options: "i" } } /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            ]; /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

        const doctors = await Doctor.find(filter).sort({ name: 1 }); /* Koment: Përgatit vlerën doctors që përdoret më poshtë. */

        res.json({ /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            count: doctors.length, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            doctors /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        console.error("Gabim gjatë marrjes së mjekëve:", error.message); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */

        res.status(500).json({ /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            message: "Nuk mund të shfaqen mjekët. Ju lutemi provoni përsëri." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

exports.getDoctor = async (req, res) => { /* Koment: Ekspozon këtë funksion nga kontrolluesi. */
    try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
        const doctor = await Doctor.findOne({ /* Koment: Përgatit vlerën doctor që përdoret më poshtë. */
            _id: req.params.id, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            isActive: true /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

        if (!doctor) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
            return res.status(404).json({ /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
                message: "Mjeku nuk u gjet." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
        } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

        res.json({ doctor }); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        res.status(400).json({ /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            message: "Identifikuesi i mjekut nuk është valid." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

exports.getMyProfile = async (req, res) => { /* Koment: Ekspozon këtë funksion nga kontrolluesi. */
    res.json({ doctor: req.doctor }); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
}; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

exports.updateMyProfile = async (req, res) => { /* Koment: Ekspozon këtë funksion nga kontrolluesi. */
    try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
        const allowedFields = ["name", "specialization", "clinic", "description", "experience", "imageUrl"]; /* Koment: Përgatit vlerën allowedFields që përdoret më poshtë. */
        for (const field of allowedFields) { /* Koment: Përgatit vlerën field që përdoret më poshtë. */
            if (req.body[field] !== undefined) req.doctor[field] = req.body[field]; /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
        } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

        if (req.body.availableDays !== undefined) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
            if (!Array.isArray(req.body.availableDays)) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
                return res.status(400).json({ message: "Zgjedh ditët e disponueshme." }); /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
            } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
            req.doctor.availableDays = [...new Set(req.body.availableDays.map(canonicalDay).filter(Boolean))]; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
        } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

        if (req.body.workingHours !== undefined) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
            const start = timeToMinutes(req.body.workingHours?.start); /* Koment: Përgatit vlerën start që përdoret më poshtë. */
            const end = timeToMinutes(req.body.workingHours?.end); /* Koment: Përgatit vlerën end që përdoret më poshtë. */
            if (start === null || end === null || start >= end) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
                return res.status(400).json({ message: "Orari ditor nuk është valid." }); /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
            } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
            req.doctor.workingHours = req.body.workingHours; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
        } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

        if (req.body.consultationDuration !== undefined) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
            const duration = Number(req.body.consultationDuration); /* Koment: Përgatit vlerën duration që përdoret më poshtë. */
            if (![15, 30, 45, 60].includes(duration)) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
                return res.status(400).json({ message: "Kohëzgjatja e konsultimit nuk është valide." }); /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
            } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
            req.doctor.consultationDuration = duration; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
        } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

        if (req.body.blockedSlots !== undefined) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
            if (!Array.isArray(req.body.blockedSlots) || req.body.blockedSlots.some(slot => /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
                !/^\d{4}-\d{2}-\d{2}$/.test(slot.date || "") || timeToMinutes(slot.time) === null /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
            )) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
                return res.status(400).json({ message: "Orari i bllokuar nuk është valid." }); /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
            } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
            req.doctor.blockedSlots = req.body.blockedSlots; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
        } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

        await req.doctor.save(); /* Koment: Ruan ndryshimet e dokumentit në MongoDB. */

        if (typeof req.body.name === "string" && req.body.name.trim()) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
            req.user.name = req.body.name.trim(); /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
            await req.user.save(); /* Koment: Ruan ndryshimet e dokumentit në MongoDB. */
        } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

        res.json({ message: "Profili u ruajt me sukses.", doctor: req.doctor }); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        res.status(400).json({ message: "Profili nuk mund të ruhet. Kontrollo të dhënat." }); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

exports.getDoctorAvailability = async (req, res) => { /* Koment: Ekspozon këtë funksion nga kontrolluesi. */
    try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
        const { date } = req.query; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "")) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
            return res.status(400).json({ message: "Zgjedh një datë valide." }); /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
        } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
        const day = new Date(date + "T00:00:00.000Z").toLocaleDateString("en-US", { /* Koment: Përgatit vlerën day që përdoret më poshtë. */
            weekday: "long", timeZone: "UTC" /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
        const doctor = await Doctor.findOne({ _id: req.params.id, isActive: true }); /* Koment: Përgatit vlerën doctor që përdoret më poshtë. */
        if (!doctor) return res.status(404).json({ message: "Mjeku nuk u gjet." }); /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
        const availableDays = (doctor.availableDays || []).map(canonicalDay).filter(Boolean); /* Koment: Përgatit vlerën availableDays që përdoret më poshtë. */
        if (!availableDays.includes(day)) return res.json({ date, slots: [], dayAvailable: false, availableDays, workingHours: doctor.workingHours, consultationDuration: doctor.consultationDuration || 30 }); /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */

        const start = timeToMinutes(doctor.workingHours?.start || "09:00"); /* Koment: Përgatit vlerën start që përdoret më poshtë. */
        const end = timeToMinutes(doctor.workingHours?.end || "17:00"); /* Koment: Përgatit vlerën end që përdoret më poshtë. */
        const duration = doctor.consultationDuration || 30; /* Koment: Përgatit vlerën duration që përdoret më poshtë. */
        if (start === null || end === null || start >= end) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
            return res.json({ date, slots: [] }); /* Koment: Dërgon përgjigjen JSON te klienti. */
        } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

        const booked = await Appointment.find({ /* Koment: Përgatit vlerën booked që përdoret më poshtë. */
            doctor: doctor._id, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            date, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            status: { $in: ["pending", "confirmed"] } /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        }).select("time"); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        const blocked = new Set((doctor.blockedSlots || []) /* Koment: Përgatit vlerën blocked që përdoret më poshtë. */
            .filter(slot => slot.date === date).map(slot => slot.time)); /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
        const unavailable = new Set([...booked.map(item => item.time), ...blocked]); /* Koment: Përgatit vlerën unavailable që përdoret më poshtë. */
        const slots = []; /* Koment: Përgatit vlerën slots që përdoret më poshtë. */
        for (let minute = start; minute + duration <= end; minute += duration) { /* Koment: Përgatit vlerën minute që përdoret më poshtë. */
            const time = String(Math.floor(minute / 60)).padStart(2, "0") + ":" + /* Koment: Përgatit vlerën time që përdoret më poshtë. */
                String(minute % 60).padStart(2, "0"); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            if (!unavailable.has(time)) slots.push(time); /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
        } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
        res.json({ date, slots, dayAvailable: true, availableDays, workingHours: doctor.workingHours, consultationDuration: duration }); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        res.status(500).json({ message: "Oraret nuk mund të shfaqen." }); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
