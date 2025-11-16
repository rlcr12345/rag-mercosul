import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { APP_TITLE } from "@/const";
import { ArrowLeft, Search as SearchIcon, Loader2, BookOpen, FileText, ExternalLink } from "lucide-react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Streamdown } from "streamdown";
import { toast } from "sonner";

export default function Search() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<any>(null);

  const { data: agreements } = trpc.agreements.list.useQuery();
  const queryMutation = trpc.rag.query.useMutation({
    onSuccess: (data) => {
      setResult(data);
      toast.success("Consulta realizada com sucesso!");
    },
    onError: (error) => {
      toast.error(`Erro na consulta: ${error.message}`);
    },
  });

  const handleSearch = () => {
    if (!query.trim()) {
      toast.error("Por favor, insira uma pergunta");
      return;
    }

    setResult(null);
    queryMutation.mutate({
      query: query.trim(),
      limit: 5,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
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
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                  <SearchIcon className="h-4 w-4 text-white" />
                </div>
                <h1 className="text-xl font-bold text-white">Consulta RAG</h1>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Search Box */}
          <Card>
            <CardHeader>
              <CardTitle>Faça sua pergunta</CardTitle>
              <CardDescription>
                Pergunte sobre cláusulas específicas, compare acordos ou solicite análises detalhadas
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Exemplo: Compare as cláusulas de salvaguarda bilateral entre o Acordo MERCOSUL-UE e o Acordo MERCOSUL-EFTA"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="min-h-32"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && e.ctrlKey) {
                    handleSearch();
                  }
                }}
              />
              <div className="flex justify-between items-center">
                <p className="text-sm text-muted-foreground">Pressione Ctrl+Enter para buscar</p>
                <Button
                  onClick={handleSearch}
                  disabled={queryMutation.isPending || !query.trim()}
                  className="gap-2"
                >
                  {queryMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Processando...
                    </>
                  ) : (
                    <>
                      <SearchIcon className="h-4 w-4" />
                      Consultar
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          {result && (
            <div className="space-y-6">
              {/* Response */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    Resposta
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-invert max-w-none">
                    <Streamdown>{result.response}</Streamdown>
                  </div>
                </CardContent>
              </Card>

              {/* Sources */}
              {result.sources && result.sources.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BookOpen className="h-5 w-5 text-primary" />
                      Fontes Consultadas ({result.sources.length})
                    </CardTitle>
                    <CardDescription>
                      Documentos utilizados para gerar a resposta
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {result.sources.map((source: any, index: number) => (
                      <div
                        key={source.parentId}
                        className="p-4 rounded-lg bg-card border border-border space-y-2"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <h4 className="font-semibold">{source.agreementName}</h4>
                            <div className="flex gap-2 mt-2 flex-wrap">
                              <Badge variant="outline" className="text-xs">
                                {source.documentType}
                              </Badge>
                              {source.reference && (
                                <Badge variant="secondary" className="text-xs">
                                  {source.reference}
                                </Badge>
                              )}
                            </div>
                            {source.title && (
                              <p className="text-sm text-muted-foreground mt-2">{source.title}</p>
                            )}
                          </div>
                          {result.similarityScores && result.similarityScores[index] && (
                            <Badge variant="secondary">
                              {(result.similarityScores[index].similarity * 100).toFixed(1)}% relevância
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Examples */}
          {!result && !queryMutation.isPending && (
            <Card>
              <CardHeader>
                <CardTitle>Exemplos de Consultas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  "Compare as cláusulas de salvaguarda bilateral entre o MERCOSUL-UE e o MERCOSUL-EFTA",
                  "Quais são as condições para aplicação de medidas de salvaguarda transitória?",
                  "Liste os artigos que disciplinam quotas tarifárias (TRQs) para carne bovina",
                  "Quais exceções gerais ao comércio de bens o Acordo MERCOSUL-UE prevê?",
                  "Onde estão disciplinadas as regras de origem para produtos químicos?",
                ].map((example, i) => (
                  <button
                    key={i}
                    onClick={() => setQuery(example)}
                    className="w-full text-left p-3 rounded-lg bg-card border border-border hover:border-primary transition-colors text-sm"
                  >
                    {example}
                  </button>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
