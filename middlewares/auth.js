const jwt = require('jsonwebtoken');

function authenticate(req, res, next) {
  try {
    let token;
    
    // Check Authorization header first
    const authHeader = req.headers.authorization;
    if (authHeader) {
      token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;
    }
    
    // If no token in header, check cookie
    if (!token && req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }
    
    console.log('Token found:', token ? 'Yes' : 'No');
    
    if (!token) {
      console.log('No token found in request');
      return res.status(401).json({ 
        error: 'Authentication required',
        redirectUrl: '/login'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded || !decoded.role) {
      console.log('Invalid token payload');
      return res.status(401).json({ error: 'Invalid token' });
    }

    // Set user info in request
    req.user = decoded;
    console.log('User authenticated:', decoded.role);

    next();
  } catch (error) {
    console.error('Auth error:', error);
    return res.status(401).json({ error: 'Invalid token' });
  }
}

function authorize(roles) {
  return (req, res, next) => {
    console.log('Authorizing user:', req.user?.role, 'for roles:', roles);
    if (!req.user) {
      console.log('No user found in request');
      return res.status(401).json({ 
        error: 'Authentication required',
        redirectUrl: '/login'
      });
    }

    if (!req.user.role || !roles.includes(req.user.role)) {
      console.log(`Role mismatch. User: ${req.user.role}, Required: ${roles.join(', ')}`);
      return res.status(403).json({ error: 'Access denied' });
    }

    next();
  };
}

// Example usage in a route file:
// const { authenticate, authorize } = require('../middlewares/auth');
// router.get('/protected', authenticate, authorize(['admin']), (req, res) => { ... });

module.exports = { authenticate, authorize };
