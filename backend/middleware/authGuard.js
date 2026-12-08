const jwt=require('jsonwebtoken');
module.exports=(req,res,next)=>{
 try {
  const header=req.headers.authorization;
  if(!header?.startsWith('Bearer ')) throw Error();
  const {id,role}=jwt.verify(header.slice(7),process.env.JWT_SECRET);
  req.user={id,role}; next();
 } catch {res.status(401).json({success:false,message:'Invalid or expired token'});}
};
