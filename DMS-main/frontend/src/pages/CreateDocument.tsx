import { useEffect, useState } from 'react';
import { Alert, Box, Button, Card, Checkbox, FormControlLabel, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { useAuth } from '../context/AuthContext';

export default function CreateDocument() {
 const {token,user}=useAuth(); const [cases,setCases]=useState<any[]>([]); const [users,setUsers]=useState<any[]>([]); const [message,setMessage]=useState(''); const [error,setError]=useState('');
 const [form,setForm]=useState<any>({case_id:'',title:'',document_type:'COMPLAINT',classification_level:1,content:'',complainant_name:'',complainant_statement:'',evidence_text:'',signature_name:'',signature_attestation:false,target_user_id:''});
 useEffect(()=>{(async()=>{const h={'Authorization':`Bearer ${token}`};const c=await fetch(`http://${window.location.hostname}:8000/cases/`,{headers:h});if(c.ok)setCases(await c.json());const u=await fetch(`http://${window.location.hostname}:8000/created-documents/recipients`,{headers:h});if(u.ok)setUsers(await u.json());})();},[token]);
 const submit=async(e:React.FormEvent)=>{e.preventDefault();setError('');setMessage('');try{const evidence=form.evidence_text.split('\n').map((x:string)=>x.trim()).filter(Boolean).map((title:string)=>({title}));const res=await fetch(`http://${window.location.hostname}:8000/created-documents/`,{method:'POST',headers:{'Authorization':`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify({...form,evidence,evidence_text:undefined})});const d=await res.json();if(!res.ok)throw new Error(d.detail||'Creation failed');setMessage(`${d.message} SHA-256: ${d.signature_digest}`);}catch(err:any){setError(err.message)}};
 return <Box sx={{maxWidth:900,mx:'auto'}}><Typography variant="h4" fontWeight={700}>Create official document</Typography><Typography color="text.secondary" sx={{mb:3}}>Create a typed complaint, statement, report, or order. The signed content is hashed and recorded in the audit trail.</Typography>{message&&<Alert severity="success" sx={{mb:2}}>{message}</Alert>}{error&&<Alert severity="error" sx={{mb:2}}>{error}</Alert>}
 <Card sx={{p:3}}><form onSubmit={submit}><Stack spacing={2}>
 <TextField select required label="Case" value={form.case_id} onChange={e=>setForm({...form,case_id:e.target.value})}>{cases.map(c=><MenuItem key={c.id} value={c.id}>{c.case_number}</MenuItem>)}</TextField>
 <TextField required label="Document title" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/>
 <TextField select label="Document type" value={form.document_type} onChange={e=>setForm({...form,document_type:e.target.value})}>{['COMPLAINT','STATEMENT','REPORT','GENERAL','ORDER'].map(x=><MenuItem key={x} value={x}>{x}</MenuItem>)}</TextField>
 <TextField select label="Classification level" value={form.classification_level} onChange={e=>setForm({...form,classification_level:Number(e.target.value)})}>{[1,2,3,4,5].map(x=><MenuItem key={x} value={x}>Level {x}</MenuItem>)}</TextField>
 {form.document_type==='ORDER'&&<TextField select required label="Lower-level official receiving order" value={form.target_user_id} onChange={e=>setForm({...form,target_user_id:e.target.value})}>{users.filter(u=>u.id!==user?.id).map(u=><MenuItem key={u.id} value={u.id}>{u.email} — L{u.clearance_level}</MenuItem>)}</TextField>}
 <TextField label="Complainant name" value={form.complainant_name} onChange={e=>setForm({...form,complainant_name:e.target.value})}/>
 <TextField multiline minRows={3} label="Complainant statement" value={form.complainant_statement} onChange={e=>setForm({...form,complainant_statement:e.target.value})}/>
 <TextField multiline minRows={3} label="Evidence (one item per line)" value={form.evidence_text} onChange={e=>setForm({...form,evidence_text:e.target.value})}/>
 <TextField required multiline minRows={8} label="Document content / order text" value={form.content} onChange={e=>setForm({...form,content:e.target.value})}/>
 <TextField required label="Signature name" value={form.signature_name} onChange={e=>setForm({...form,signature_name:e.target.value})}/>
 <FormControlLabel control={<Checkbox checked={form.signature_attestation} onChange={e=>setForm({...form,signature_attestation:e.target.checked})}/>} label="I attest that the above information is accurate and authorize this electronic signature record."/>
 <Button type="submit" variant="contained" size="large" disabled={!form.signature_attestation}>Create and sign document</Button>
 </Stack></form></Card></Box>;
}