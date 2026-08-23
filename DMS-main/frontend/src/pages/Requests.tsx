import { useEffect, useState } from 'react';
import { Alert, Box, Button, Card, Chip, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { useAuth } from '../context/AuthContext';

export default function Requests() {
  const { token } = useAuth();
  const [documents,setDocuments]=useState<any[]>([]);
  const [requests,setRequests]=useState<any[]>([]);
  const [open,setOpen]=useState(false);
  const [form,setForm]=useState({document_id:'',requested_permission:'VIEW',reason:''});
  const [message,setMessage]=useState(''); const [error,setError]=useState('');
  const headers={'Authorization':`Bearer ${token}`};
  const load=async()=>{const [d,r]=await Promise.all([
    fetch(`http://${window.location.hostname}:8000/documents/`,{headers}),
    fetch(`http://${window.location.hostname}:8000/requests/access`,{headers})
  ]); if(d.ok)setDocuments(await d.json()); if(r.ok)setRequests(await r.json());};
  useEffect(()=>{load();},[token]);
  const submit=async()=>{setError(''); const res=await fetch(`http://${window.location.hostname}:8000/requests/access`,{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify(form)}); const data=await res.json(); if(!res.ok){setError(data.detail||'Request failed');return;} setMessage(data.message);setOpen(false);setForm({document_id:'',requested_permission:'VIEW',reason:''});load();};
  return <Box>
    <Box sx={{display:'flex',justifyContent:'space-between',mb:3}}><Box><Typography variant="h4" fontWeight={700}>Access Requests</Typography><Typography color="text.secondary">Request access to documents that are not available to you.</Typography></Box><Button variant="contained" onClick={()=>setOpen(true)}>Request document access</Button></Box>
    {message&&<Alert severity="success" sx={{mb:2}}>{message}</Alert>}
    <Card><Box sx={{p:3}}><Typography variant="h6">My requests</Typography><Stack spacing={1.5} sx={{mt:2}}>
      {requests.map(r=><Card key={r.id} variant="outlined" sx={{p:2}}><Stack direction="row" justifyContent="space-between"><Box><Typography fontWeight={600}>{r.document_title}</Typography><Typography variant="body2" color="text.secondary">{r.requested_permission} • {r.reason}</Typography>{r.review_note&&<Typography variant="caption">Admin note: {r.review_note}</Typography>}</Box><Chip label={r.status} color={r.status==='APPROVED'?'success':r.status==='REJECTED'?'error':'warning'}/></Stack></Card>)}
      {!requests.length&&<Typography color="text.secondary">No access requests yet.</Typography>}
    </Stack></Box></Card>
    <Dialog open={open} onClose={()=>setOpen(false)} fullWidth maxWidth="sm"><DialogTitle>Request document access</DialogTitle><DialogContent><Stack spacing={2} sx={{pt:1}}>
      {error&&<Alert severity="error">{error}</Alert>}
      <TextField select required label="Document" value={form.document_id} onChange={e=>setForm({...form,document_id:e.target.value})}>{documents.map(d=><MenuItem key={d.id} value={d.id}>{d.title}</MenuItem>)}</TextField>
      <TextField select label="Permission" value={form.requested_permission} onChange={e=>setForm({...form,requested_permission:e.target.value})}><MenuItem value="VIEW">View</MenuItem><MenuItem value="DOWNLOAD">Download</MenuItem></TextField>
      <TextField required multiline minRows={3} label="Reason / operational need" value={form.reason} onChange={e=>setForm({...form,reason:e.target.value})}/>
    </Stack></DialogContent><DialogActions><Button onClick={()=>setOpen(false)}>Cancel</Button><Button variant="contained" onClick={submit} disabled={!form.document_id||form.reason.trim().length<5}>Submit request</Button></DialogActions></Dialog>
  </Box>;
}