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
                var chatModel = configService.GetValueSync("ChatModel")
                    ?? throw new InvalidOperationException("Chat model not configured. Set the 'ChatModel' configuration.");

                return source switch
                {
                    "OpenAI" => CreateOpenAIChatClient(configService, chatModel),
                    "Ollama" => new OllamaChatClient(new Uri("http://localhost:11434"), chatModel),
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
