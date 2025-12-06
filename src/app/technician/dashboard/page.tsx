// src/app/technician/dashboard/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import ChatBox from '@/components/ChatBox'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { MapPin, Phone } from 'lucide-react'

export default function TechnicianDashboard() {
  const [requests, setRequests] = useState<any[]>([])
  const [currentRequestId, setCurrentRequestId] = useState<string | null>(null)

  useEffect(() => {
    const technicianId = localStorage.getItem('technician_id')
    if (!technicianId) {
      window.location.href = '/technician/login'
      return
    }

    // טעינה ראשונית
    supabase
      .from('requests')
      .select('*')
      .eq('status', 'waiting')
      .order('created_at', { ascending: false })
      .then(({ data }) => setRequests(data || []))

    // האזנה בזמן אמת
    const channel = supabase
      .channel('new-requests')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'requests', filter: 'status=eq.waiting' }, payload => {
        setRequests(prev => [payload.new, ...prev])
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  const takeRequest = async (id: string) => {
    const technicianName = localStorage.getItem('technician_name') || 'טכנאי'

    const { error } = await supabase
      .from('requests')
      .update({
        status: 'taken',
        technician_name: technicianName,
        technician_phone: '050-1234567',
        technician_photo: `https://api.dicebear.com/7.x/avataaars/svg?seed=${technicianName}`
      })
      .eq('id', id)

    if (!error) {
      setCurrentRequestId(id)
      alert('לקחת את הקריאה! הלקוח רואה אותך עכשיו')
    }
  }

  return (
    <div className="min-h-screen bg-black text-white p-4 pb-96">
      <h1 className="text-4xl font-bold text-center text-emerald-500 mb-8">
        טכנאי – קריאות פתוחות
      </h1>

      <div className="max-w-2xl mx-auto space-y-6">
        {requests.length === 0 ? (
          <Card className="bg-gray-900 p-10 text-center">
            <p className="text-2xl text-gray-400">אין קריאות כרגע...</p>
          </Card>
        ) : (
          requests.map(req => (
            <Card key={req.id} className="bg-gray-900 border-2 border-emerald-500 p-6 rounded-2xl">
              <div className="flex justify-between items-start gap-4">
                <div className="space-y-3">
                  <p className="text-2xl font-bold flex items-center gap-3">
                    <Phone className="w-6 h-6" /> {req.phone}
                  </p>
                  <p className="text-xl flex items-center gap-3">
                    <MapPin className="w-6 h-6" /> {req.address}
                  </p>
                  {req.image && (
                    <img src={req.image} alt="תקלה" className="w-full rounded-lg border border-gray-700 mt-4" />
                  )}
                </div>

                <Button
                  onClick={() => takeRequest(req.id)}
                  className="h-16 px-10 text-xl font-bold bg-emerald-500 hover:bg-emerald-600 text-black"
                >
                  אני לוקח!
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>

      {currentRequestId && <ChatBox requestId={currentRequestId} userType="technician" />}
    </div>
  )
}