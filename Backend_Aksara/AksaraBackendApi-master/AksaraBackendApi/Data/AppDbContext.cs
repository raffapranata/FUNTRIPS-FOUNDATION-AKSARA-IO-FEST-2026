using AksaraBackendApi.Features.AuthManagement;
using AksaraBackendApi.Features.EmployeeManagement;
using AksaraBackendApi.Features.ReaportManagement;
using Microsoft.EntityFrameworkCore;

namespace AksaraBackendApi.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<DataWargaModel> DataWargaModels { get; set; }
        public DbSet<LaporanModel> Laporans { get; set; }
        public DbSet<EmployeeModel> EmployeeModels { get; set; }


        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<EmployeeModel>(
                entity =>
                {
                    entity.HasData(
                        new EmployeeModel
                        {
                            Id = 1,
                            Username = "admin",
                            Password = "$2a$11$S6xp537tCo7I/qwckajqWura5AyQ0tGQc60n5tR4VuRRFHNigtaMC",
                            Role = "Admin",
                            NIP = "123456789",
                            Email = "admin@myvin.cafe",
                            Phone = "081234567890"
                        }
                        );
                });
        }
    }
}
