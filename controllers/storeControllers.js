const Home = require('../models/home')
const User = require('../models/user');
const Favourite = require('../models/favourite');

exports.getIndex = (req, res, next) => {
  console.log("Session Vale:", req.session);
  Home.find().then(registeredHomes => {
    res.render("store/index", {
      pageTitle: 'airbnb Home',
      currentPage: 'index',
      registeredHomes: registeredHomes,
    }) // ejs -> remove sendfile and add render 
  });
};

exports.getHomes = (req, res, next) => {
  Home.find().then(registeredHomes =>
    res.render("store/home-list", {
      pageTitle: 'Home List',
      currentPage: 'Home',
      registeredHomes: registeredHomes,
      user: req.session.user,
    }) // ejs -> remove sendfile and add render 
  );
};

exports.getBookings = (req, res, next) => {
  res.render('store/bookings', {
    pageTitle: 'My Booking ',
    currentPage: 'Bookings',
    user: req.session.user,
  })
};

exports.getfavouriteList = async (req, res, next) => {
  if (!req.session.user) {
    return res.redirect('/login');
  }

  const userId = req.session.user._id;
  const user = await User.findById(userId).populate('favourites');

  console.log("User's Favourite Homes:", user.favourites);

  res.render('store/favourite-list', {
    favouriteHome: user.favourites,
    pageTitle: 'My Favourite',
    currentPage: 'Favourite',
    user: req.session.user,
  });
}

exports.postAddToFavourite = async (req, res, next) => {
  const homeId = req.body.id;
  const userId = req.session.user._id;
  const user = await User.findById(userId);

  if (!user.favourites.includes(homeId)) {
    user.favourites.push(homeId);
    await user.save();
  }
  res.redirect("/favourite");
}

exports.postRemoveFromFavourite = async (req, res, next) => {
  const homeId = req.params.homeId;
  const userId = req.session.user._id;
  const user = await User.findById(userId);

  if (user.favourites.includes(homeId)) {
    user.favourites = user.favourites.filter(fav => fav != homeId);
    await user.save();
  }
  res.redirect("/favourite");
}

exports.getHomeDetail = ((req, res, next) => {
  const homeId = req.params.homeId;  //get the home id.
  console.log("At home detail page", homeId);

  Home.findById(homeId).then(home => {
    if (!home) {
      console.log("Home not found");
      return res.redirect("/homes")
    } 
    else {
      console.log("Home Details Found", home);
      res.render("store/home-detail", {
        home: home,
        pageTitle: "Home Detail",
        currentPage: "home-detail",
        user: req.session.user,
      })
    }
  });
});