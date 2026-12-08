import React from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {useAuth} from '../AuthContext';
export default function NavBar(){
 const {token,role,logout,user}=useAuth(),navigate=useNavigate();
 return <nav><Link className="brand" to="/">✚ MediSlot</Link><div>{token?(<>{role==='patient'&&<><Link to="/book">Book</Link><Link to="/my-appointments">My appointments</Link></>}{role==='doctor'&&<Link to="/doctor">Doctor panel</Link>}<span>{user?.name}</span><button onClick={()=>{logout();navigate('/')}}>Logout</button></>):<Link to="/">Login</Link>}</div></nav>;
}
