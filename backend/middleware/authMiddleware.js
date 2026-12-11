const jwt = require("jsonwebtoken"); /* Koment: Përgatit vlerën jwt që përdoret më poshtë. */
const User = require("../models/User"); /* Koment: Përgatit vlerën User që përdoret më poshtë. */
const Doctor = require("../models/Doctor"); /* Koment: Përgatit vlerën Doctor që përdoret më poshtë. */

const protect = async (req, res, next) => { /* Koment: Verifikon tokenin dhe lejon kërkesën vetëm me sesion aktiv. */
  try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
    const token = req.headers.authorization?.startsWith("Bearer ") /* Koment: Lexon tokenin e kyçjes nga ruajtja lokale. */
      ? req.headers.authorization.split(" ")[1] /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      : null; /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */

    if (!token) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      return res.status(401).json({ /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
        message: "Ju lutemi kyçuni fillimisht në llogarinë tuaj." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    const decoded = jwt.verify(token, process.env.JWT_SECRET); /* Koment: Përgatit vlerën decoded që përdoret më poshtë. */
    const user = await User.findById(decoded.id); /* Koment: Përgatit vlerën user që përdoret më poshtë. */

    if (!user) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      return res.status(401).json({ /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
        message: "Llogaria e përdoruesit nuk ekziston më." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    if (user.isActive === false) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      return res.status(403).json({ message: "Kjo llogari është çaktivizuar." }); /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    req.user = user; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    next(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    return res.status(401).json({ /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
      message: "Sesioni është i pavlefshëm ose ka skaduar." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */


const doctorOnly = async (req, res, next) => { /* Koment: Kontrollon rolin dhe profilin aktiv të mjekut. */
  try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
    if (req.user?.role !== "doctor") { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      return res.status(403).json({ /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
        message: "Kjo faqe është vetëm për mjekët." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    const doctor = await Doctor.findOne({ /* Koment: Përgatit vlerën doctor që përdoret më poshtë. */
      user: req.user._id, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      isActive: true /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    if (!doctor) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
      return res.status(403).json({ /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
        message: "Profili i mjekut nuk është i lidhur me këtë llogari." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
      }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

    req.doctor = doctor; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    next(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    res.status(500).json({ message: "Gabim gjatë verifikimit të mjekut." }); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
  } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

module.exports = { protect, doctorOnly }; /* Koment: Eksporton këtë modul për përdorim në skedarë të tjerë. */
