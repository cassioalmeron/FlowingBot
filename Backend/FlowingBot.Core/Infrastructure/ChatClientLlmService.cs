using System.Runtime.CompilerServices;
using FlowingBot.Core.Models;
using FlowingBot.Core.Services;
using Microsoft.Extensions.AI;

namespace FlowingBot.Core.Infrastructure
{
    public class ChatClientLlmService : ILlmService
    {
        private readonly IChatClient _chatClient;

        public ChatClientLlmService(IChatClient chatClient) =>
            _chatClient = chatClient;

        public async IAsyncEnumerable<string> ProcessChat(IEnumerable<Services.ChatMessage> messages,
            [EnumeratorCancellation] CancellationToken cancellationToken = default)
        {
            var aiMessages = ConvertMessages(messages);

            await foreach (var item in _chatClient.GetStreamingResponseAsync(aiMessages).WithCancellation(cancellationToken))
                yield return item.Text;
        }

        private static List<Microsoft.Extensions.AI.ChatMessage> ConvertMessages(IEnumerable<Services.ChatMessage> messages) =>
            messages.Select(m => new Microsoft.Extensions.AI.ChatMessage(
                m.Role switch
                {
                    RoleEnum.Assistant => ChatRole.Assistant,
                    RoleEnum.System => ChatRole.System,
                    _ => ChatRole.User
                },
                m.Message)).ToList();
    }
}
