const isApiRequest = (req) => {
  return (
    (req.headers.accept && req.headers.accept.includes("application/json")) ||
    req.xhr ||
    req.headers['sec-fetch-mode'] === 'cors' ||
    req.query.format === 'json' ||
    req.headers['content-type'] === 'application/json' ||
    !req.accepts('html')
  );
};

module.exports.isLoggedIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    if (isApiRequest(req)) {
      return res.status(401).json({ error: "You must be logged in to perform this action. Please log in first!" });
    }
    req.flash("error", "You must be logged in first!");
    return res.redirect("/login");
  }
  next();
};

module.exports.isAdmin = (req, res, next) => {
  if (!req.isAuthenticated()) {
    if (isApiRequest(req)) {
      return res.status(401).json({ error: "You must be logged in first!" });
    }
    req.flash("error", "You must be logged in first!");
    return res.redirect("/login");
  }
  if (req.user.role !== "admin") {
    if (isApiRequest(req)) {
      return res.status(403).json({ error: "Access denied. Admin authorization required." });
    }
    req.flash("error", "You are not authorized to perform this action.");
    return res.redirect("/listings");
  }
  next();
};
