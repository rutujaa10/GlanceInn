// if were in dev phase then only we use .env file
if(process.env.NODE_ENV != "production") {
    require("dotenv").config()
}
// console.log(process.env.SECRET)

require('dotenv').config();

const express = require("express");
const app = express();
const mongoose = require ("mongoose");
 
// chat
const bodyParser = require('body-parser');
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// const Listing = require("./models/listing.js");
// to rquire ejs
const path= require("path");
// for put
const methodOverride = require("method-override");
// for having elements like navbar which are same everywhere
const ejsMate = require("ejs-mate");
// const wrapAsync= require("./utils/wrapAsync.js");
const ExpressError= require("./utils/ExpressError.js");

const session = require("express-session");
// below is for mongo session
const Mongostore = require('connect-mongo');
const flash = require("connect-flash");
const passport= require ("passport");
const LocalStratergy = require("passport-local");
const User = require("./models/user.js");

// used in create route
// const {listingSchema,reviewSchema} = require ("./schema.js");
// review model in show.ejs
// const Review= require("./models/review.js");
const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter= require("./routes/user.js");


// const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
const dbUrl = process.env.ATLASDB_URL;

/* ✅ ADD THIS HERE: After passport config */
app.use((req, res, next) => {
  res.locals.currUser = req.user;
  next();
});
// console.log("Trying to connect to:", dbUrl);

main()
.then(()=>{
    console.log("connected to db");
})
.catch((err)=>{
    console.log(err);
});
async function main() {
    await mongoose.connect(dbUrl);
}
// ejs
app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
// for show route
app.use(express.urlencoded({exntended:true}));
// for put
app.use(methodOverride("_method"));
// ejs
app.engine('ejs', ejsMate);
// for css
app.use(express.static(path.join(__dirname,"public")));

// 14 days ny default 
const store = Mongostore.create({
    mongoUrl: dbUrl,
    crypto:{
        secret: process.env.SECRET,
    },
    touchAfter: 24 * 3600,
    // touch after:while refreshing login info is still saved for some time
})

store.on("error",() => {
    console.log("ERROR IN MONGO SESSION STORE",err);
});

const sessionOptions = {
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized:true,
    cookie:{
        expires: Date.now()+7* 24 * 60 * 60 * 1000,
        maxAge:7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
    },
};
// app.get("/", (req,res)=>{
//     res.send("hi");
// });
 
app.use(session(sessionOptions));
app.use(flash()); // always before routes

app.use(passport.initialize());
app.use(passport.session());
passport.use( new LocalStratergy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
    res.locals.success = req.flash("success") ;
    res.locals.error = req.flash("error") ;
    // bcz we cannot directly access this in ejss
    res.locals.currUser= req.user;
    // console.log( res.locals.success);
    next();
});

app.use("/listings",listingRouter); 
app.use("/listings/:id/reviews",reviewRouter);
app.use("/",userRouter);

app.all("*", (req,res,next)=>{
    next(new ExpressError(404,"page not found"));
})
app.use((err,req,res,next)=>{
    let{statusCode=500,message="something went wrong!"}= err;
    res.status(statusCode).render("error.ejs",{message});
    // res.status(statusCode).send(message);
    // res.send("something went wrong!")
})
app.listen(8080,()=>{
    console.log("server is running");
})

// app.get("/Listings",(req,res)=>{
//     Listing.find({}).then((res)=>{
//             console.log(res);
//         })
//     })
// above method in same way to show data in ejs file


//  app.get("/testlisting",async(req,res)=>{
//     let sampleListing = new Listing ({
//         title:"new villa",
//         description:"by the beach",
//         price:2000,
//         location: "Calangute, Goa",
//         country:"   India",
//     });
//     await sampleListing.save();
//     console.log("saved");
//     res.send("successful testing")
//     });
