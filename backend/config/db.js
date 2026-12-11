const mongoose = require("mongoose"); /* Koment: Përgatit vlerën mongoose që përdoret më poshtë. */

const connectDB = async () => { /* Koment: Lidh aplikacionin me databazën MongoDB. */
    try { /* Koment: Fillon pjesën ku gabimet kapen dhe trajtohen. */
        await mongoose.connect(process.env.MONGO_URI); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        console.log("MongoDB connected successfully!"); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    } catch (error) { /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        console.error("MongoDB connection failed:", error.message); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
        process.exit(1); /* Koment: Zbaton hapin përkatës të logjikës së aplikacionit. */
    } /* Koment: Hap ose mbyll bllokun përkatës të kodit. */
}; /* Koment: Hap ose mbyll bllokun përkatës të kodit. */

module.exports = connectDB; /* Koment: Eksporton këtë modul për përdorim në skedarë të tjerë. */
