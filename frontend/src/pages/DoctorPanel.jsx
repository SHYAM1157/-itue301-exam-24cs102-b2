import React,{useState} from 'react';
import {useAuth} from '../AuthContext';
import {api} from '../api';
export default function DoctorPanel(){
 const {token}=useAuth(),[id,setId]=useState(''),[status,setStatus]=useState('checked-in'),[message,setMessage]=useState('');
 async function submit(e){e.preventDefault();try{const a=await api('/appointments/'+encodeURIComponent(id)+'/status',{method:'PATCH',body:{status},token});setMessage('Updated: '+a.status);}catch(e){setMessage(e.message);}}
 return <section className="panel narrow"><small>DOCTOR TOOLS</small><h1>Doctor Panel</h1><form onSubmit={submit}><label>Appointment number<input required value={id} onChange={e=>setId(e.target.value)}/></label><label>Next status<select value={status} onChange={e=>setStatus(e.target.value)}>{['checked-in','in-consultation','completed'].map(s=><option key={s}>{s}</option>)}</select></label><button>Update status</button></form><p>{message}</p></section>;
}
