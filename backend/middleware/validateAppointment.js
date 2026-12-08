const mongoose=require('mongoose');
module.exports=(req,res,next)=>{
 const {doctorId,date,timeSlot,visitType}=req.body;
 const parsed=new Date(date);
 const today=new Date(); today.setUTCHours(0,0,0,0);
 if(!mongoose.isValidObjectId(doctorId)||typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||isNaN(parsed)||parsed.toISOString().slice(0,10)!==date||parsed<today||!['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30'].includes(timeSlot)||!['in-person','video'].includes(visitType)){
 return res.status(400).json({success:false,message:'Invalid doctor, date, time slot or visit type'});
 }
 req.body.date=parsed; next();
};
