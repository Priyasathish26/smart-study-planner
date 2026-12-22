
const jwt = require("jsonwebtoken");

const protect = (req, res, next) => {
  try {
    let token;

    // Get token from request header
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    // Check token
    if (!token) {
      return res.status(401).json({
        message: "Not authorized. Please login."
      });
    }

    // Verify token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // Store logged-in user ID
    req.user = {
      id: decoded.id
    };

    next();

  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token"
    });
  }
};

module.exports = protect;
