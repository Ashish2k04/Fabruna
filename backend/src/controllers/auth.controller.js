import userModel from '../models/user.model.js';
import jwt from 'jsonwebtoken';
import { config } from '../config/config.js';

async function sendTokenResponse(user, res, message) {
    const token = jwt.sign({ id: user._id }, config.JWT_SECRET, { expiresIn: '7d' });

    res.cookie('token', token)

    res.status(200).json({
        message: message,
        success: true,
        user: {
            id: user._id,
            email: user.email,
            contact: user.contact,
            fullName: user.fullName,
            role: user.role
        }
    })
}


async function register(req, res, next) {
    const { email, password, contact, fullName, isSeller } = req.body;

    try {
        const existingUser = await userModel.findOne({
            $or: [
                { email },
                { contact }
            ]
        });

        if (existingUser) {
            return res.status(400).json({
                message: 'User with this email already exists',
                success: false
            });
        }

        const newUser = await userModel.create({
            email,
            password,
            contact,
            fullName,
            role: isSeller ? 'seller' : 'buyer'
        });

        await sendTokenResponse(newUser, res, 'User registered successfully');
    }
    catch (error) {
        error.status = 400;
        next(error)
    }
}

async function login(req, res, next) {
      const {email, password} = req.body;

      try{
         const user = await userModel.findOne({email});

         if(!user){
            return res.status(404).json({
                message: "Invalid email or password.",
                success: false
            })
         }

         const passwordValidation = await user.comparePassword(password);

         if(!passwordValidation){
            return res.status(400).json({
                message: "Invalid email or password.",
                success: false
            })
         }

         await sendTokenResponse(user, res, "User logged in successfully.");
      }
      catch(error){
        error.status = 400;
        next(error)
      }
}

async function googleAuthCallback(req, res, next) {
    const {id, displayName, emails, photos} = req.user;
    const email = emails[0].value;
    const photo = photos[0].value;

    const user = await userModel.findOne({email});

    if(!user){
       user = await userModel.create({
        email,
        googleId: id,
        fullName: displayName,
       })
    }

    const token = jwt.sign({id: user._id}, config.JWT_SECRET, {expiresIn: "7d"});

    res.cookie("token", token);

    

    res.redirect("http://localhost:5173/seller/dashboard");
}

async function getMe(req, res, next) {
    const user = req.user;
    console.log(user.id)

    return res.status(200).json({
        message: "User fetched successfully.",
        success: true,
        user
    });
}

export { register, login, googleAuthCallback, getMe };   