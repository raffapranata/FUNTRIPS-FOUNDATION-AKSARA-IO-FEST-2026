using AksaraBackendApi.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace AksaraBackendApi.Migrations
{
    [DbContext(typeof(AppDbContext))]
    [Migration("20260501123000_AddLaporanExtendedFields")]
    public partial class AddLaporanExtendedFields : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "Anonim",
                table: "Laporans",
                type: "bit",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "KodeLaporan",
                table: "Laporans",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<double>(
                name: "Latitude",
                table: "Laporans",
                type: "float",
                nullable: true);

            migrationBuilder.AddColumn<double>(
                name: "Longitude",
                table: "Laporans",
                type: "float",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Status",
                table: "Laporans",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "Menunggu");

            migrationBuilder.AddColumn<string>(
                name: "WilayahWarga",
                table: "Laporans",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Anonim",
                table: "Laporans");

            migrationBuilder.DropColumn(
                name: "KodeLaporan",
                table: "Laporans");

            migrationBuilder.DropColumn(
                name: "Latitude",
                table: "Laporans");

            migrationBuilder.DropColumn(
                name: "Longitude",
                table: "Laporans");

            migrationBuilder.DropColumn(
                name: "Status",
                table: "Laporans");

            migrationBuilder.DropColumn(
                name: "WilayahWarga",
                table: "Laporans");
        }
    }
}
