import express from "express";
import morgan from "morgan";
import db from "./db.js";

const app = express();
const port = 3000;

app.use(morgan("dev"));
app.use(express.urlencoded({ extended: true}));


app.get("/", async (req, res) => {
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

app.post("/applications", async (req, res) => {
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

app.get("/about", (req, res) => {
    res.send("This is my Job Tracking project:)");
});

app.listen(port, () => {
    console.log(`Listening to port: ${port}`);
});