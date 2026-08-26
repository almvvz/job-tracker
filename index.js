import express from "express";
import morgan from "morgan";
import db from "./db.js";
import bcrypt from "bcrypt";
import session from "express-session";

const app = express();
const port = 3000;

app.use(session({
    secret: "some-secret-string",
    resave: false,
    saveUninitialized: false
}));
app.use(express.static("public"));
app.use(morgan("dev"));
app.use(express.urlencoded({ extended: true}));

function requireLogin(req, res, next) {
    if(!req.session.userId) {
        return res.redirect("/login");
    }
    next(); 
};

app.get("/register", (req, res) => {
    res.render("register.ejs");
});

app.post("/register", async (req, res) => {
    const username = req.body["username"];
    const password = req.body["password"];
    const password_hash = await bcrypt.hash(password, 10);

    await db.query("INSERT INTO users (username, password_hash) VALUES ($1, $2)", 
    [username, password_hash] 
    );
    res.redirect("/login");
});

app.get("/login", (req, res) => {
    res.render("login.ejs");
});

app.post("/login", async (req, res) => {
    const username = req.body["username"];
    const password = req.body["password"];
    const result = await db.query("SELECT * FROM users WHERE username = $1", [username]);
    const user = result.rows[0];

    if(!user) {
        return res.send("Invalid login!");
    }

    if(await bcrypt.compare(password, user.password_hash)) {
        req.session["userId"] = user.id;
        req.session["username"] = user.username;
        res.redirect("/");
    } else {
        res.send("Invalid password");
    }
});

app.get("/", requireLogin, async (req, res) => {
    const today = new Date().toLocaleDateString();
    try {
        const result = await db.query("SELECT * FROM applications ORDER BY id DESC");
        res.render("index.ejs", {
            title: "Job Tracker",
            date: today,
            applications: result.rows
        });
    } catch (err) {
        console.error(err);
        res.status(500).send("Something went wrong");
    }
});

app.post("/applications", requireLogin, async (req, res) => {
    const { company, role, status } = req.body;
    try {
        await db.query(
            "INSERT INTO applications (company, role, status) VALUES ($1, $2, $3)",
            [company, role, status]
        );
        res.redirect("/");
    } catch (err) {
        console.error(err);
        res.status(500).send("Something went wrong");
    }
});

app.post("/applications/:id/delete", requireLogin, async (req, res) => {
    const id = req.params.id;
    try {
        await db.query("DELETE FROM applications WHERE id = $1", [id]);
        res.redirect("/");
    } catch(err) {
        console.error(err);
        res.status(500).send("Something went wrong");
    }
});

app.post("/applications/:id/update", requireLogin, async (req, res) => {
    const id = req.params["id"];
    const status = req.body["status"];

    try {
        await db.query("UPDATE applications SET status = $2 WHERE id = $1", [id, status]);
        res.redirect("/");
    }
    catch(err) {
        console.error(err);
        res.status(500).send("Something went wrong");
    }
});

app.post("/logout", (req, res) => {
 req.session.destroy((err) => {
    if(err) {
        return res.status(500).send("Something went wrogn!");
    }
    res.clearCookie('connect.sid');
    res.redirect("/login");
 });
});
    

app.get("/about", (req, res) => {
    res.send("This is my Job Tracking project:)");
});

app.listen(port, () => {
    console.log(`Listening to port: ${port}`);
});