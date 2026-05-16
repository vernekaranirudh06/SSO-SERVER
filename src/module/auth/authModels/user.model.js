
import mongoose from "mongoose";
import bcrypt from 'bcrypt'

const userSchema= new mongoose.Schema({
    email:{
        type:String,
        required: true,
        unique:true,
        lowercase:true,
        trim:true,
    },
    password:{
        type:String,
        required:true,
    },
    name:{
        type:String,
        required:true,
        trim:true,
    },
    isActive: {
    type: Boolean,
    default: true
    },
    role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
}
    

},{timestamps:true});


//Pre hook
userSchema.pre("save",async function (){
    if(!this.isModified('password')) return ;
    this.password= await bcrypt.hash(this.password,12);
})

//Methods 
userSchema.methods.comparePassword=async function (password){
    if(!password){
        throw new Error("Password is required");
    }
    return bcrypt.compare(password,this.password);
}

export const User= mongoose.model('User',userSchema);