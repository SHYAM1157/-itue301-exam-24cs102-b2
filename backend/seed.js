require('dotenv').config();
const mongoose=require('mongoose'), Doctor=require('./models/Doctor'), User=require('./models/User'), bcrypt=require('bcrypt');
(async()=>{
 await mongoose.connect(process.env.MONGO_URI);
 for(const d of [{name:'Dr. Mehta',specialization:'Cardiology',consultationFee:500,isAvailable:true},{name:'Dr. Shah',specialization:'Dermatology',consultationFee:650,isAvailable:true},{name:'Dr. Patel',specialization:'Neurology',consultationFee:900,isAvailable:false}])await Doctor.updateOne({name:d.name},{$setOnInsert:d},{upsert:true});
 await User.updateOne({email:'doctor@medislot.test'},{$setOnInsert:{name:'Demo Doctor',email:'doctor@medislot.test',password:await bcrypt.hash('Doctor123!',10),phone:'9876543210',role:'doctor'}},{upsert:true});
 console.log('Seed complete. Local demo doctor: doctor@medislot.test / Doctor123!');
 await mongoose.disconnect();
})().catch(e=>{console.error(e.message);process.exit(1);});
