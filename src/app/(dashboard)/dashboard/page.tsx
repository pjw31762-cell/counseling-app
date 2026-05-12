import { createClient } from '@/utils/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, FileText, Calendar, TrendingUp } from 'lucide-react'
import { format } from 'date-fns'
import { ko } from 'date-fns/locale'

export default async function DashboardPage() {
  const supabase = await createClient()

  // Fetch some summary stats
  const { count: clientCount } = await supabase
    .from('clients')
    .select('*', { count: 'exact', head: true })

  const { count: journalCount } = await supabase
    .from('journals')
    .select('*', { count: 'exact', head: true })

  // Fetch recent journals
  const { data: recentJournals } = await supabase
    .from('journals')
    .select('*, clients(name)')
    .order('date', { ascending: false })
    .limit(5)

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-slate-800">대시보드</h2>
        <p className="text-slate-500">최근 상담 현황 및 통계 요약입니다.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="전체 내담자"
          value={clientCount?.toString() || '0'}
          icon={<Users className="text-blue-600" size={20} />}
          description="현재 등록된 전체 내담자 수"
        />
        <StatCard
          title="전체 상담 회기"
          value={journalCount?.toString() || '0'}
          icon={<FileText className="text-green-600" size={20} />}
          description="작성된 전체 상담 일지 수"
        />
        <StatCard
          title="이번 달 상담"
          value="12" // Placeholder
          icon={<Calendar className="text-purple-600" size={20} />}
          description="이번 달 진행된 상담 횟수"
        />
        <StatCard
          title="증가율"
          value="+15%" // Placeholder
          icon={<TrendingUp className="text-orange-600" size={20} />}
          description="전월 대비 상담 증가율"
        />
      </div>

      {/* Recent Activity */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>최근 상담 일지</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {recentJournals && recentJournals.length > 0 ? (
                recentJournals.map((journal) => (
                  <div key={journal.id} className="flex items-center">
                    <div className="ml-4 space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {(journal.clients as any)?.name} - {journal.session_number}회기 ({journal.type})
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(journal.date), 'PPP', { locale: ko })}
                      </p>
                    </div>
                    <div className="ml-auto font-medium">
                      <Button variant="ghost" size="sm">보기</Button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-slate-500 text-sm italic">기록된 상담 일지가 없습니다.</p>
              )}
            </div>
          </CardContent>
        </Card>
        
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>공지사항 / 팁</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-3 bg-blue-50 rounded-lg text-sm text-blue-800">
                내담자 정보를 정기적으로 업데이트하여 정확한 상담을 유지하세요.
              </div>
              <div className="p-3 bg-green-50 rounded-lg text-sm text-green-800">
                상담 일지 작성 시 주요 키워드를 태그하면 나중에 검색하기 편리합니다.
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function StatCard({ title, value, icon, description }: { title: string; value: string; icon: React.ReactNode; description: string }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-slate-600">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-slate-500 mt-1">{description}</p>
      </CardContent>
    </Card>
  )
}

import { Button } from '@/components/ui/button'
