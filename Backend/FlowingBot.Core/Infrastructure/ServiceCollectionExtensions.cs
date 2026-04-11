using FlowingBot.Core.Services;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.DependencyInjection;
using OpenAI;

namespace FlowingBot.Core.Infrastructure
{
    public static class ServiceCollectionExtensions
    {
        public static IServiceCollection AddInfrastructuralServices(this IServiceCollection services)
        {
            services.AddScoped<LlmService>();
            services.AddScoped<VectorDatabaseService>();
            services.AddScoped<ConfigurationGetService>();
            services.AddScoped<ConfigurationSaveService>();

            services.AddScoped(provider =>
            {
                var configService = provider.GetRequiredService<ConfigurationGetService>();
                var source = configService.GetValueSync("Source") ?? "Ollama";
                var modelName = configService.GetValueSync("ModelName") ?? "llama3.2:latest";

                return source switch
                {
                    "OpenAI" => CreateOpenAIChatClient(configService, modelName),
                    "Ollama" => new OllamaChatClient(new Uri("http://localhost:11434"), modelName),
                    _ => throw new InvalidOperationException($"Invalid LLM source: {source}")
                };
            });

            services.AddScoped<ILlmService, ChatClientLlmService>();

            services.AddScoped<IVectorDatabaseService, QdrantService>();

            return services;
        }

        private static IChatClient CreateOpenAIChatClient(ConfigurationGetService configService, string modelName)
        {
            var apiKey = configService.GetValueSync("OpenAIKey")
                ?? throw new InvalidOperationException("OpenAI API key not configured. Set the 'OpenAIKey' configuration.");

            return new OpenAIClient(apiKey).AsChatClient(modelName);
        }
    }
}
