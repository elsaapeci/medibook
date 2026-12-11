
const express = require("express"); /* Koment: Përgatit vlerën express që përdoret më poshtë. */
const cors = require("cors"); /* Koment: Përgatit vlerën cors që përdoret më poshtë. */
const helmet = require("helmet"); /* Koment: Përgatit vlerën helmet që përdoret më poshtë. */
const morgan = require("morgan"); /* Koment: Përgatit vlerën morgan që përdoret më poshtë. */
const path = require("path"); /* Koment: Përgatit vlerën path që përdoret më poshtë. */
const rateLimit = require("express-rate-limit"); /* Koment: Përgatit vlerën rateLimit që përdoret më poshtë. */
require("dotenv").config(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */

const connectDB = require("./config/db"); /* Koment: Përgatit vlerën connectDB që përdoret më poshtë. */

const authRoutes = require("./routes/authRoutes"); /* Koment: Përgatit vlerën authRoutes që përdoret më poshtë. */
const doctorRoutes = require("./routes/doctorRoutes"); /* Koment: Përgatit vlerën doctorRoutes që përdoret më poshtë. */
const appointmentRoutes = require("./routes/appointmentRoutes"); /* Koment: Përgatit vlerën appointmentRoutes që përdoret më poshtë. */

const app = express(); /* Koment: Përgatit vlerën app që përdoret më poshtë. */

// Security headers and Content Security Policy
app.use( /* Koment: Regjistron endpoint-in ose middleware-in e serverit. */
    helmet({ /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        contentSecurityPolicy: { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            directives: { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
                ...helmet.contentSecurityPolicy.getDefaultDirectives(), /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
                "default-src": ["'self'"], /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
                "style-src": ["'self'"], /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
                "script-src": ["'self'"], /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
                "img-src": ["'self'", "data:", "https:"], /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
                "connect-src": ["'self'"], /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
                "font-src": ["'self'", "data:", "https:"] /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
        } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    }) /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

// Middleware
app.use( /* Koment: Regjistron endpoint-in ose middleware-in e serverit. */
    cors({ /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        origin: process.env.CLIENT_ORIGIN || "http: /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. *///localhost:5000"
    }) /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

app.use(express.json({ limit: "10kb" })); /* Koment: Regjistron endpoint-in ose middleware-in e serverit. */
app.use(express.urlencoded({ extended: true })); /* Koment: Regjistron endpoint-in ose middleware-in e serverit. */
app.use(morgan("dev")); /* Koment: Regjistron endpoint-in ose middleware-in e serverit. */

// Rate limiter for authentication
const authLimiter = rateLimit({ /* Koment: Përgatit vlerën authLimiter që përdoret më poshtë. */
    windowMs: 15 * 60 * 1000, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    limit: 20, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    standardHeaders: "draft-7", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    legacyHeaders: false, /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    message: { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        message: "Too many requests. Please try again later." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

// API routes
app.use("/api/auth", authLimiter, authRoutes); /* Koment: Regjistron endpoint-in ose middleware-in e serverit. */
app.use("/api/doctors", doctorRoutes); /* Koment: Regjistron endpoint-in ose middleware-in e serverit. */
app.use("/api/appointments", appointmentRoutes); /* Koment: Regjistron endpoint-in ose middleware-in e serverit. */

// Health check
app.get("/api/health", (req, res) => { /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    res.json({ /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        status: "success", /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        message: "MediBook API is running!" /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

// Serve frontend files (HTML, CSS, JavaScript)
const frontendPath = path.join(__dirname, "../frontend"); /* Koment: Përgatit vlerën frontendPath që përdoret më poshtë. */

app.use(express.static(frontendPath)); /* Koment: Regjistron endpoint-in ose middleware-in e serverit. */

// Homepage
app.get("/", (req, res) => { /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
    res.sendFile(path.join(frontendPath, "index.html")); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
}); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

// API 404 handler
app.use("/api", (req, res) => { /* Koment: Regjistron endpoint-in ose middleware-in e serverit. */
    res.status(404).json({ /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        message: "API route not found." /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

// General 404 handler
app.use((req, res) => { /* Koment: Regjistron endpoint-in ose middleware-in e serverit. */
    res.status(404).send("Page not found."); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
}); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

// Start server
const startServer = async () => { /* Koment: Lidh databazën dhe nis serverin HTTP. */
    try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
        await connectDB(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */

        const PORT = process.env.PORT || 5000; /* Koment: Përgatit vlerën PORT që përdoret më poshtë. */

        app.listen(PORT, () => { /* Koment: Përditëson vlerën që përdor kjo pjesë e logjikës. */
            console.log("--------------------------------"); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            console.log("MediBook server is running!"); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            console.log(`http: /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. *///localhost:${PORT}`);
            console.log(`Frontend: ${frontendPath}`); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
            console.log("--------------------------------"); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        }); /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
    } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        console.error("Server startup failed:", error.message); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        process.exit(1); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

startServer(); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
