import { createClient } from '@/utils/supabase/server'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, FilePlus, Calendar, Clock, Edit } from 'lucide-react'
import Link from 'next/link'
import { format } from 'date-fns'
import { ko } from 'date-fns/locale'

export default async function ClientDetailPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()
  const { id } = await params

  // Fetch client details
  const { data: client } = await supabase
    .from('clients')
    .select('*')
    .eq('id', id)
    .single()

  // Fetch client journals
  const { data: journals } = await supabase
    .from('journals')
    .select('*')
    .eq('client_id', id)
    .order('date', { ascending: false })

  if (!client) {
    return <div>내담자를 찾을 수 없습니다.</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/clients">
            <Button variant="ghost" size="icon">
              <ArrowLeft size={20} />
            </Button>
          </Link>
          <h2 className="text-3xl font-bold tracking-tight text-slate-800">{client.name} 내담자 상세</h2>
        </div>
        <div className="flex space-x-2">
          <Link href={`/journals/new?clientId=${client.id}`}>
            <Button>
              <FilePlus size={18} className="mr-2" />
              새 일지 작성
            </Button>
          </Link>
          <Button variant="outline">
            <Edit size={18} className="mr-2" />
            정보 수정
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Client Info Card */}
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>기본 정보</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <InfoRow label="생년월일" value={client.birth_date || '-'} />
            <InfoRow label="성별" value={client.gender || '-'} />
            <InfoRow label="연락처" value={client.contact || '-'} />
            <InfoRow label="등록일" value={new Date(client.created_at).toLocaleDateString()} />
            <div className="pt-4 border-t">
              <p className="font-semibold mb-2">메모</p>
              <p className="text-slate-600 whitespace-pre-wrap">{client.memo || '기록된 메모가 없습니다.'}</p>
            </div>
          </CardContent>
        </Card>

        {/* Journals Timeline */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>상담 기록 ({journals?.length || 0}건)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {journals && journals.length > 0 ? (
                journals.map((journal) => (
                  <div key={journal.id} className="relative pl-6 border-l pb-6 last:pb-0">
                    <div className="absolute left-[-5px] top-0 w-2.5 h-2.5 rounded-full bg-blue-500" />
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2 text-sm font-semibold">
                          <span className="px-2 py-0.5 bg-slate-100 rounded text-slate-600">
                            {journal.session_number}회기
                          </span>
                          <span className="text-slate-500">{journal.type}</span>
                        </div>
                        <div className="flex items-center text-xs text-slate-400">
                          <Calendar size={14} className="mr-1" />
                          {format(new Date(journal.date), 'PPP', { locale: ko })}
                        </div>
                      </div>
                      <div 
                        className="text-sm text-slate-700 line-clamp-3 prose prose-sm max-w-none"
                        dangerouslySetInnerHTML={{ __html: journal.content }}
                      />
                      <Button variant="link" size="sm" className="h-auto p-0 text-blue-600">상세 보기</Button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-slate-500 text-sm italic">기록된 상담 일지가 없습니다.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-slate-50 last:border-0">
      <span className="text-slate-500">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  )
}
