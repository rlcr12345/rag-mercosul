import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_TITLE } from "@/const";
import { BookOpen, Search, Database, TrendingUp, FileText, BarChart3 } from "lucide-react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";

export default function Home() {
  const { data: stats } = trpc.stats.overview.useQuery();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-white shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src="/governo-federal-logo.png" alt="Governo Federal" className="h-12 w-auto" />
              <div className="h-10 w-1 bg-primary mx-2" />
              <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
                <BookOpen className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">{APP_TITLE}</h1>
                <p className="text-sm text-muted-foreground">Consultas Inteligentes com RAG</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Link href="/search">
                <Button variant="default" size="lg" className="gap-2">
                  <Search className="h-4 w-4" />
                  Iniciar Consulta
                </Button>
              </Link>
              <Link href="/history">
                <Button variant="outline" size="lg">
                  Histórico
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="text-5xl font-bold text-foreground leading-tight">
            {APP_TITLE}
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Realize consultas avançadas, compare acordos e obtenha análises detalhadas com precisão jurídica e citações verificáveis.
          </p>
          <div className="flex gap-4 justify-center pt-4">
            <Link href="/search">
              <Button size="lg" className="gap-2 text-lg px-8 py-6">
                <Search className="h-5 w-5" />
                Começar Agora
              </Button>
            </Link>
            <Link href="/admin">
              <Button size="lg" variant="outline" className="text-lg px-8 py-6">
                Painel Admin
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      {stats && (
        <section className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-card-foreground">
                  <Database className="h-5 w-5 text-primary" />
                  Total de Acordos
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-4xl font-bold text-primary">{stats.totalAgreements}</p>
                <p className="text-sm text-muted-foreground mt-2">Acordos indexados</p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-card-foreground">
                  <TrendingUp className="h-5 w-5 text-chart-3" />
                  Em Vigor
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-4xl font-bold text-chart-3">
                  {stats.agreementsByStatus['Em vigor'] || 0}
                </p>
                <p className="text-sm text-muted-foreground mt-2">Acordos ativos</p>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-card-foreground">
                  <FileText className="h-5 w-5 text-chart-2" />
                  Tipos
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-4xl font-bold text-chart-2">
                  {Object.keys(stats.agreementsByType).length}
                </p>
                <p className="text-sm text-muted-foreground mt-2">Tipos de acordos</p>
              </CardContent>
            </Card>
          </div>
        </section>
      )}

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <h3 className="text-3xl font-bold text-foreground text-center mb-12">
          Funcionalidades Principais
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          <Card className="bg-card border-border hover:border-primary/50 transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-card-foreground">
                <Search className="h-5 w-5 text-primary" />
                Busca Semântica
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Encontre informações relevantes usando linguagem natural com tecnologia RAG
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-card border-border hover:border-chart-3/50 transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-card-foreground">
                <BarChart3 className="h-5 w-5 text-chart-3" />
                Comparações
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Compare cláusulas e disciplinas entre diferentes acordos comerciais
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-card border-border hover:border-chart-2/50 transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-card-foreground">
                <FileText className="h-5 w-5 text-chart-2" />
                Citações Precisas
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Todas as respostas incluem citações com acordo, capítulo e artigo
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-card border-border hover:border-primary/50 transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-card-foreground">
                <Database className="h-5 w-5 text-primary" />
                Base Estruturada
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Dados organizados em parent/child documents para máxima precisão
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-card border-border hover:border-chart-2/50 transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-card-foreground">
                <TrendingUp className="h-5 w-5 text-chart-2" />
                Análises Tailor Made
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Informações personalizadas e características únicas de cada acordo
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-card border-border hover:border-destructive/50 transition-colors">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-card-foreground">
                <BookOpen className="h-5 w-5 text-destructive" />
                Rigor Jurídico
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                Respostas baseadas exclusivamente nos textos oficiais dos acordos
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950/50 backdrop-blur-sm mt-16">
        <div className="container mx-auto px-4 py-8">
          <p className="text-center text-slate-400">
            Sistema desenvolvido para consultas especializadas em acordos comerciais do MERCOSUL
          </p>
        </div>
      </footer>
    </div>
  );
}
