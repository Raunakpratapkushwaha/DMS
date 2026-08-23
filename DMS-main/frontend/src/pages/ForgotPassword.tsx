import { useState } from 'react';
import { Alert, Box, Button, Card, Stack, TextField, Typography } from '@mui/material';
import { Link } from 'react-router-dom';

export default function ForgotPassword() {
  const [form, setForm] = useState({ email: '', department: '', role: '', reason: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setMessage('');
    try {
      const res = await fetch(`http://${window.location.hostname}:8000/requests/password-reset`, {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ ...form, verification_details: { submitted_at: new Date().toISOString() } })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Request failed');
      setMessage(data.message);
    } catch (err:any) { setError(err.message); }
  };
  return <Box sx={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',p:2}}>
    <Card sx={{p:4,width:'100%',maxWidth:520}}>
      <Typography variant="h4" fontWeight={700}>Request password reset</Typography>
      <Typography color="text.secondary" sx={{mt:1,mb:3}}>Submit your account details for administrator verification. For security, an administrator sets the reset password only after reviewing the request.</Typography>
      {message && <Alert severity="success" sx={{mb:2}}>{message}</Alert>}
      {error && <Alert severity="error" sx={{mb:2}}>{error}</Alert>}
      <form onSubmit={submit}><Stack spacing={2}>
        <TextField required label="Registered email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>
        <TextField label="Department" helperText="Used as a verification detail" value={form.department} onChange={e=>setForm({...form,department:e.target.value})}/>
        <TextField label="Role" helperText="Used as a verification detail" value={form.role} onChange={e=>setForm({...form,role:e.target.value})}/>
        <TextField required multiline minRows={3} label="Reason for reset request" value={form.reason} onChange={e=>setForm({...form,reason:e.target.value})}/>
        <Button type="submit" variant="contained" size="large">Send request to administrator</Button>
        <Button component={Link} to="/login">Back to sign in</Button>
      </Stack></form>
    </Card>
  </Box>;
}