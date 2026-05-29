const Home = require('../models/home')
const fs = require('fs');

exports.getAddHome = (req, res, next) => {
  res.render('host/edit-home', { 
    pageTitle: 'Add Home to airbnb',
    currentPage: 'Add-Home', 
    editing: false,
    isLoggedIn: req.session.isLoggedIn,
    user: req.session.user,
   }) // ejs -> remove sendfile add render
}


exports.postAddHome = (req, res, next) => {
  // console.log(req.url,req.method);
  console.log('home Registration successful for:', req.body);   // Print the house name

  //going to data in module
  const { homeName, Price, Location, Rating, description, id } = req.body;
  console.log(homeName, Location, Rating, description);

  console.log("file: ", req.file); // uploaded file information

  if (!req.file) {
    console.log("No file uploaded or invalid file type.");
    return res.status(400).send('No image provided');
  }

  const Photo = req.file.path.replace(/\\/g, '/'); // normalize Windows path separators

  
  const home = new Home({ 
    homeName, 
    Price, 
    Location, 
    Rating, 
    Photo, 
    description, 
    id 
  });

  home.save().then(() => {
    console.log("Home saved successfully in database.");
  });

  res.redirect("/host/host-home-list");
}

exports.getHostHomes = (req, res, next) => {

  Home.find().then(registeredHomes => {
    res.render('host/host-home-list', { 
      pageTitle: 'Host Home List', 
      currentPage: 'host-Home', 
      registeredHomes: registeredHomes, 
      isLoggedIn: req.session.isLoggedIn,
      user: req.session.user,
    })
  })
}

exports.getEditHome = (req, res, next) => {
  const homeId = req.params.homeId;
  const editing = req.query.editing === 'true';

  Home.findById(homeId).then(home => {
    if (!home) {
      console.log("Home not found for editing.");
      return res.redirect("/host/host-home-list");
    }
    console.log(homeId, editing, home)
    res.render("host/edit-home", {
      pageTitle: "Edit you Home",
      currentPage: "host-Home", 
      editing: editing, 
      home: home, 
      isLoggedIn: req.session.isLoggedIn,
      user: req.session.user,
    })
  })
}

exports.postEditHome = (req, res, next) => {
  const { id, homeName, Price, Location, Rating, description } = req.body;

  Home.findById(id)
  .then((home) => {
    home.homeName = homeName;
    home.Price = Price;
    home.Location = Location;
    home.Rating = Rating;
    home.description = description;

    if(req.file){
      fs.unlink(home.Photo, (err) => {
        if(err){
          console.log("Error while deleting file:", err);
        }
      })
      home.Photo = req.file.path.replace(/\\/g, '/');
    }

    home.save()
    .then(() => {
      console.log("Home updated successfully.");
    })
    .catch(error => {
      console.log("Error while updating ", error);
    });
    res.redirect("/host/host-home-list");
  })
  .catch(error => {
    console.log("Error while finding home for editing", error);
  });
};

exports.postDeleteHome = (req, res, next) => {
  const homeId = req.params.homeId;
  console.log('Came to delete', homeId);
  Home.findByIdAndDelete(homeId)
  .then(() => {
    res.redirect("/host/host-home-list");
  })
  .catch(error => {
    console.log("Error while deleting home", error);
  })
}
