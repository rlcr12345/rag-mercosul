import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, History as HistoryIcon, Clock, MessageSquare } from "lucide-react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { getLoginUrl } from "@/const";

export default function History() {
  const { user, isAuthenticated, loading } = useAuth();
  const { data: queries, isLoading } = trpc.rag.history.useQuery(
    { limit: 50 },
    { enabled: isAuthenticated }
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 flex items-center justify-center">
        <p className="text-slate-400">Carregando...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 flex items-center justify-center">
        <Card className="bg-slate-900/50 border-slate-800 max-w-md">
          <CardHeader>
            <CardTitle className="text-white">Login Necessário</CardTitle>
            <CardDescription className="text-slate-400">
              Você precisa estar autenticado para ver o histórico de consultas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <a href={getLoginUrl()}>
              <Button className="w-full">Fazer Login</Button>
            </a>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/">
                <Button variant="ghost" size="sm" className="gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Voltar
                </Button>
              </Link>
              <Separator orientation="vertical" className="h-6" />
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                  <HistoryIcon className="h-4 w-4 text-white" />
                </div>
                <h1 className="text-xl font-bold text-white">Histórico de Consultas</h1>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader>
              <CardTitle className="text-white">Suas Consultas</CardTitle>
              <CardDescription className="text-slate-400">
                Histórico das suas últimas 50 consultas realizadas
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <p className="text-slate-400 text-center py-8">Carregando histórico...</p>
              ) : queries && queries.length > 0 ? (
                <div className="space-y-4">
                  {queries.map((query) => (
                    <div
                      key={query.id}
                      className="p-4 rounded-lg bg-slate-950/50 border border-slate-700 hover:border-blue-500/50 transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <MessageSquare className="h-5 w-5 text-blue-400 mt-1 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-medium">{query.queryText}</p>
                          <div className="flex gap-2 mt-2 flex-wrap items-center">
                            <div className="flex items-center gap-1 text-xs text-slate-400">
                              <Clock className="h-3 w-3" />
                              {new Date(query.createdAt).toLocaleString('pt-BR')}
                            </div>
                            {query.queryType && (
                              <Badge variant="outline" className="text-xs">
                                {query.queryType}
                              </Badge>
                            )}
                            {query.feedbackRating && (
                              <Badge className="text-xs bg-yellow-500/20 text-yellow-300 border-yellow-500/50">
                                ⭐ {query.feedbackRating}/5
                              </Badge>
                            )}
                          </div>
                          {query.agreementsFilter && query.agreementsFilter.length > 0 && (
                            <div className="mt-2">
                              <p className="text-xs text-slate-500">
                                Filtros: {query.agreementsFilter.join(', ')}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <HistoryIcon className="h-12 w-12 text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-400">Nenhuma consulta realizada ainda</p>
                  <Link href="/search">
                    <Button className="mt-4">Fazer primeira consulta</Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
