import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Database, FileText, TrendingUp, RefreshCw } from "lucide-react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";

export default function Admin() {
  const { data: agreements, isLoading } = trpc.agreements.list.useQuery();
  const { data: stats } = trpc.stats.overview.useQuery();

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
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <Database className="h-4 w-4 text-white" />
                </div>
                <h1 className="text-xl font-bold text-white">Painel Administrativo</h1>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Stats Overview */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-slate-900/50 border-slate-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                    <Database className="h-5 w-5 text-blue-400" />
                    Total de Acordos
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-4xl font-bold text-blue-400">{stats.totalAgreements}</p>
                </CardContent>
              </Card>

              <Card className="bg-slate-900/50 border-slate-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                    <TrendingUp className="h-5 w-5 text-cyan-400" />
                    Em Vigor
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-4xl font-bold text-cyan-400">
                    {stats.agreementsByStatus['Em vigor'] || 0}
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-slate-900/50 border-slate-800">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-white">
                    <FileText className="h-5 w-5 text-purple-400" />
                    Tipos
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-4xl font-bold text-purple-400">
                    {Object.keys(stats.agreementsByType).length}
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Agreements List */}
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-white">Acordos Indexados</CardTitle>
                  <CardDescription className="text-slate-400">
                    Lista completa de acordos disponíveis no sistema
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" className="gap-2">
                  <RefreshCw className="h-4 w-4" />
                  Reindexar
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <p className="text-slate-400 text-center py-8">Carregando...</p>
              ) : agreements && agreements.length > 0 ? (
                <div className="space-y-3">
                  {agreements.map((agreement) => (
                    <div
                      key={agreement.id}
                      className="p-4 rounded-lg bg-slate-950/50 border border-slate-700 hover:border-blue-500/50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="font-semibold text-white">{agreement.name}</h3>
                          <div className="flex gap-2 mt-2 flex-wrap">
                            {agreement.status && (
                              <Badge variant="outline" className="text-xs">
                                {agreement.status}
                              </Badge>
                            )}
                            {agreement.agreementType && (
                              <Badge variant="secondary" className="text-xs">
                                {agreement.agreementType}
                              </Badge>
                            )}
                            {agreement.language && (
                              <Badge className="text-xs bg-blue-500/20 text-blue-300 border-blue-500/50">
                                {agreement.language.toUpperCase()}
                              </Badge>
                            )}
                          </div>
                          {agreement.themes && agreement.themes.length > 0 && (
                            <div className="mt-2 flex gap-1 flex-wrap">
                              {agreement.themes.slice(0, 5).map((theme, i) => (
                                <span key={i} className="text-xs text-slate-400">
                                  {theme}
                                  {i < Math.min(agreement.themes!.length - 1, 4) && " •"}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="text-right text-sm text-slate-400">
                          {agreement.entryIntoForceDate && (
                            <p>Vigor: {agreement.entryIntoForceDate}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Database className="h-12 w-12 text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-400">Nenhum acordo indexado ainda</p>
                  <p className="text-sm text-slate-500 mt-2">
                    Execute o script de indexação para popular o banco de dados
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
