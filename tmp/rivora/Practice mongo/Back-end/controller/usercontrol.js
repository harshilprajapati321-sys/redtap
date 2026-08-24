const usermodel = require("../model/usermodel");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const SECRET = process.env.JWT_SECRET || "fashion-store-secret-change-me";

const safeUser = (u) => ({
  id: u._id,
  username: u.username,
  email: u.email,
  role: u.role,
});

const registor = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    const exists = await usermodel.findOne({ email: email.toLowerCase() });
    if (exists)
      return res
        .status(409)
        .json({ success: false, message: "Email already registered" });
    const hash = await bcrypt.hash(password, 10);
    const user = await usermodel.create({
      username,
      email: email.toLowerCase(),
      password: hash,
    });
    const token = jwt.sign(
      { id: user._id, username: user.username, role: user.role },
      SECRET,
      { expiresIn: "7d" },
    );
    res
      .status(201)
      .json({
        success: true,
        message: "Account created",
        token,
        user: safeUser(user),
      });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await usermodel.findOne({
      email: (email || "").toLowerCase(),
    });
    if (!user || !(await bcrypt.compare(password || "", user.password)))
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    const token = jwt.sign(
      { id: user._id, username: user.username, role: user.role },
      SECRET,
      { expiresIn: "7d" },
    );
    res.json({
      success: true,
      message: "Login successful",
      token,
      user: safeUser(user),
    });
  } catch (err) {
    next(err);
  }
};

const validator = (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token)
      return res
        .status(401)
        .json({ success: false, message: "Login required" });
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    res
      .status(401)
      .json({ success: false, message: "Invalid or expired token" });
  }
};

const me = async (req, res, next) => {
  try {
    const user = await usermodel.findById(req.user.id).select("-password");
    res.json({ success: true, user });
  } catch (e) {
    next(e);
  }
};

module.exports = { registor, login, validator, me };
