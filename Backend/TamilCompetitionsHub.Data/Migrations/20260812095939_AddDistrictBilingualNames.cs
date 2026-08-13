using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TamilCompetitionsHub.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddDistrictBilingualNames : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Districts_DistrictName",
                table: "Districts");

            migrationBuilder.RenameColumn(
                name: "DistrictName",
                table: "Districts",
                newName: "NameEnglish");

            migrationBuilder.AddColumn<string>(
                name: "NameTamil",
                table: "Districts",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                defaultValue: "");

            // Copy English into Tamil temporarily; seeder fills proper Tamil names on startup.
            migrationBuilder.Sql("UPDATE Districts SET NameTamil = NameEnglish WHERE NameTamil = N'' OR NameTamil IS NULL;");

            migrationBuilder.CreateIndex(
                name: "IX_Districts_NameEnglish",
                table: "Districts",
                column: "NameEnglish",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Districts_NameEnglish",
                table: "Districts");

            migrationBuilder.DropColumn(
                name: "NameTamil",
                table: "Districts");

            migrationBuilder.RenameColumn(
                name: "NameEnglish",
                table: "Districts",
                newName: "DistrictName");

            migrationBuilder.CreateIndex(
                name: "IX_Districts_DistrictName",
                table: "Districts",
                column: "DistrictName",
                unique: true);
        }
    }
}
