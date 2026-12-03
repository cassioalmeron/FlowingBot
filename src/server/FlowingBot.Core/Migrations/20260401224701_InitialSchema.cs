using System;
using FlowingBot.Core.Migrations.ProviderTypes;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FlowingBot.Core.Migrations
{
    /// <inheritdoc />
    public partial class InitialSchema : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            var providerTypes = MigrationProviderTypes.For(migrationBuilder.ActiveProvider);

            migrationBuilder.CreateTable(
                name: "Chats",
                columns: table => new
                {
                    Id = providerTypes.AsAutoIncrementPrimaryKey(table.Column<int>(nullable: false)),
                    Title = table.Column<string>(nullable: false),
                    AssistantText = table.Column<string>(nullable: false),
                    CollectionName = table.Column<string>(nullable: false),
                    Timestamp = table.Column<DateTime>(type: providerTypes.DateTime, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Chats", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Configurations",
                columns: table => new
                {
                    Id = providerTypes.AsAutoIncrementPrimaryKey(table.Column<int>(nullable: false)),
                    Key = table.Column<string>(nullable: false),
                    Value = table.Column<string>(nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Configurations", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Messages",
                columns: table => new
                {
                    Id = providerTypes.AsAutoIncrementPrimaryKey(table.Column<int>(nullable: false)),
                    ChatId = table.Column<int>(nullable: false),
                    Role = table.Column<int>(nullable: false),
                    Text = table.Column<string>(nullable: false),
                    Timestamp = table.Column<DateTime>(type: providerTypes.DateTime, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Messages", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Messages_Chats_ChatId",
                        column: x => x.ChatId,
                        principalTable: "Chats",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Messages_ChatId",
                table: "Messages",
                column: "ChatId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(name: "Messages");
            migrationBuilder.DropTable(name: "Configurations");
            migrationBuilder.DropTable(name: "Chats");
        }
    }
}
