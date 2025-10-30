const express = require("express");
const app = express();
const connectDB = require("./config/db");
const path = require("path");
const session = require("express-session");

require("dotenv").config();
const port = process.env.PORT || 3000;


const authRoutes = require("./routes/authRoutes");
const bukuRoutes = require("./routes/bukuRoutes");
const peminjamanRoutes = require("./routes/peminjamanRoutes")
const generateLaporanRoutes = require("./routes/generateLaporanRoutes");


connectDB();


app.use(
    session({
        secret: process.env.SESSION_SECRET || "secret-key", // Gunakan variabel env untuk secret
        resave: false, 
        saveUninitialized: false, // Disarankan untuk false jika menggunakan autentikasi
        cookie: {
            secure: false, // Ganti ke true jika Anda menggunakan HTTPS
            maxAge: 1000 * 60 * 60 // 1 jam
        }
    })
);

app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));


app.use((req, res, next) => {
    res.locals.user = (req.session && req.session.user) ? req.session.user : null;
    next();
})


app.use(express.static(path.join(__dirname, "public")));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));


app.get("/", (req, res) => {
    res.redirect("/auth/login");
});

app.use("/auth", authRoutes); 
app.use("/buku", bukuRoutes); 
app.use("/peminjaman", peminjamanRoutes);
app.use("/generate", generateLaporanRoutes);


app.listen(port, () => {
    console.log(`Server started at http://localhost:${port}`);
});