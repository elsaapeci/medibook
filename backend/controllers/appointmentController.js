const mongoose = require("mongoose"); /* Koment: Përgatit vlerën mongoose që përdoret më poshtë. */
const Appointment = require("../models/Appointment"); /* Koment: Përgatit vlerën Appointment që përdoret më poshtë. */
const Doctor = require("../models/Doctor"); /* Koment: Përgatit vlerën Doctor që përdoret më poshtë. */

const timeToMinutes = value => { /* Koment: Përgatit vlerën timeToMinutes që përdoret më poshtë. */
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value || "")) return null; /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
  const [hours, minutes] = value.split(":").map(Number); /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
  return hours * 60 + minutes; /* Koment: Kthen rezultatin e llogaritur nga funksioni. */
}; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

const canonicalDay = value => { /* Koment: Përgatit vlerën canonicalDay që përdoret më poshtë. */
  const normalized = String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); /* Koment: Përgatit vlerën normalized që përdoret më poshtë. */
  const days = { /* Koment: Përgatit vlerën days që përdoret më poshtë. */
    monday: "Monday", "e hene": "Monday", tuesday: "Tuesday", "e marte": "Tuesday", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    wednesday: "Wednesday", "e merkure": "Wednesday", thursday: "Thursday", "e enjte": "Thursday", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    friday: "Friday", "e premte": "Friday", saturday: "Saturday", "e shtune": "Saturday", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    sunday: "Sunday", "e diel": "Sunday" /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  }; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
  return days[normalized] || ""; /* Koment: Kthen rezultatin e llogaritur nga funksioni. */
}; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

const createAppointment = async (req, res) => { /* Koment: Krijon rezervimin pasi kontrollon mjekun dhe orarin. */
  try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
    if (req.user.role !== "patient") { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      return res.status(403).json({ /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
        message: "Vetëm pacientët mund të rezervojnë termine." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    const { doctorId, date, time } = req.body; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */

    if (!doctorId || !date || !time) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      return res.status(400).json({ /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
        message: "Mjeku, data dhe ora janë të detyrueshme." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    if (!mongoose.isValidObjectId(doctorId)) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      return res.status(400).json({ message: "Mjeku i zgjedhur nuk është valid." }); /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    const doctor = await Doctor.findOne({ _id: doctorId, isActive: true }); /* Koment: Përgatit vlerën doctor që përdoret më poshtë. */

    if (!doctor) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      return res.status(404).json({ message: "Mjeku nuk u gjet." }); /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    const requestedDay = new Date(`${date}T00:00:00.000Z`).toLocaleDateString("en-US", { /* Koment: Përgatit vlerën requestedDay që përdoret më poshtë. */
      weekday: "long", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      timeZone: "UTC" /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    const requestedTime = timeToMinutes(time); /* Koment: Përgatit vlerën requestedTime që përdoret më poshtë. */
    if (requestedTime === null || !/^\d{4}-\d{2}-\d{2}$/.test(date)) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      return res.status(400).json({ message: "Data ose ora nuk është valide." }); /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    if (!(doctor.availableDays || []).map(canonicalDay).includes(requestedDay)) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      return res.status(400).json({ /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
        message: "Mjeku nuk është i disponueshëm në këtë ditë. Zgjedh një ditë tjetër." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    const start = timeToMinutes(doctor.workingHours?.start || "09:00"); /* Koment: Përgatit vlerën start që përdoret më poshtë. */
    const end = timeToMinutes(doctor.workingHours?.end || "17:00"); /* Koment: Përgatit vlerën end që përdoret më poshtë. */
    const duration = doctor.consultationDuration || 30; /* Koment: Përgatit vlerën duration që përdoret më poshtë. */
    const isInWorkingHours = start !== null && end !== null && /* Koment: Përgatit vlerën isInWorkingHours që përdoret më poshtë. */
      requestedTime >= start && requestedTime + duration <= end && /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
      (requestedTime - start) % duration === 0; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    const isBlocked = (doctor.blockedSlots || []).some(slot => slot.date === date && slot.time === time); /* Koment: Përgatit vlerën isBlocked që përdoret më poshtë. */
    if (!isInWorkingHours || isBlocked) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      return res.status(400).json({ /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
        message: "Kjo orë nuk është në dispozicion. Zgjedh një orar tjetër." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    const existing = await Appointment.findOne({ /* Koment: Përgatit vlerën existing që përdoret më poshtë. */
      doctor: doctorId, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      date, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      time, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      status: { $in: ["pending", "confirmed"] } /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    if (existing) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      return res.status(409).json({ /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
        message: "Ky termin është rezervuar tashmë." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    const appointment = await Appointment.create({ /* Koment: Përgatit vlerën appointment që përdoret më poshtë. */
      patient: req.user._id, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      doctor: doctorId, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      date, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      time, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      status: "pending" /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    res.status(201).json({ /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      message: "Kërkesa për termin u dërgua te mjeku.", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      appointment /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
  } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    if (error.code === 11000) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      return res.status(409).json({ /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
        message: "Ky termin sapo është rezervuar nga një pacient tjetër." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    console.error("Create appointment:", error); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    res.status(500).json({ message: "Termini nuk mund të rezervohet." }); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

const getMyAppointments = async (req, res) => { /* Koment: Kthen terminet që i përkasin përdoruesit të kyçur. */
  try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
    const appointments = await Appointment.find({ /* Koment: Përgatit vlerën appointments që përdoret më poshtë. */
      patient: req.user._id /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    }) /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      .populate("doctor", "name specialization clinic") /* Koment: Ngarkon dokumentin e lidhur me këtë fushë. */
      .sort({ createdAt: -1 }); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */

    res.json(appointments); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    console.error(error); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    res.status(500).json({ message: "Terminet nuk mund të shfaqen." }); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

const cancelAppointment = async (req, res) => { /* Koment: Anulon rezervimin e zgjedhur dhe rifreskon listën. */
  try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
    const appointment = await Appointment.findOne({ /* Koment: Përgatit vlerën appointment që përdoret më poshtë. */
      _id: req.params.id, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      patient: req.user._id /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    if (!appointment) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      return res.status(404).json({ message: "Termini nuk u gjet." }); /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    if (!["pending", "confirmed"].includes(appointment.status)) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      return res.status(400).json({ /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
        message: "Ky termin nuk mund të anulohet." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    appointment.status = "cancelled"; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    await appointment.save(); /* Koment: Ruan ndryshimet e dokumentit në MongoDB. */

    res.json({ message: "Termini u anulua me sukses.", appointment }); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    console.error(error); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    res.status(500).json({ message: "Termini nuk mund të anulohet." }); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

const getDoctorAppointments = async (req, res) => { /* Koment: Kthen terminet e mjekut të kyçur. */
  try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
    const appointments = await Appointment.find({ /* Koment: Përgatit vlerën appointments që përdoret më poshtë. */
      doctor: req.doctor._id /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    }) /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      .populate("patient", "name email") /* Koment: Ngarkon dokumentin e lidhur me këtë fushë. */
      .populate("doctor", "name specialization clinic") /* Koment: Ngarkon dokumentin e lidhur me këtë fushë. */
      .sort({ date: 1, time: 1 }); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */

    res.json(appointments); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    console.error(error); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    res.status(500).json({ message: "Terminet nuk mund të shfaqen." }); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

// Mjeku mund të pranojë ose refuzojë vetëm një kërkesë të vetën.
const doctorRespondToAppointment = async (req, res) => { /* Koment: Ruajnë përgjigjen e mjekut për kërkesën e terminit. */
  try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
    const { status, rejectionReason = "" } = req.body; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */

    if (!["confirmed", "rejected", "completed"].includes(status)) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      return res.status(400).json({ /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
        message: "Veprimi i mjekut nuk është valid." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    if (status === "rejected" && !rejectionReason.trim()) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      return res.status(400).json({ /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
        message: "Shkruani arsyen e refuzimit." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    const appointment = await Appointment.findOne({ /* Koment: Përgatit vlerën appointment që përdoret më poshtë. */
      _id: req.params.id, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      doctor: req.doctor._id /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    if (!appointment) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      return res.status(404).json({ /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
        message: "Kërkesa nuk u gjet në terminet tuaja." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    const statusIsAllowed = status === "completed" /* Koment: Përgatit vlerën statusIsAllowed që përdoret më poshtë. */
      ? appointment.status === "confirmed" /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
      : appointment.status === "pending"; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    if (!statusIsAllowed) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      return res.status(400).json({ /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
        message: "Ky veprim nuk lejohet për statusin aktual të terminit." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    if (status === "confirmed") { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      const conflict = await Appointment.findOne({ /* Koment: Përgatit vlerën conflict që përdoret më poshtë. */
        _id: { $ne: appointment._id }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        doctor: req.doctor._id, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        date: appointment.date, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        time: appointment.time, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        status: "confirmed" /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

      if (conflict) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
        return res.status(409).json({ /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
          message: "Ekziston një termin tjetër i konfirmuar në këtë orar." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
      } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    appointment.status = status; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    appointment.rejectionReason = /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
      status === "rejected" ? rejectionReason.trim() : ""; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */

    await appointment.save(); /* Koment: Ruan ndryshimet e dokumentit në MongoDB. */

    res.json({ /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      message: status === "confirmed" /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
        ? "Termini u pranua me sukses." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        : status === "completed" /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
          ? "Termini u shënua si i përfunduar." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
          : "Termini u refuzua.", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      appointment /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
  } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    if (error.code === 11000) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      return res.status(409).json({ /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
        message: "Ky orar nuk është më i lirë." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    console.error(error); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    res.status(500).json({ message: "Përgjigjja nuk mund të ruhet." }); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

module.exports = { /* Koment: Eksporton këtë modul për përdorim në skedarë të tjerë. */
  createAppointment, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  getMyAppointments, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  cancelAppointment, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  getDoctorAppointments, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  doctorRespondToAppointment /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
}; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
