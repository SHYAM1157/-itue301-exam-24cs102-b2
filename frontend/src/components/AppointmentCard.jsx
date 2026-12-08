import React from 'react';
const colors={booked:'#2563eb','checked-in':'#0d9488','in-consultation':'#ea580c',completed:'#15803d',cancelled:'#64748b'};
export default function AppointmentCard({appointmentNo,doctorName,date,timeSlot,visitType,status,fee,onCancel}){
 return <article className="appointment"><div className="spread"><strong>{appointmentNo}</strong><span className="badge" style={{background:colors[status]}}>{status}</span></div><h3>{doctorName}</h3><p>{new Date(date).toLocaleDateString('en-GB',{timeZone:'UTC'})} · {timeSlot}</p><p>{visitType} {visitType==='video'&&<span className="video">VIDEO</span>}</p><div className="spread"><strong>₹{fee}</strong>{status==='booked'&&<button className="danger" onClick={()=>onCancel(appointmentNo)}>Cancel</button>}</div></article>;
}
