using System.Security.Cryptography.X509Certificates;
using FlowingBot.Core;
using Microsoft.EntityFrameworkCore;

namespace FlowingBot.Tests.Mocks
{
    internal class TestDbContext : FlowingBotDbContext
    {
        public TestDbContext() : base(CreateOptions())
        {
        }

        private static DbContextOptions<FlowingBotDbContext> CreateOptions()
        {
            var rnd = new Random();
            var builder = new DbContextOptionsBuilder<FlowingBotDbContext>();

            builder.UseInMemoryDatabase($"Virtual-Database-Name-{rnd.Next(1, 1000)}")
                .UseQueryTrackingBehavior(QueryTrackingBehavior.NoTracking)
                .EnableSensitiveDataLogging()
                .EnableDetailedErrors();

            return builder.Options;
        }
    }
}