// External Module
const express = require('express');
const session = require('express-session');
const path = require('path');
const rootDir = require('./utils/pathUtil');
const MongoDbStore = require('connect-mongodb-session')(session);
const multer = require('multer');
const upload = multer({ dest: 'public/uploads/' });
//const DB_Path = "mongodb://ayush007arm_db_user:ayush007arm_db@ac-sjb6tyf-shard-00-00.9tyz2aq.mongodb.net:27017,ac-sjb6tyf-shard-00-01.9tyz2aq.mongodb.net:27017,ac-sjb6tyf-shard-00-02.9tyz2aq.mongodb.net:27017/airbnb?ssl=true&replicaSet=atlas-108l4s-shard-0&authSource=admin&appName=KGCluster";
const DB_Path = "mongodb://ayush007arm_db_user:ayush007arm_db@ac-sjb6tyf-shard-00-00.9tyz2aq.mongodb.net:27017,ac-sjb6tyf-shard-00-01.9tyz2aq.mongodb.net:27017,ac-sjb6tyf-shard-00-02.9tyz2aq.mongodb.net:27017/airbnb?ssl=true&replicaSet=atlas-108l4s-shard-0&authSource=admin&appName=KGCluster";
//Local MOdule
 //mongodb data base util path
const mongoose = require('mongoose');

const storeRouter = require('./routes/storeRouter')
const hostRouter = require('./routes/hostRouter')
const authRouter = require('./routes/authRouter');

const app = express();
// install ejs
app.set('view engine', 'ejs');
app.set('views', 'views')

const store = new MongoDbStore({
  uri:DB_Path,
  collection: 'session'
});

store.on('error', (err) => {
  console.error('Session store error:', err);
});

// file name generator for multer
const randomString = (Length) => {
  const characters = 'abcdefghijklmnopqrstuvwxyz';
  let result = '';

  for(let i = 0; i < Length; i++){
    result += characters.charAt(
      Math.floor(Math.random() * characters.length)
    );
  }

  return result;
};

//multer configuration for file upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, randomString(10) + '_' + file.originalname);
  }
})

// file filter for multer to allow only jpeg and png files
const fileFilter = (req, file, cb) => {
  if( file.mimetype ==='image/jpg' || file.mimetype === 'image/jpeg' || file.mimetype === 'image/png'){
    cb(null, true);
  }
  else{
    cb(null, false);
  }
}

const multerOptions = {
  storage, fileFilter
};

app.use(express.urlencoded()); // to get the data from form in req.body
app.use(multer(multerOptions).single('Photo'));

app.use(express.static(path.join(rootDir, 'public')));  // to get the image pate in detail list.

app.use("/uploads",express.static(path.join(rootDir, "uploads")));
app.use("/host/uploads",express.static(path.join(rootDir, "uploads")));
app.use("/home/uploads",express.static(path.join(rootDir, "uploads")));

app.locals.getPhotoPath = (photo) => {
  if (!photo) return '';
  const normalized = photo.replace(/\\/g, '/');
  return normalized.startsWith('/') ? normalized : '/' + normalized;
};

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: true,
  store
}))

//middleware to check cookie and set isLoggedIn trye or false in req object.
app.use((req, res, next) => {
  console.log("cookie: ", req.get('Cookie'));
  res.locals.isLoggedIn = req.session.isLoggedIn || false;
  res.locals.user = req.session.user || null;
  next();
})

app.use(storeRouter);
// aogin and authentication
app.use(authRouter);
app.use("/host", (req, res, next) => {
  if(req.session.isLoggedIn){ //if user is logged in then only allow to access the host routes otherwise redirect to login page.
    next();
  }
  else{
    res.redirect("/login");
  }
});
app.use("/host",hostRouter);


//add page nat found error
const errorController = require('./controllers/errors');
app.use(errorController.pageNotFound);



const PORT = process.env.PORT || 3000;

if (!DB_Path) {
  console.error("MONGODB_URI environment variable is missing");
  process.exit(1);
}

mongoose.connect(DB_Path)
  .then(() => {
    console.log("Connected to MongoDB successfully");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
