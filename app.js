// const cookieParser = require('cookie-parser');
// const express = require('express');
// const app= express();
// app.use(cookieParser());


// // Here we are setting a cookie and reading it on another route
// app.get('/',(req,res)=>{
//     res.cookie("name","Harsh");
//     res.send("done");
// })
// app.get('/read',(req,res)=>{
// //    console.log(req.cookies)
//     res.send("read page");
// })

 



// app.listen(3000);












// const express = require('express');
// const app= express();
// const bcrypt = require('bcrypt');

//FORMATE

// bcrypt.genSalt(saltRounds, function(err, salt){
//     bcrypt.hash(myPlaintextPassword, salt, function(err,hash){
//         // Store hash in your password DB.
//     })
// })


// app.get('/',function (req,res) {
// //     bcrypt.genSalt(10, function(err, salt){
// //     bcrypt.hash("polololoo", salt, function(err,hash){
// //         console.log(hash);
// //         // Store hash in your password DB.
// //     })
// // })

// //comparison
// bcrypt.compare("polololoo", "$2b$10$1vT8qasvpYDEPvMhbrBeB.tb0ZhpalRWUXRtp3adRBynIfrhwT6PW", function(err, result){
//     console.log(result);
// })
// })


 



// app.listen(3000);






// 3)  



// const express = require('express');
// const app= express();
// const bcrypt= require('bcrypt');
// const jwt= require('jsonwebtoken');
// const cookieParser = require ('cookie-parser');

// app.use(cookieParser());
// app.get("/", function(req,res){
//     let token= jwt.sign({email:"harsh@gmail.com"}, "secret");
//     res.cookie("token", token);
//     res.send("done"); 
//     // console.log(token);
// })

// // app.get("/read", function(req,res){
// //     // console.log(req.cookies.token);
// // })

// app.get("/read", function(req,res){
//     let data = jwt.verify(req.cookies.token, "secret");
//     console.log(data);
// })

// app.listen(3000);













// 4)
// create user account
//   mongoose
//   schema
//   model 
//   usercreate ->password ->hash
//   jwt token -> cookie 

//   login ->token -> decrypt ->email


// const express= require('express');
// const app = express();
// const userModel = require("./models/user");
// const bcrypt= require('bcrypt');
// const jwt= require('jsonwebtoken');

// const cookieParser = require('cookie-parser');
// const path = require('path');


// app.set("view engine", "ejs");
// app.use(express.json());
// app.use(express.urlencoded({extended:true}));
// app.use(express.static(path.join(__dirname, 'public')));
// app.use(cookieParser());


// app.get('/',(req,res)=>{
//     res.render('index');
// })


// app.post('/create', (req,res)=>{
//     let {username, email, password, age} = req.body;

//     bcrypt.genSalt(10, (err, salt)=>{
//      bcrypt.hash(password, salt, async(err, hash)=>{
//         let createdUser= await userModel.create({
//         username,
//         email,
//         password: hash,
//         age
//     })
//     let token = jwt.sign({email}, "shhhhhhhhhhh");
//     res.cookie("token", token);
//     res.send(createdUser);

//      })
//     })
// })

// // app.post("/login",async function(req,res){
// //     let user = await userModel.findOne({email: req.body.email});
// //     if(!user) return res.send("Something Went Wrong");
    
// // bcrypt.compare(req.body.password, user.password, function(err, result){
// //     res.send("yes you can login");
// // })
// // })



// app.post("/login", async function (req, res) {
//     try {
//         let user = await userModel.findOne({ email: req.body.email });
//         if (!user) return res.send("Invalid Email or Password");

//         bcrypt.compare(req.body.password, user.password, function (err, result) {
//             if (err) return res.status(500).send("Error comparing passwords");

//             if (result) {
//                 res.send("Yes, you can login");
//             } else {
//                 res.send("Invalid Email or Password");
//             }
//         });
//     } catch (error) {
//         res.status(500).send("Server Error");
//     }
// });



// app.get("/logout", function(req,res){
//     res.cookie("token", "");
//     res.redirect("/");
// })

// app.listen(3000);









// ================== Imports ==================
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const app = express();
const userModel = require('./models/user');

// ================== Database Connection ==================
// mongoose.connect('mongodb://127.0.0.1:27017/backendApp')
//     .then(() => console.log('MongoDB Connected'))
//     .catch(err => console.error('MongoDB Connection Error:', err));

// ================== Middlewares ==================
app.set('view engine', 'ejs');
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieParser());

// ================== Routes ==================

// Home Page
app.get('/', (req, res) => {
    res.render('index'); // Ensure views/index.ejs exists
});

// GET Login Page (Prevents Cannot GET /login error)
app.get('/login', (req, res) => {
    res.render('login'); // Ensure views/login.ejs exists
});

// User Registration (Signup)
app.post('/create', async (req, res) => {
    try {
        const { username, email, password, age } = req.body;

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create new user
        const createdUser = await userModel.create({
            username,
            email,
            password: hashedPassword,
            age
        });

        // Generate JWT
        const token = jwt.sign({ email }, process.env.JWT_SECRET || 'shhhhhhhhhhh');
        res.cookie('token', token, { httpOnly: true });
        res.send('User Registered Successfully');
    } catch (error) {
        console.error('Error in /create:', error);
        res.status(500).send('Error creating user');
    }
});

// User Login
app.post('/login', async (req, res) => {
    try {
        const user = await userModel.findOne({ email: req.body.email });
        if (!user) return res.send('Invalid Email or Password');

        const isMatch = await bcrypt.compare(req.body.password, user.password);
        if (!isMatch) return res.send('Invalid Email or Password');

        const token = jwt.sign({ email: user.email }, process.env.JWT_SECRET || 'shhhhhhhhhhh');
        res.cookie('token', token, { httpOnly: true });
        res.send('Login Successful');
    } catch (error) {
        console.error('Error in /login:', error);
        res.status(500).send('Server Error');
    }
});

// Logout
app.get('/logout', (req, res) => {
    res.clearCookie('token');
    res.redirect('/');
});

// ================== Start Server ==================
app.listen(3000, () => {
    console.log('Server running on http://localhost:3000');
});
