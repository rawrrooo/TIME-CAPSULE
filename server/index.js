const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const userRoutes = require('./routes/userRoutes');
app.use('/api/users', userRoutes);

// const friendRoutes = require('./routes/friendRoutes');
// app.use('/api/friends', friendRoutes);

const PORT = process.env.PORT || 5000;

// Auth0 JWT Middleware Setup
const { expressjwt: jwt } = require('express-jwt');
const jwks = require('jwks-rsa');

const authMiddleware = jwt({
  secret: jwks.expressJwtSecret({
    cache: true,
    rateLimit: true,
    jwksRequestsPerMinute: 5,
    jwksUri: process.env.AUTH0_JWKS_URI,
  }),
  audience: process.env.AUTH0_AUDIENCE,
  issuer: process.env.AUTH0_ISSUER,
  algorithms: ['RS256'],
});


// Routes

const mediaRoutes = require('./routes/mediaRoutes');
app.use('/api/media', mediaRoutes); // optional: protected later if needed

const capsuleRoutes = require('./routes/capsuleRoutes');
app.use('/api/capsules', authMiddleware, capsuleRoutes); // 🔐 Protect capsule routes

// Test route
app.get('/', (req, res) => res.send('API is running'));

// MongoDB + Server Start
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT} . MongoDB connected`));
})
.catch(err => console.log(err));
