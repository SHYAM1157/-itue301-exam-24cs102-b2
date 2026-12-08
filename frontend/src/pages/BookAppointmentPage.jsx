import React,{useState,useEffect} from 'react';
import {useAuth} from '../AuthContext';
import {api} from '../api';
import {useNavigate} from 'react-router-dom';
const slots=['09:00','09:30','10:00','10:30','11:00','11:30','12:00','12:30'];
export default function BookAppointmentPage(){
 const {token,logout}=useAuth(),navigate=useNavigate();
 const [doctors,setDoctors]=useState([]),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 const [doctorId,setDoctor]=useState(''),[date,setDate]=useState(''),[timeSlot,setSlot]=useState(slots[0]),[visitType,setType]=useState('in-person');
 useEffect(()=>{api('/doctors').then(setDoctors).catch(e=>setMessage(e.message)).finally(()=>setLoading(false));},[]);
 const doctor=doctors.find(d=>d._id===doctorId);
 const fee=doctor?Math.round(doctor.consultationFee*(visitType==='video'?0.8:1)):0;
 async function book(e){e.preventDefault();setBusy(true);setMessage('');try{const a=await api('/appointments',{method:'POST',token,body:{doctorId,date,timeSlot,visitType}});setMessage('Booked successfully: '+a.appointmentNo);}catch(e){if(e.status===401){logout();navigate('/');}else setMessage(e.message);}finally{setBusy(false);}}
 return <section className="panel narrow"><small>PATIENT PORTAL</small><h1>Book appointment</h1>{loading?<p>Loading doctors…</p>:<form onSubmit={book}><label>Doctor<select required value={doctorId} onChange={e=>setDoctor(e.target.value)}><option value="">Select doctor</option>{doctors.map(d=><option key={d._id} value={d._id} disabled={!d.isAvailable}>{d.name} — {d.specialization} (₹{d.consultationFee}){!d.isAvailable?' — unavailable':''}</option>)}</select></label><label>Date<input required type="date" min={new Date().toISOString().slice(0,10)} value={date} onChange={e=>setDate(e.target.value)}/></label><label>Time slot<select value={timeSlot} onChange={e=>setSlot(e.target.value)}>{slots.map(s=><option key={s}>{s}</option>)}</select></label><label>Visit type<select value={visitType} onChange={e=>setType(e.target.value)}><option>in-person</option><option>video</option></select></label><div className="fee">Payable fee: ₹{fee}</div><button disabled={busy}>{busy?'Booking…':'Confirm appointment'}</button></form>}<p role="status">{message}</p></section>;
}
