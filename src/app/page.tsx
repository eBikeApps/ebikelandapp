// src/app/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Loader2 } from 'lucide-react'

export default function Home() {
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const isTechnician = localStorage.getItem('technician_id')
    if (isTechnician) window.location.href = '/technician/dashboard'
  }, [])

  const sendOtp = async () => {
    if (!phone || phone.length < 9) return alert('הכנס מספר תקין')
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
    else window.location.href = '/dashboard'
  }

  const skipToCustomer = () => {
    localStorage.setItem('ebikeland-skip', 'true')
    window.location.href = '/dashboard'
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6">
      <Card className="w-full max-w-md bg-gray-900 border-gray-800 p-10 rounded-3xl shadow-2xl">
        <h1 className="text-6xl font-black text-center text-emerald-500 mb-10">eBikeLand</h1>

        {step === 'phone' ? (
          <>
            <p className="text-center text-gray-400 mb-8 text-lg">כניסה מהירה עם מספר טלפון</p>
            <div className="flex gap-3 mb-8">
              <div className="bg-emerald-900/50 px-5 py-4 rounded-xl text-emerald-300 font-bold">+972</div>
              <Input
                placeholder="501234567"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="text-2xl bg-gray-800 border-none text-white"
                dir="ltr"
              />
            </div>

            <Button onClick={sendOtp} disabled={loading} className="w-full h-16 text-2xl bg-emerald-500 hover:bg-emerald-600 text-black font-bold mb-4">
              {loading ? <Loader2 className="animate-spin" /> : 'שלח קוד'}
            </Button>

            <Button onClick={skipToCustomer} variant="outline" className="w-full border-gray-600 text-gray-400 mb-8">
              דלג (לבדיקות)
            </Button>

            <Button
              onClick={() => window.location.href = '/technician/login'}
              className="w-full h-16 text-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-black font-bold"
            >
              כניסת טכנאי
            </Button>
          </>
        ) : (
          <>
            <p className="text-center text-gray-400 mb-8">הקוד נשלח!</p>
            <Input
              placeholder="123456"
              value={otp}
              onChange={e => setOtp(e.target.value)}
              className="text-4xl text-center bg-gray-800 border-none text-white mb-8"
              maxLength={6}
            />
            <Button onClick={verifyOtp} disabled={loading || otp.length < 6} className="w-full h-16 text-2xl bg-emerald-500 hover:bg-emerald-600 text-black font-bold">
              כניסה
            </Button>
          </>
        )}
      </Card>
    </div>
  )
}