// src/components/ChatBox.tsx
'use client'

import { useState, useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Send } from 'lucide-react'

interface Message {
  id: string
  sender: 'customer' | 'technician'
  content: string
  created_at: string
}

interface ChatBoxProps {
  requestId: string
  userType: 'customer' | 'technician'
}

export default function ChatBox({ requestId, userType }: ChatBoxProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    supabase
      .from('messages')
      .select('*')
      .eq('request_id', requestId)
      .order('created_at', { ascending: true })
      .then(({ data }) => setMessages(data as Message[]))

    const channel = supabase
      .channel(`chat-${requestId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `request_id=eq.${requestId}` }, payload => {
        setMessages(prev => [...prev, payload.new as Message])
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [requestId])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async () => {
    if (!newMessage.trim()) return
    await supabase.from('messages').insert({
      request_id: requestId,
      sender: userType,
      content: newMessage.trim()
    })
    setNewMessage('')
  }

  return (
    <div className="fixed inset-x-0 bottom-0 bg-black border-t-4 border-emerald-500 z-50">
      <div className="flex flex-col h-96">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map(msg => (
            <div key={msg.id} className={`flex ${msg.sender === userType ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-xs px-5 py-3 rounded-2xl ${msg.sender === userType ? 'bg-emerald-500 text-black' : 'bg-gray-800 text-white'}`}>
                <p className="text-lg">{msg.content}</p>
                <p className="text-xs opacity-70 mt-1 text-right">
                  {new Date(msg.created_at).toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 border-t border-gray-800">
          <div className="flex gap-3">
            <Input
              placeholder="כתוב הודעה..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              className="bg-gray-900 border-gray-700 text-white text-lg"
              dir="rtl"
            />
            <Button onClick={sendMessage} className="bg-emerald-500 hover:bg-emerald-600">
              <Send className="w-6 h-6" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}