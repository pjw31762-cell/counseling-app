'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { TipTapEditor } from '@/components/editor/TipTapEditor'
import { ArrowLeft, Save } from 'lucide-react'
import Link from 'next/link'

export default function NewJournalPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const clientIdFromUrl = searchParams.get('clientId')
  const supabase = createClient()

  const [clients, setClients] = useState<any[]>([])
  const [selectedClientId, setSelectedClientId] = useState(clientIdFromUrl || '')
  const [sessionNumber, setSessionNumber] = useState('1')
  const [type, setType] = useState('개인')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fetchClients = async () => {
      const { data } = await supabase.from('clients').select('id, name').order('name')
      if (data) setClients(data)
    }
    fetchClients()
  }, [supabase])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedClientId) {
      alert('내담자를 선택해주세요.')
      return
    }

    setLoading(true)
    
    const { data: { user } } = await supabase.auth.getUser()
    
    const { error } = await supabase.from('journals').insert({
      client_id: selectedClientId,
      counselor_id: user?.id,
      session_number: parseInt(sessionNumber),
      type,
      date,
      content,
    })

    if (error) {
      alert(error.message)
    } else {
      alert('상담 일지가 성공적으로 저장되었습니다.')
      router.push('/dashboard')
    }
    setLoading(false)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center space-x-4">
        <Link href="/dashboard">
          <Button variant="ghost" size="icon">
            <ArrowLeft size={20} />
          </Button>
        </Link>
        <h2 className="text-3xl font-bold tracking-tight text-slate-800">새 상담 일지 작성</h2>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>상담 기본 정보</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="client">내담자 선택</Label>
                <Select value={selectedClientId} onValueChange={setSelectedClientId}>
                  <SelectTrigger>
                    <SelectValue placeholder="내담자를 선택하세요" />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.map((client) => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">상담 일자</Label>
                <Input
                  id="date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="session">상담 회기</Label>
                <Input
                  id="session"
                  type="number"
                  min="1"
                  value={sessionNumber}
                  onChange={(e) => setSessionNumber(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">상담 유형</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="개인">개인 상담</SelectItem>
                    <SelectItem value="가족">가족 상담</SelectItem>
                    <SelectItem value="집단">집단 상담</SelectItem>
                    <SelectItem value="전화">전화 상담</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>상담 내용</Label>
              <TipTapEditor content={content} onChange={setContent} />
            </div>
          </CardContent>
          <CardFooter className="flex justify-end space-x-4 border-t px-6 py-4">
            <Button variant="outline" type="button" onClick={() => router.back()}>취소</Button>
            <Button type="submit" disabled={loading}>
              <Save size={18} className="mr-2" />
              {loading ? '저장 중...' : '일지 저장'}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  )
}
