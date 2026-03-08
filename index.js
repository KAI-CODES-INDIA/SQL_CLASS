const { faker } = require("@faker-js/faker");
const { log } = require("console");
const mysql = require("mysql2");
const express = require("express");
const app = express();
const path = require("path");
const methodOverride = require("method-override");
const { v4: uuidv4 } = require("uuid");
const { throwDeprecation } = require("process");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "/views"));
app.use(methodOverride("_method"));
app.use(express.urlencoded({ extended: true }));

// create the connection
const connection = mysql.createConnection({
  host: "localhost",
  user: "root",
  database: "delta_app",
  password: "mysql@123",
});

let getRandomUser = () => {
  return [
    faker.string.uuid(),
    faker.internet.username(),
    faker.internet.email(),
    faker.internet.password(),
  ];
};

app.get("/", (req, res) => {
  let q = "SELECT COUNT(*) FROM user";
  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      // console.log(result[0]["COUNT(*)"]);
      let value = result[0]["COUNT(*)"];
      res.render("home.ejs", { value });
    });
  } catch (err) {
    console.log("Some error in DB ");
  }
});
//show user/Route
app.get("/user", (req, res) => {
  let q = `SELECT * FROM user`;
  let count = 1;
  try {
    connection.query(q, (err, users) => {
      if (err) throw err;
      res.render("showuser.ejs", { users, count });
    });
  } catch (err) {
    console.log("Some error in DB ");
  }
});

//Edit User data
app.get("/user/:id/edit", (req, res) => {
  let { id } = req.params;
  let q = `SELECT * FROM user WHERE id ="${id}"`;
  try {
    connection.query(q, (err, users) => {
      if (err) throw err;
      // console.log(users[0].username);
      res.render("edit.ejs", { users });
    });
  } catch (err) {
    console.log("Some error in DB ");
  }
});
//UPDATE USER
app.patch("/user/:id", (req, res) => {
  let { id } = req.params;
  let { username: newUsername, password: formPass } = req.body;
  let q = `SELECT * FROM user WHERE id ="${id}"`;
  try {
    connection.query(q, (err, users) => {
      if (err) throw err;
      if (formPass !== users[0].password) {
        res.send("wrong password");
      } else {
        let q2 = `UPDATE user SET username = '${newUsername}' WHERE id ='${id}'`;
        connection.query(q2, (req, result) => {
          if (err) throw err;
          res.redirect("/user");
        });
      }
    });
  } catch (err) {
    console.log("Some error in DB ");
  }
});

//Insert User data
app.get("/user/new", (req, res) => {
  res.render("new.ejs");
});

//insert in db USER
app.post("/user", (req, res) => {
  let id = uuidv4();
  let { username: newUsername, email, password: formPass } = req.body;
  let q = `INSERT INTO user VALUES("${id}","${newUsername}","${email}","${formPass}")`;
  try {
    connection.query(q, (err, users) => {
      if (err) throw err;
      res.redirect("/user");
    });
  } catch (err) {
    console.log("Some error in DB ");
  }
});

//DELETE User data
app.get("/user/:id/delete", (req, res) => {
  let { id } = req.params;
  let q = `SELECT * FROM user WHERE id ='${id}'`;
  try {
    connection.query(q, (err, result) => {
      if (err) throw err;
      // console.log(result[0]);
      res.render("confirm.ejs", { result });
    });
  } catch (error) {
    res.send("some data base error");
  }
});

app.delete("/user/:id/", (req, res) => {
  let { id } = req.params;
  let { password: confirmPass } = req.body;
  let q1 = `SELECT * FROM user WHERE id ='${id}'`;
  try {
    connection.query(q1, (err, result) => {
      if (err) throw err;
      if (confirmPass !== result[0].password) {
        res.send("wrong password");
      } else {
        let q2 = `DELETE FROM user WHERE id = '${id}'`;
        connection.query(q2, (err, result) => {
          if (err) throw err;
          // console.log(result);
          res.redirect("/user");
        });
      }
    });
  } catch (error) {
    res.send("data base error");
  }
});

app.listen("8080", () => {
  console.log("server is listning to port 8080");
});
