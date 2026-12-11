
const User = require("../models/User"); /* Koment: Përgatit vlerën User që përdoret më poshtë. */
const jwt = require("jsonwebtoken"); /* Koment: Përgatit vlerën jwt që përdoret më poshtë. */

const generateToken = (id) => { /* Koment: Përcakton funksionin generateToken për këtë veprim. */
    return jwt.sign( /* Koment: Kthen rezultatin e llogaritur nga funksioni. */
        { id }, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        process.env.JWT_SECRET, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        { expiresIn: process.env.JWT_EXPIRES_IN || "1d" } /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    ); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

exports.register = async (req, res) => { /* Koment: Ekspozon këtë funksion nga kontrolluesi. */
    try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
        const { name, email, password } = req.body; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */

        if (!name || !email || !password) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
            return res.status(400).json({ /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
                message: "Të gjitha fushat janë të detyrueshme." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
        } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
            return res.status(400).json({ /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
                message: "Emaili nuk është valid." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
        } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

        if (password.length < 8) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
            return res.status(400).json({ /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
                message: "Fjalëkalimi duhet të ketë së paku 8 karaktere." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
        } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

        const existingUser = await User.findOne({ /* Koment: Përgatit vlerën existingUser që përdoret më poshtë. */
            email: email.toLowerCase().trim() /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

        if (existingUser) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
            return res.status(409).json({ /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
                message: "Ky email është i regjistruar." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
        } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

        await User.create({ /* Koment: Krijon dokument të ri në MongoDB. */
            name, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            email, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            password, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            role: "patient" /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

        return res.status(201).json({ /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
            message: "Regjistrimi u krye me sukses. Tani mund të kyçeni." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        console.error(error); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */

        return res.status(500).json({ /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
            message: "Regjistrimi dështoi." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

exports.login = async (req, res) => { /* Koment: Ekspozon këtë funksion nga kontrolluesi. */
    try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
        const { email, password } = req.body; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */

        if (!email || !password) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
            return res.status(400).json({ /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
                message: "Emaili dhe fjalëkalimi janë të detyrueshëm." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
        } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

        const user = await User.findOne({ /* Koment: Përgatit vlerën user që përdoret më poshtë. */
            email: email.toLowerCase().trim() /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        }).select("+password"); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */

        if (!user || !(await user.comparePassword(password))) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
            return res.status(401).json({ /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
                message: "Emaili ose fjalëkalimi është i pasaktë." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
        } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

        if (!['patient', 'doctor'].includes(user.role)) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
            return res.status(403).json({ message: "Vetëm pacientët dhe mjekët mund të kyçen." }); /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
        } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
        if (user.isActive === false) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
            return res.status(403).json({ message: "Kjo llogari është çaktivizuar." }); /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
        } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

        return res.json({ /* Koment: Dërgon përgjigjen JSON te klienti. */
            message: "Hyrja u krye me sukses.", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            token: generateToken(user._id), /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            user: { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
                id: user._id, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
                name: user.name, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
                email: user.email, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
                role: user.role /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
        }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        console.error(error); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */

        return res.status(500).json({ /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
            message: "Hyrja dështoi." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

exports.getMe = async (req, res) => { /* Koment: Ekspozon këtë funksion nga kontrolluesi. */
    res.json({ /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        user: { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            id: req.user._id, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            name: req.user.name, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            email: req.user.email, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            role: req.user.role /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

exports.updateMe = async (req, res) => { /* Koment: Ekspozon këtë funksion nga kontrolluesi. */
    try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
        if (typeof req.body.name === "string") { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
            const name = req.body.name.trim(); /* Koment: Përgatit vlerën name që përdoret më poshtë. */
            if (name.length < 2 || name.length > 80) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
                return res.status(400).json({ message: "Emri duhet të ketë 2–80 karaktere." }); /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
            } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
            req.user.name = name; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
        } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
        if (typeof req.body.email === "string") { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
            const email = req.body.email.toLowerCase().trim(); /* Koment: Përgatit vlerën email që përdoret më poshtë. */
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
                return res.status(400).json({ message: "Emaili nuk është valid." }); /* Koment: Dërgon statusin dhe mesazhin e gabimit te klienti. */
            } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
            const existing = await User.findOne({ email, _id: { $ne: req.user._id } }); /* Koment: Përgatit vlerën existing që përdoret më poshtë. */
            if (existing) return res.status(409).json({ message: "Ky email është i regjistruar." }); /* Koment: Kontrollon kushtin e kësaj dege para se të vazhdojë. */
            req.user.email = email; /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
        } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
        await req.user.save(); /* Koment: Ruan ndryshimet e dokumentit në MongoDB. */
        res.json({ user: { id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role } }); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        res.status(400).json({ message: "Profili nuk mund të ruhet." }); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
