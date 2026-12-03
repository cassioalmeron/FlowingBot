# OpenTelemetry na Api

A `FlowingBot.Api` exporta **traces, métricas e logs** por OTLP. O backend local é o
**Aspire Dashboard**, rodando em container.

## Como usar

```powershell
./scripts/otel-dashboard.ps1     # sobe (ou reusa) o dashboard: UI :18888, OTLP :18889
dotnet run --project src/server/FlowingBot.Api
```

Abrir <http://localhost:18888> e navegar em *Traces* / *Metrics* / *Structured logs*.

O script **procura antes de criar**: se a máquina já tem um container da imagem do Aspire Dashboard
— não importa quem subiu — ele só imprime o endpoint. Outras opções:

| Comando | Efeito |
|---------|--------|
| `./scripts/otel-dashboard.ps1` | reusa um dashboard existente, ou cria `otel-dashboard` |
| `./scripts/otel-dashboard.ps1 -Force` | cria um dedicado mesmo com outro rodando |
| `./scripts/otel-dashboard.ps1 -Remove` | remove **só** o container criado pelo script |

## Configuração

| Variável | Valor em dev | Papel |
|----------|--------------|-------|
| `OTEL_EXPORTER_OTLP_ENDPOINT` | `http://localhost:18889` | **vazio/ausente = telemetria desligada** |
| `OTEL_EXPORTER_OTLP_PROTOCOL` | `grpc` | protocolo do exporter |

Defina as duas no arquivo de variáveis da raiz do repositório. Na execução local, o DotNetEnv
carrega esse arquivo na partida da Api. No Docker, o `docker-compose.yml` repassa as duas para o
container `backend`; dentro do container `localhost` é o próprio container, então o endpoint precisa
ser `http://host.docker.internal:18889`. Esse endereço também funciona na execução local, porque o
Docker Desktop o registra no arquivo hosts do Windows. Em outro ambiente, basta definir
`OTEL_EXPORTER_OTLP_ENDPOINT` apontando para o coletor, sem rodar o script.

Sem a variável, o `UseOtlpExporter()` não é chamado: a Api roda exatamente como antes, sem o retry
infinito do OTLP contra um dashboard que não existe.

Nome e versão do serviço vêm do `ConfigureResource` em
[Telemetry.cs](../src/server/FlowingBot.Api/Telemetry.cs), não de `OTEL_SERVICE_NAME`. Os recursos
publicados são `service.name=flowingbot-api`, `service.version`, `deployment.environment` e
`database.provider` (`Sqlite` ou `Postgres`, lido da configuração).

## O que é instrumentado

- **Traces:** requests de entrada (ASP.NET Core), `HttpClient` de saída e comandos do EF Core
  (`db.system`, `db.statement` com o SQL — parâmetros **não** são capturados).
- **Métricas:** `http.server.request.duration`, contadores de `aspnetcore.*` e `kestrel.*`.
- **Logs:** os do `ILogger` chegam ao dashboard porque o `UseSerilog` está com
  `writeToProviders: true` — sem isso o Serilog seria o único provider e o exporter de logs não veria
  nada. O arquivo de log em `%LOCALAPPDATA%\FlowingBot\Logs` continua igual.

Requests para `/swagger*` e `/favicon.ico` são filtrados: poluem o trace sem informar nada.

## Fora de escopo

Instrumentação do Console, métricas de domínio, spans manuais, `AddRuntimeInstrumentation` e
qualquer backend persistente (Prometheus/Grafana/Jaeger).
