import express from "express";
import morgan from "morgan";

let applications = [];

const app = express();
const port = 3000;

app.use(morgan("dev"));
app.use(express.urlencoded({ extended: true}));


app.get("/", (req, res) => {
    const today = new Date().toLocaleDateString();
    res.render("index.ejs", {
        title: "Job Tracker",
        date: today
    });

});

app.post("/applications", (req, res) => {
    const {company, role, status} = req.body;
    applications.push({company, role, status});
    console.log(applications);
    res.redirect("/");
});

app.get("/about", (req, res) => {
    res.send("This is my Job Tracking project:)");
});

app.listen(port, () => {
    console.log(`Listening to port: ${port}`);
});