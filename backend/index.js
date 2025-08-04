const express = require("express");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
const app = express();

dotenv.config();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const PORT = process.env.PORT;
const JWT_SECRET = process.env.JWT_SECRET;

app.get("/", (req, res) => {
  res.send("welcome to homePage");
});

var database = [];

/*
function generateToken(length = 16) {
  let token = "";
  let option = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  for (let i = 0; i < option.length; i++) {
    random = Math.floor(Math.random() * option.length);
    token += option[random];
  }
  return token;
}
*/

/**
 * extract data form request , check krunga k database m h if yes res.send(already exit)
 * if no put the thing into database then ;
 *  */
app.post("/signUp", async (req, res) => {
  const userEmail = req.body.email;
  const userName = req.body.userName;
  const passWord = req.body.passWord;
  try {
    if (!userEmail || !userName || !passWord) {
      return res.json({
        msg: "All required fields must be provided",
      });
    }
    if (passWord.length <= 7) {
      return res.status(400).json({
        msg: "Password must be at least 8 characters long",
      });
    }

    const foundUser = database.find((user) => {
      return user.userEmail === userEmail;
    });

    if (foundUser) {
      return res.status(400).json({ msg: "User already exists" });
    } else {
      database.push({
        email: userEmail,
        userName: userName,
        passWord: passWord,
      });

      console.log(database);
      return res.status(200).json({
        msg: "user signUp successfully",
      });
    }
  } catch (error) {
    console.error("Error occur during signUp", error);
    return res.status(500).json({
      msg: "An error occurred during sign-up",
    });
  }
});

/**
 * destruct the value from body ;
 * check the user exit or not ;
 * if exit then check the password and userName
 * if not return
 * and now return the jwt token into its local storage for future reference ;
 */
app.post("/signIn", async (req, res) => {
  const { email, userName, passWord } = req.body;
  try {
    const foundUser = database.find((user) => {
      return user.email == email;
    });

    console.log(foundUser);
    if (foundUser.userName == userName && foundUser.passWord === passWord) {
      // const token = generateToken();
      //generate token in by jwt method
      jwt.sign(
        { userName: userName },
        JWT_SECRET,
        { expiresIn: "1h" },
        (err, token) => {
          if (err) {
            console.log(err);
          }
          res.status(200).json({
            token: token,
          });
        }
      );
    } else {
      return res.status(400).json({
        msg: "email and Password must be correct",
      });
    }
  } catch (error) {
    console.error("Error Occur during signIn", error);
    return res.status(404).json({
      msg: "User doesn't exit",
    });
  }
});

app.listen(PORT, () => {
  console.log(`server is running on http://localhost:${PORT}`);
});
