require('dotenv').config();
const express=require('express'), mongoose=require('mongoose'), bcrypt=require('bcrypt'), jwt=require('jsonwebtoken'), cors=require('cors'), NodeCache=require('node-cache');
const User=require('./models/User'), Doctor=require('./models/Doctor'), Appointment=require('./models/Appointment');
const authGuard=require('./middleware/authGuard'), authorize=require('./middleware/authorize'), validateAppointment=require('./middleware/validateAppointment');
const events=require('./events/appointmentEvents');
require('./listeners/reminderListener');
const app=express(), cache=new NodeCache({stdTTL:60});
app.use(require('./middleware/requestLogger'));
app.use(cors({exposedHeaders:['X-Cache']})); app.use(express.json());
const router=express.Router();
const wrap=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
const fail=(res,status,message)=>res.status(status).json({success:false,message});
router.post('/auth/register',wrap(async(req,res)=>{
 const {name,email,password,phone}=req.body;
 if(typeof password!=='string'||password.length<6) return fail(res,400,'Password must have at least 6 characters');
 const user=await User.create({name,email,password:await bcrypt.hash(password,10),phone,role:'patient'});
 res.status(201).json({success:true,user:{id:user.id,name:user.name,email:user.email,role:user.role}});
}));
router.post('/auth/login',wrap(async(req,res)=>{
 const {email,password}=req.body;
 if(typeof email!=='string'||typeof password!=='string')return fail(res,400,'Email and password required');
 const user=await User.findOne({email:email.trim().toLowerCase()}).select('+password');
 if(!user||!await bcrypt.compare(password,user.password))return fail(res,401,'Invalid credentials');
 const token=jwt.sign({id:user.id,role:user.role},process.env.JWT_SECRET,{expiresIn:'1h'});
 res.json({success:true,token,user:{id:user.id,name:user.name,email:user.email,role:user.role}});
}));
router.get('/doctors',wrap(async(req,res)=>{
 let doctors=cache.get('doctors:all');
 if(doctors){res.set('X-Cache','HIT');return res.json(doctors);}
 doctors=await Doctor.find().lean(); cache.set('doctors:all',doctors); res.set('X-Cache','MISS').json(doctors);
}));
router.patch('/doctors/:id',authGuard,authorize('doctor'),wrap(async(req,res)=>{
 const doctor=await Doctor.findById(req.params.id);
 if(!doctor)return fail(res,404,'Doctor not found');
 doctor.isAvailable=!doctor.isAvailable; await doctor.save(); cache.del('doctors:all');res.json(doctor);
}));
router.post('/appointments',authGuard,authorize('patient'),validateAppointment,wrap(async(req,res)=>{
 const {doctorId,date,timeSlot,visitType}=req.body;
 const doctor=await Doctor.findById(doctorId);
 if(!doctor||!doctor.isAvailable)return fail(res,400,'Doctor is not available');
 if(await Appointment.findOne({doctorId,date,timeSlot,status:{$ne:'cancelled'}}))return fail(res,409,'Slot already taken');
 const fee=Math.round(doctor.consultationFee*(visitType==='video'?0.8:1));
 const appointment=await Appointment.create({appointmentNo:'MS'+Date.now()+require('crypto').randomBytes(4).toString('hex'),patientId:req.user.id,doctorId,date,timeSlot,visitType,fee});
 res.status(201).json(appointment);
 events.emit('appointment-booked',{appointmentNo:appointment.appointmentNo,doctorName:doctor.name,date,timeSlot});
}));
router.get('/appointments/my',authGuard,authorize('patient'),wrap(async(req,res)=>{
 res.json(await Appointment.find({patientId:req.user.id}).sort({date:-1}).populate('doctorId','name specialization'));
}));
router.patch('/appointments/:id/cancel',authGuard,authorize('patient'),wrap(async(req,res)=>{
 const a=await Appointment.findOne({appointmentNo:req.params.id});
 if(!a)return fail(res,404,'Appointment not found');
 if(String(a.patientId)!==req.user.id)return fail(res,403,'Not your appointment');
 const updated=await Appointment.findOneAndUpdate({_id:a._id,status:'booked'},{$set:{status:'cancelled'}},{new:true}).populate('doctorId','name specialization');
 if(!updated)return fail(res,400,'Only booked appointments can be cancelled');
 res.json(updated);
}));
router.patch('/appointments/:id/status',authGuard,authorize('doctor'),wrap(async(req,res)=>{
 const a=await Appointment.findOne({appointmentNo:req.params.id});
 if(!a)return fail(res,404,'Appointment not found');
 const order=['booked','checked-in','in-consultation','completed'];
 const index=order.indexOf(a.status);
 if(index<0||index===3||req.body.status!==order[index+1])return fail(res,400,'Invalid status transition');
 const updated=await Appointment.findOneAndUpdate({_id:a._id,status:a.status},{$set:{status:req.body.status}},{new:true});
 if(!updated)return fail(res,409,'Status changed; retry');
 res.json(updated);
}));
app.use('/api/v1',router);
app.use((req,res)=>fail(res,404,'Route not found'));
app.use((err,req,res,next)=>{
 if(err.name==='ValidationError')return res.status(400).json({success:false,message:'Validation failed',errors:Object.values(err.errors).map(e=>e.message)});
 if(err.code===11000)return fail(res,409,err.keyPattern?.email?'Email already registered':'Slot or unique identifier already taken');
 if(err.name==='CastError'||err.status===400)return fail(res,400,'Invalid input');
 console.error(err.message);res.status(500).json({success:false,message:'Internal server error'});
});
async function start(){
 if(!process.env.MONGO_URI||!process.env.JWT_SECRET)throw Error('Configure .env first');
 await mongoose.connect(process.env.MONGO_URI); await Promise.all([User.init(),Doctor.init(),Appointment.init()]);
 app.listen(process.env.PORT||5000,()=>console.log('MediSlot API ready'));
}
start().catch(err=>{console.error(err.message);process.exit(1);});
