import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required"],
        trim: true
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
        lowercase: true,
        trim: true,
        index: true // মিলিয়ন ইউজারের মধ্যেও মিলিসেকেন্ডে খুঁজে বের করার জন্য
    },
    password: {
        type: String,
        required: [true, "Password is required"],
        minlength: 6,
        select: false // সাধারণ কোয়েরিতে যেন পাসওয়ার্ড হ্যাশ ফাঁস না হয়
    },
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user"
    }
}, {
    timestamps: true
});

export default mongoose.model('User', userSchema);
