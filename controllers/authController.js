const User = require("../models/userModel");
const bcrypt = require("bcrypt");


const isAdmin = (req, res, next) => {
    if (req.session.user && req.session.user.role === 'admin') {
        next();
    } else {
        res.status(403).send("Akses Ditolak: Anda bukan Admin.");
    }
};

const authController = {
    getRegister: (req, res) => {
        res.render('register');
    },

    getLogin: (req, res) => {
        res.render('login');
    },

    register: async (req, res) => {
        try {
            const { nama, alamat, telepon, username, password } = req.body;

            const existingUser = await User.findOne({ "akun.username": username });
            if (existingUser) {
                return res.status(400).render('register', { error: "Username sudah digunakan" });
            }

            const existingTelepon = await User.findOne({ "akun.telepon": telepon });
            if (existingTelepon) {
                return res.status(400).render('register', { error: "Nomor telepon sudah digunakan" });
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            const newUser = new User({
                nama,
                alamat,
                telepon,
                akun: {
                    username,
                    password: hashedPassword,
                    role: 'pengguna'
                }
            });

            await newUser.save();
            res.redirect("/auth/login");
        } catch (error) {
            console.error(error);
            res.status(500).render('register', { error: "Terjadi kesalahan saat registrasi" });
        }
    },

    login: async (req, res) => {
        try {
            const { username, password } = req.body;

            const user = await User.findOne({ "akun.username": username });
            if (!user) {
                return res.status(400).render('login', { error: "Username atau password salah" });
            }

            const validPassword = await bcrypt.compare(password, user.akun.password);
            if (!validPassword) {
                return res.status(400).render('login', { error: "Username atau password salah" });
            }

            req.session.user = {
                id: user._id,
                username: user.akun.username,
                role: user.akun.role
            };

            if (user.akun.role === "admin") {
                res.redirect("/buku");
            } else {
                res.redirect("/buku/pengguna");
            }
        } catch (error) {
            console.error(error);
            res.status(500).render('login', { error: "Terjadi kesalahan saat login" });
        }
    },

    logout: (req, res) => {
        req.session.destroy((err) => {
            if (err) {
                console.error(err);
                return res.status(500).send("Gagal logout");
            }
            res.redirect("/auth/login");
        });
    },

    listUsers: async (req, res) => {
        try {
            const users = await User.find({});
            res.render('user_list', { users });
        } catch (error) {
            console.error(error);
            res.status(500).send("Gagal mengambil daftar pengguna.");
        }
    },
    
};


module.exports = authController;
