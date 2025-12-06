// src/app/technician/login/page.tsx
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Loader2 } from 'lucide-react'

export default function TechnicianLogin() {
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [loading, setLoading] = useState(false)

  const sendOtp = async () => {
    if (!phone) return alert('הכנס מספר טלפון')
    setLoading(true)
    const { error } = await supabase.auth.signInWithOtp({
      phone: '+972' + phone.replace(/^0/, '')
    })
    setLoading(false)
    if (error) alert(error.message)
    else setStep('otp')
  }

  const verifyOtp = async () => {
    setLoading(true)
    const { error } = await supabase.auth.verifyOtp({
      phone: '+972' + phone.replace(/^0/, ''),
      token: otp,
      type: 'sms'
    })
    setLoading(false)
    if (error) alert(error.message)
    else {
      localStorage.setItem('technician_id', 'tech-' + phone)
      localStorage.setItem('technician_name', 'יוסי המהיר') // אפשר לשנות
      window.location.href = '/technician/dashboard'
    }
  }

  const skip = () => {
    localStorage.setItem('technician_id', 'tech-yossi')
    localStorage.setItem('technician_name', 'יוסי המהיר')
    window.location.href = '/technician/dashboard'
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6">
      <div className="bg-gray-900 rounded-3xl p-10 max-w-md w-full border-4 border-emerald-500 shadow-2xl">
        <h1 className="text-5xl font-black text-center text-emerald-500 mb-10">
          כניסת טכנאי
        </h1>

        {step === 'phone' ? (
          <>
            <Input
              placeholder="0501234567"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              className="text-2xl text-center bg-gray-800 border-none text-white mb-8 h-16"
              dir="ltr"
            />
            <Button onClick={sendOtp} disabled={loading} className="w-full h-16 text-2xl bg-emerald-500 hover:bg-emerald-600 text-black font-bold mb-4">
              שלח קוד
            </Button>
            <Button onClick={skip} variant="outline" className="w-full">
              דלג (לבדיקות)
            </Button>
          </>
        ) : (
          <>
            <Input
              placeholder="123456"
              value={otp}
              onChange={e => setOtp(e.target.value)}
              className="text-4xl text-center bg-gray-800 border-none text-white mb-8 h-16"
              maxLength={6}
            />
            <Button onClick={verifyOtp} disabled={loading} className="w-full h-16 text-2xl bg-emerald-500 hover:bg-emerald-600 text-black font-bold">
              כניסה
            </Button>
          </>
        )}
      </div>
    </div>
  )
}