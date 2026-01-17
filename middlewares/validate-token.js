const jwt = require('jsonwebtoken');



const validateToken = (req, res, next) => {
    try {
        const token = req.cookies.token; //Grabbing the Cookie( token is created when the user logged in.)
        if (!token) {
            return res.status(401).json({ message: 'Unauthorized: No token provided' });
        }

        const decreptedObj = jwt.verify(token, process.env.JWT_SECRET_KEY); //It decode the token (uses a Secret Key (stored in your .env file))
        req.user = decreptedObj;
        next();//This tells Express: this user is valid. Go to the next function (the actual route handler)
    }
    catch (error) {
        return res.status(401).json({ message: 'Unauthorized: Invalid token' });
    }
};

module.exports = validateToken;



