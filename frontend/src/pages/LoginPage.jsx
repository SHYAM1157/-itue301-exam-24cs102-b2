import React,{useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {useAuth} from '../AuthContext';
import {api} from '../api';
export default function LoginPage(){
 const [register,setRegister]=useState(false),[form,setForm]=useState({name:'',email:'',phone:'',password:''}),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 const {login}=useAuth(),navigate=useNavigate();
 async function submit(e){e.preventDefault();setBusy(true);setMessage('');try{if(register){await api('/auth/register',{method:'POST',body:form});setRegister(false);setMessage('Registration successful. Please log in.');}else{const data=await api('/auth/login',{method:'POST',body:form});login(data);navigate(data.user.role==='doctor'?'/doctor':'/book');}}catch(e){setMessage(e.message);}finally{setBusy(false);}}
 const field=(name,type='text')=><label>{name}<input required type={type} value={form[name]} onChange={e=>setForm({...form,[name]:e.target.value})}/></label>;
 return <section className="panel narrow"><small>CLINIC APPOINTMENTS</small><h1>{register?'Create patient account':'Welcome back'}</h1><form onSubmit={submit}>{register&&field('name')}{field('email','email')}{register&&field('phone','tel')}{field('password','password')}<button disabled={busy}>{busy?'Please wait…':register?'Register':'Login'}</button></form><p role="status">{message}</p><button className="secondary" onClick={()=>{setRegister(!register);setMessage('')}}>{register?'Back to login':'Register as patient'}</button></section>;
}
