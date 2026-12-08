import React,{useState,useEffect} from 'react';
import {useAuth} from '../AuthContext';
import {useNavigate} from 'react-router-dom';
import {api} from '../api';
import AppointmentCard from '../components/AppointmentCard';
export default function MyAppointmentsPage(){
 const {token,logout}=useAuth(),navigate=useNavigate();
 const [appointments,setAppointments]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[status,setStatus]=useState('All'),[type,setType]=useState('All');
 useEffect(()=>{api('/appointments/my',{token}).then(setAppointments).catch(e=>{if(e.status===401){logout();navigate('/');}else setError('Unable to load your appointments. Please try again.');}).finally(()=>setLoading(false));},[token]);
 async function cancel(id){try{const updated=await api('/appointments/'+id+'/cancel',{method:'PATCH',token});setAppointments(prev=>prev.map(a=>a.appointmentNo===id?updated:a));}catch(e){if(e.status===401){logout();navigate('/');}else setError(e.message);}}
 const filtered=appointments.filter(a=>(status==='All'||a.status===status)&&(type==='All'||a.visitType===type));
 return <section><h1>My appointments</h1><div className="filters"><label>Status<select value={status} onChange={e=>setStatus(e.target.value)}>{['All','booked','checked-in','in-consultation','completed','cancelled'].map(s=><option key={s}>{s}</option>)}</select></label><label>Visit type<select value={type} onChange={e=>setType(e.target.value)}>{['All','in-person','video'].map(s=><option key={s}>{s}</option>)}</select></label></div>{loading&&<p>Loading appointments…</p>}{error&&<p role="alert">{error}</p>}<div className="cards">{filtered.map(a=><AppointmentCard key={a._id} {...a} doctorName={a.doctorId?.name||'Unknown doctor'} onCancel={cancel}/>)}</div>{!loading&&!filtered.length&&<p>No matching appointments.</p>}</section>;
}
